import { useState } from 'react';
import { AlertCircle, Lock, PlusCircle, Sparkles, Trash2 } from 'lucide-react';
import { CURRENCY_OPTIONS } from '../../utils/format';
import SignatureSection from './SignatureSection';

const DEFAULT_TEMPLATES = [
  { id: 'freelancer', name: 'Freelancer', minPlan: 'free' },
  { id: 'retail', name: 'Retail', minPlan: 'free' },
  { id: 'agency', name: 'Agency', minPlan: 'pro' },
  { id: 'consulting', name: 'Consulting', minPlan: 'pro' },
  { id: 'general-services', name: 'General Services', minPlan: 'pro' },
];

function TemplateThumb({ id }) {
  if (id === 'retail') {
    return (
      <div className="w-full h-12 rounded-sm bg-cool-white border border-light-slate p-xs flex flex-col justify-between">
        <div className="h-2 w-full rounded-sm bg-midnight-navy" />
        <div className="flex flex-col gap-xs">
          <div className="w-full h-1 rounded-full bg-light-slate" />
          <div className="w-2/3 h-1 rounded-full bg-light-slate" />
        </div>
      </div>
    );
  }
  if (id === 'agency') {
    return (
      <div className="w-full h-12 rounded-sm bg-cool-white border border-light-slate p-xs flex gap-xs">
        <div className="w-1 h-full rounded-full bg-electric-blue shrink-0" />
        <div className="flex-1 flex flex-col justify-between">
          <div className="w-2/3 h-1.5 rounded-full bg-midnight-navy" />
          <div className="w-full h-1 rounded-full bg-light-slate" />
          <div className="w-3/4 h-1 rounded-full bg-light-slate" />
        </div>
      </div>
    );
  }
  if (id === 'consulting') {
    return (
      <div className="w-full h-12 rounded-sm bg-cool-white border border-light-slate p-xs flex flex-col justify-between">
        <div className="w-3/4 h-1.5 rounded-full bg-midnight-navy" />
        <div className="border-y border-midnight-navy/30 py-0.5 flex flex-col gap-xs">
          <div className="w-full h-1 rounded-full bg-light-slate" />
          <div className="w-5/6 h-1 rounded-full bg-light-slate" />
        </div>
      </div>
    );
  }
  if (id === 'general-services') {
    return (
      <div className="w-full h-12 rounded-sm bg-cool-white border border-light-slate p-xs flex flex-col justify-between">
        <div className="h-2 w-full rounded-sm bg-electric-blue/20 border border-electric-blue/30" />
        <div className="flex flex-col gap-xs">
          <div className="w-full h-1.5 rounded-sm bg-midnight-navy" />
          <div className="w-1/2 h-1 rounded-full bg-light-slate self-end" />
        </div>
      </div>
    );
  }
  return (
    <div className="w-full h-12 rounded-sm bg-cool-white border border-light-slate p-xs flex flex-col justify-between">
      <div className="h-1.5 w-10 rounded-full bg-electric-blue" />
      <div className="flex flex-col gap-xs">
        <div className="w-full h-1 rounded-full bg-light-slate" />
        <div className="w-2/3 h-1 rounded-full bg-light-slate" />
      </div>
    </div>
  );
}

