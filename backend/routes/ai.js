const express = require('express');
const authenticate = require('../middleware/authenticate');
const { createError } = require('../middleware/errorHandler');
const { getEffectivePlan, getPlanRules } = require('../config/plans');

const router = express.Router();

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';

function getTodayUtcDate() {
  return new Date().toISOString().slice(0, 10);
}

function buildPrompt({ description, clientName, items, currency, dueDate, senderName }) {
  const safeClient =
    typeof clientName === 'string' && clientName.trim() ? clientName.trim() : 'the client';
  const safeSender =
    typeof senderName === 'string' && senderName.trim() ? senderName.trim() : 'our team';

  const itemSummary = Array.isArray(items)
    ? items
        .map((item) => (typeof item?.description === 'string' ? item.description.trim() : ''))
        .filter(Boolean)
        .slice(0, 6)
        .join(', ')
    : '';

  const contextLines = [
    `Business/Sender: ${safeSender}`,
    `Client: ${safeClient}`,
    currency ? `Currency: ${String(currency).trim().toUpperCase()}` : '',
    dueDate ? `Due date: ${String(dueDate).trim()}` : '',
    itemSummary ? `Line items: ${itemSummary}` : '',
    `Work description from user: ${description}`,
  ]
    .filter(Boolean)
    .join('\n');

  return [
    'Write a concise, polite, client-ready invoice note (2 to 3 short sentences, max 65 words).',
    'Thank the client, briefly reference the completed work, and include clear payment terms if relevant.',
    'Return plain text only: no markdown, no bullet points, no subject line, and no placeholders like [Name].',
    '',
    contextLines,
  ].join('\n');
}

// POST /api/ai/note — Draft an invoice note with Gemini (Advanced plan only, daily limit enforced)
router.post('/note', authenticate, async (req, res, next) => {
  try {
    const effective = getEffectivePlan(req.user);
    const rules = getPlanRules(effective.plan);

    if (!rules.aiNote) {
      return next(
        createError(
          403,
          'FEATURE_LOCKED',
          'AI-drafted invoice notes require the Advanced plan.'
        )
      );
    }

    const rawDescription = req.body?.description;
    const description =
      typeof rawDescription === 'string' ? rawDescription.trim() : '';

    if (!description) {
      return next(
        createError(
          400,
          'VALIDATION_ERROR',
          'Please enter a short description of the work so AI can draft the note.'
        )
      );
    }

    if (description.length > 500) {
      return next(
        createError(
          400,
          'VALIDATION_ERROR',
          'Description must be 500 characters or fewer.'
        )
      );
    }

    const dailyLimit = rules.aiDailyLimit || 30;
    const today = getTodayUtcDate();
    const usedToday =
      req.user.aiNoteUsage?.date === today ? req.user.aiNoteUsage?.count || 0 : 0;

    if (usedToday >= dailyLimit) {
      return res.status(429).json({
        success: false,
        code: 'AI_LIMIT_REACHED',
        message: `Daily AI note limit reached (${dailyLimit}/day). You can still type or edit your note manually.`,
      });
    }

    const apiKey = (process.env.AI_API_KEY || '').trim();
    if (!apiKey) {
      return res.status(503).json({
        success: false,
        code: 'AI_UNAVAILABLE',
        message:
          'AI assistant key is not configured yet. You can still write your invoice note manually.',
      });
    }

    const prompt = buildPrompt({
      description,
      clientName: req.body?.clientName,
      items: req.body?.items,
      currency: req.body?.currency,
      dueDate: req.body?.dueDate,
      senderName: req.user.name,
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    let aiResponse;
    try {
      aiResponse = await fetch(GEMINI_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 180,
          },
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!aiResponse.ok) {
      const errorBody = await aiResponse.text();
      console.error('Gemini API request failed:', {
        status: aiResponse.status,
        statusText: aiResponse.statusText,
        body: errorBody.slice(0, 2000),
      });

      return res.status(502).json({
        success: false,
        code: 'AI_ERROR',
        message:
          'The AI assistant could not draft a note right now. Please try again or type your note manually.',
      });
    }

    const data = await aiResponse.json();
    const generatedText = (
      data?.candidates?.[0]?.content?.parts
        ?.map((part) => part?.text || '')
        .join('') || ''
    ).trim();

    if (!generatedText) {
      return res.status(502).json({
        success: false,
        code: 'AI_ERROR',
        message:
          'The AI assistant returned an empty response. Please type your note manually.',
      });
    }

    const nextCount = usedToday + 1;
    req.user.aiNoteUsage = { date: today, count: nextCount };
    await req.user.save();

    res.status(200).json({
      success: true,
      note: generatedText,
      remainingToday: Math.max(0, dailyLimit - nextCount),
    });
  } catch (error) {
    if (error?.name === 'AbortError') {
      return res.status(504).json({
        success: false,
        code: 'AI_TIMEOUT',
        message:
          'The AI assistant timed out. You can try again or write your invoice note manually.',
      });
    }
    next(error);
  }
});

module.exports = router;