export default function InvoiceEditor({
  form,
  onFieldChange,
  currencyConversion,
  currencyConversionLoading = false,
  currencyConversionError = '',
  onClientChange,
  onItemChange,
  onAddItem,
  onRemoveItem,
  onSave,
  saving,
  saveError,
  fieldErrors,
  loading,
  loadError,
  onRetryLoad,
  onNewInvoice,
  isNew,
  invoiceNo,
  onRequestDelete,
  templates = DEFAULT_TEMPLATES,
  allowedTemplates = ['freelancer', 'retail'],
  previewLockedTemplate,
  onPreviewLockedTemplate,
  onSelectUnlockedTemplate,
  aiNoteEnabled = false,
  onGenerateAiNote,
  aiLoading = false,
  aiError = '',
  allowedSignatureTypes,
  onSignatureChange,
  onSaveSignatureToProfile,
  savingSignatureProfile,
  signatureProfileSaved,
  signatureProfileError,
  onUpgradePrompt,
}) {
  const [aiPrompt, setAiPrompt] = useState('');
  if (loading) {
    return (
      <section
        aria-label="Loading invoice editor"
        className="bg-white rounded-md border border-light-slate p-md md:p-lg shadow-sm flex flex-col gap-lg"
      >
        <div className="flex items-center justify-between pb-sm border-b border-light-slate">
          <div className="h-7 w-40 rounded-sm bg-light-slate/70 animate-pulse" />
          <div className="h-9 w-28 rounded bg-light-slate/70 animate-pulse" />
        </div>
        <div className="grid grid-cols-2 gap-sm">
          <div className="h-20 rounded bg-light-slate/70 animate-pulse" />
          <div className="h-20 rounded bg-light-slate/70 animate-pulse" />
        </div>
        <div className="h-10 w-full rounded bg-light-slate/70 animate-pulse" />
        <div className="h-10 w-full rounded bg-light-slate/70 animate-pulse" />
        <div className="h-24 w-full rounded bg-light-slate/70 animate-pulse" />
      </section>
    );
  }

  if (loadError) {
    return (
      <section
        aria-label="Invoice load error"
        className="xl:col-span-12 bg-white rounded-md border border-light-error/40 p-lg text-center shadow-sm flex flex-col items-center gap-md"
      >
        <span className="w-10 h-10 rounded-full bg-light-error-container text-light-error flex items-center justify-center">
          <AlertCircle className="w-5 h-5" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-xs max-w-md">
          <h2 className="font-title text-title-lg text-midnight-navy">
            Unable to load invoice
          </h2>
          <p className="font-body text-body-md text-on-draft-container">{loadError}</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-sm">
          <button
            type="button"
            onClick={onRetryLoad}
            className="inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue font-label text-label-lg shadow-sm"
          >
            Retry
          </button>
          <button
            type="button"
            onClick={onNewInvoice}
            className="inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40 font-label text-label-lg"
          >
            New invoice
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Invoice editor"
      className="bg-white rounded-md border border-light-slate p-md md:p-lg shadow-sm flex flex-col gap-lg"
    >
      {/* Header + Status + Delete */}
      <div className="flex flex-wrap items-center justify-between gap-md pb-sm border-b border-light-slate">
        <div className="min-w-0">
          <h1 className="font-headline text-headline-md text-midnight-navy">
            {isNew ? 'New invoice' : `Invoice ${invoiceNo}`}
          </h1>
          <p className="font-body text-body-md text-slate">
            Edit details and review the live client-ready preview.
          </p>
        </div>

        <div className="flex items-end gap-sm">
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-slate">Status</span>
            <select
              aria-label="Invoice status"
              value={form.status}
              onChange={(e) => onFieldChange('status', e.target.value)}
              className="px-3 py-1.5 rounded bg-white text-label-md text-midnight-navy border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="paid">Paid</option>
            </select>
          </label>

          {!isNew && (
            <button
              type="button"
              onClick={onRequestDelete}
              aria-label="Delete invoice"
              title="Delete invoice"
              className="inline-flex items-center justify-center w-9 h-9 rounded bg-white text-light-error border border-light-slate hover:border-light-error hover:bg-light-error-container/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error transition-colors"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {saveError && (
        <div
          role="alert"
          className="rounded bg-light-error-container/50 border border-light-error/40 p-sm flex items-center gap-sm font-label text-label-sm text-light-on-error-container"
        >
          <AlertCircle className="w-4 h-4 text-light-error shrink-0" aria-hidden="true" />
          <span>{saveError}</span>
        </div>
      )}

      {/* Template Selector (All 5 industry templates; locked ones preview with sample data) */}
      <div className="flex flex-col gap-sm">
        <div className="flex flex-wrap items-center justify-between gap-xs">
          <span className="font-label text-label-md text-midnight-navy">Template</span>
          {previewLockedTemplate && (
            <span className="font-label text-label-sm text-electric-blue">
              Previewing {previewLockedTemplate.name} (locked)
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-sm">
          {(templates?.length ? templates : DEFAULT_TEMPLATES).map((tpl) => {
            const isLocked = !allowedTemplates.includes(tpl.id);
            const active =
              !previewLockedTemplate && form.template === tpl.id && !isLocked;
            const isPreviewingLocked = previewLockedTemplate?.id === tpl.id;

            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  if (isLocked) {
                    onPreviewLockedTemplate?.(tpl);
                  } else {
                    onSelectUnlockedTemplate?.(tpl.id);
                  }
                }}
                className={`text-left p-sm rounded bg-white flex flex-col gap-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors ${
                  active
                    ? 'border-2 border-electric-blue'
                    : isPreviewingLocked
                    ? 'border-2 border-midnight-navy bg-cool-white/50'
                    : 'border border-light-slate hover:border-electric-blue'
                }`}
              >
                <TemplateThumb id={tpl.id} />
                <div className="flex items-center justify-between gap-xs">
                  <span className="font-label text-label-sm text-midnight-navy leading-tight">
                    {tpl.name}
                  </span>
                  {isLocked && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-sm bg-midnight-navy text-white font-label text-[10px] uppercase shrink-0">
                      <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                      <span>Pro</span>
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Client Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-midnight-navy">
            Client name
          </span>
          <input
            type="text"
            value={form.client.name}
            onChange={(e) => onClientChange('name', e.target.value)}
            placeholder="Acme Studio LLC"
            aria-invalid={Boolean(fieldErrors.clientName)}
            aria-describedby={fieldErrors.clientName ? 'client-name-error' : undefined}
            className={`w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy placeholder:text-slate border focus:outline-none focus:ring-2 transition-colors ${
              fieldErrors.clientName
                ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                : 'border-light-slate focus:border-electric-blue focus:ring-electric-blue/20'
            }`}
          />
          {fieldErrors.clientName && (
            <span
              id="client-name-error"
              role="alert"
              className="font-label text-label-sm text-light-error flex items-center gap-xs"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.clientName}</span>
            </span>
          )}
        </label>

        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-midnight-navy">
            Client email
          </span>
          <input
            type="email"
            value={form.client.email}
            onChange={(e) => onClientChange('email', e.target.value)}
            placeholder="accounts@acmestudio.com"
            className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy placeholder:text-slate border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
          />
        </label>

        <label className="sm:col-span-2 flex flex-col gap-xs">
          <span className="font-label text-label-md text-midnight-navy">
            Client address
          </span>
          <input
            type="text"
            value={form.client.address}
            onChange={(e) => onClientChange('address', e.target.value)}
            placeholder="548 Market St, San Francisco, CA"
            className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy placeholder:text-slate border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
          />
        </label>
      </div>

      {/* Dates & Currency */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-midnight-navy">Issue date</span>
          <input
            type="date"
            value={form.issueDate}
            onChange={(e) => onFieldChange('issueDate', e.target.value)}
            className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
          />
        </label>

        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-midnight-navy">Due date</span>
          <input
            type="date"
            value={form.dueDate}
            onChange={(e) => onFieldChange('dueDate', e.target.value)}
            className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
          />
        </label>

        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-midnight-navy">Currency</span>
          <select
            value={form.currency}
            onChange={(e) => onFieldChange('currency', e.target.value)}
            disabled={currencyConversionLoading}
            className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
          >
            {CURRENCY_OPTIONS.map((cur) => (
              <option key={cur.code} value={cur.code}>
                {cur.label}
              </option>
            ))}
          </select>
          {currencyConversionLoading && (
            <span className="font-body text-body-sm text-slate" role="status">
              Getting reference exchange rate…
            </span>
          )}
          {currencyConversionError && (
            <span className="font-body text-body-sm text-light-error" role="alert">
              {currencyConversionError}
            </span>
          )}
          {currencyConversion && (
            <span className="font-body text-body-sm text-slate" role="status">
              Converted at {currencyConversion.rate.toLocaleString(undefined, { maximumSignificantDigits: 8 })} {currencyConversion.to} per {currencyConversion.from} · rate date {currencyConversion.date} · Frankfurter reference rate
            </span>
          )}
        </label>
      </div>

      {/* Line Items */}
      <div className="flex flex-col gap-sm">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-md text-midnight-navy">Line items</span>
          <button
            type="button"
            onClick={onAddItem}
            className="inline-flex items-center gap-xs font-label text-label-md text-electric-blue hover:text-bright-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue rounded"
          >
            <PlusCircle className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Add row</span>
          </button>
        </div>

        <div className="hidden sm:grid sm:grid-cols-12 gap-xs px-xs text-on-draft-container font-label text-label-sm uppercase">
          <span className="col-span-6">Description</span>
          <span className="col-span-2">Qty</span>
          <span className="col-span-3">Rate ({form.currency})</span>
          <span className="col-span-1" />
        </div>

        <div className="flex flex-col gap-sm">
          {form.items.map((item, index) => (
            <div
              key={index}
              className="rounded bg-cool-white sm:bg-transparent border border-light-slate sm:border-0 p-md sm:p-0 grid grid-cols-2 sm:grid-cols-12 gap-sm sm:gap-xs items-end sm:items-center"
            >
              <div className="col-span-2 sm:col-span-6 flex items-center gap-xs">
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => onItemChange(index, 'description', e.target.value)}
                  placeholder="Service or item description"
                  aria-label={`Item ${index + 1} description`}
                  className="w-full px-2.5 py-2 rounded bg-white text-body-md text-dark-navy placeholder:text-slate border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
                />
                <button
                  type="button"
                  onClick={() => onRemoveItem(index)}
                  aria-label={`Remove item ${index + 1}`}
                  className="sm:hidden inline-flex items-center justify-center w-9 h-9 rounded text-on-draft-container hover:text-light-error shrink-0"
                >
                  <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>
              </div>

              <label className="col-span-1 sm:col-span-2 flex flex-col gap-xs">
                <span className="sm:hidden font-label text-label-sm text-on-draft-container">
                  Qty
                </span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={item.quantity}
                  onChange={(e) => onItemChange(index, 'quantity', e.target.value)}
                  aria-label={`Item ${index + 1} quantity`}
                  className="w-full px-2.5 py-2 rounded bg-white text-body-md text-dark-navy border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20 tabular-nums"
                />
              </label>

              <label className="col-span-1 sm:col-span-3 flex flex-col gap-xs">
                <span className="sm:hidden font-label text-label-sm text-on-draft-container">
                  Rate ({form.currency})
                </span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={item.unitPrice}
                  onChange={(e) => onItemChange(index, 'unitPrice', e.target.value)}
                  aria-label={`Item ${index + 1} unit price`}
                  className="w-full px-2.5 py-2 rounded bg-white text-body-md text-dark-navy border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20 tabular-nums"
                />
              </label>

              <button
                type="button"
                onClick={() => onRemoveItem(index)}
                aria-label={`Remove item ${index + 1}`}
                className="hidden sm:inline-flex col-span-1 items-center justify-center h-9 rounded text-slate hover:text-light-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error"
              >
                <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Tax & Discount */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-midnight-navy">Tax (%)</span>
          <input
            type="number"
            min="0"
            max="100"
            step="any"
            value={form.taxPercent}
            onChange={(e) => onFieldChange('taxPercent', e.target.value)}
            className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20 tabular-nums"
          />
        </label>

        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-midnight-navy">
            Discount ({form.currency})
          </span>
          <input
            type="number"
            min="0"
            step="any"
            value={form.discount}
            onChange={(e) => onFieldChange('discount', e.target.value)}
            className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20 tabular-nums"
          />
        </label>
      </div>

      {/* Notes & AI-Drafted Note (Advanced) */}
      <div className="flex flex-col gap-sm">
        <div className="flex flex-wrap items-center justify-between gap-xs">
          <label
            htmlFor="invoice-notes-input"
            className="font-label text-label-md text-midnight-navy"
          >
            Notes
          </label>
          {form.aiGenerated && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan text-midnight-navy font-label text-label-sm">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>AI-drafted</span>
            </span>
          )}
        </div>

        {/* AI Note Assistant Bar */}
        <div className="rounded bg-cool-white border border-light-slate p-sm flex flex-col gap-xs">
          <div className="flex flex-wrap items-center justify-between gap-xs">
            <span className="inline-flex items-center gap-xs font-label text-label-sm text-midnight-navy">
              <Sparkles className="w-3.5 h-3.5 text-electric-blue" aria-hidden="true" />
              <span>Draft note with AI</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label text-label-sm ${
                aiNoteEnabled
                  ? 'bg-cyan text-midnight-navy'
                  : 'bg-midnight-navy text-white'
              }`}
            >
              {!aiNoteEnabled && <Lock className="w-3 h-3" aria-hidden="true" />}
              <span>{aiNoteEnabled ? 'AI' : 'Advanced'}</span>
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-xs">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g., web design work for local shop, 2 pages, delivered on time"
              aria-label="Short work description for AI note"
              className="flex-1 px-3 py-1.5 rounded bg-white text-body-md text-dark-navy placeholder:text-slate border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
            />
            <button
              type="button"
              disabled={aiLoading}
              onClick={() => {
                if (!aiNoteEnabled) {
                  onUpgradePrompt?.({
                    code: 'FEATURE_LOCKED',
                    message: 'AI-drafted invoice notes require the Advanced plan.',
                  });
                  return;
                }
                onGenerateAiNote?.(aiPrompt);
              }}
              className="inline-flex items-center justify-center gap-xs px-3 py-1.5 rounded bg-electric-blue text-white hover:bg-bright-blue disabled:opacity-60 disabled:cursor-not-allowed font-label text-label-md shrink-0 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{aiLoading ? 'Drafting...' : 'Write note with AI'}</span>
            </button>
          </div>

          {aiError && (
            <div
              role="alert"
              className="rounded bg-light-error-container/50 border border-light-error/40 px-sm py-xs flex items-center gap-xs font-label text-label-sm text-light-on-error-container"
            >
              <AlertCircle className="w-3.5 h-3.5 text-light-error shrink-0" aria-hidden="true" />
              <span>{aiError}</span>
            </div>
          )}
        </div>

        <textarea
          id="invoice-notes-input"
          rows={3}
          value={form.notes}
          onChange={(e) => {
            const val = e.target.value;
            onFieldChange('notes', val);
            if (!val.trim() && form.aiGenerated) {
              onFieldChange('aiGenerated', false);
            }
          }}
          placeholder="Thank you for your business. Please remit payment within 14 days."
          className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy placeholder:text-slate border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
        />
      </div>

      {/* Signature (Typed, Draw, Locked Upload) */}
      <SignatureSection
        signature={form.signature}
        allowedTypes={allowedSignatureTypes}
        onChange={onSignatureChange}
        onSaveToProfile={onSaveSignatureToProfile}
        savingProfile={savingSignatureProfile}
        profileSavedNotice={signatureProfileSaved}
        profileError={signatureProfileError}
        onUpgradePrompt={onUpgradePrompt}
      />

      {/* Bottom Save button for mobile/tablet convenience */}
      <div className="flex justify-end pt-xs border-t border-light-slate sm:hidden">
        <button
          type="button"
          onClick={onSave}
          disabled={saving || currencyConversionLoading}
          className="w-full inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue disabled:opacity-60 font-label text-label-lg shadow-sm"
        >
          {saving ? 'Saving...' : isNew ? 'Save invoice' : 'Save changes'}
        </button>
      </div>
    </section>
  );
}
