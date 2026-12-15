import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Download, Menu, ReceiptText } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import WorkspaceSidebar from '../components/layout/WorkspaceSidebar';
import InvoiceEditor from '../components/workspace/InvoiceEditor';
import InvoicePreview from '../components/workspace/InvoicePreview';
import DeleteInvoiceModal from '../components/modals/DeleteInvoiceModal';
import { toDateInputValue } from '../utils/format';

function createBlankForm(user) {
  const sigType = user?.signature?.type || 'typed';
  const sigData = user?.signature?.data ?? user?.name ?? '';

  return {
    status: 'draft',
    template: 'freelancer',
    currency: user?.defaultCurrency || 'USD',
    issueDate: new Date().toISOString().slice(0, 10),
    dueDate: '',
    client: {
      name: '',
      email: '',
      address: '',
    },
    items: [{ description: '', quantity: 1, unitPrice: 0 }],
    taxPercent: 0,
    discount: 0,
    notes: '',
    aiGenerated: false,
    signature: {
      type: sigType,
      data: sigData,
    },
  };
}

function invoiceToForm(invoice, user) {
  return {
    status: invoice.status || 'draft',
    template: invoice.template || 'freelancer',
    currency: invoice.currency || user?.defaultCurrency || 'USD',
    issueDate:
      toDateInputValue(invoice.issueDate) || new Date().toISOString().slice(0, 10),
    dueDate: toDateInputValue(invoice.dueDate),
    client: {
      name: invoice.client?.name || '',
      email: invoice.client?.email || '',
      address: invoice.client?.address || '',
    },
    items:
      Array.isArray(invoice.items) && invoice.items.length > 0
        ? invoice.items.map((item) => ({
            description: item.description || '',
            quantity: item.quantity ?? 1,
            unitPrice: item.unitPrice ?? 0,
          }))
        : [{ description: '', quantity: 1, unitPrice: 0 }],
    taxPercent: invoice.taxPercent ?? 0,
    discount: invoice.discount ?? 0,
    notes: invoice.notes || '',
    aiGenerated: Boolean(invoice.aiGenerated),
    signature: {
      type: invoice.signature?.type || user?.signature?.type || 'typed',
      data:
        invoice.signature?.data !== undefined
          ? invoice.signature.data
          : user?.signature?.data ?? user?.name ?? '',
    },
  };
}

function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export default function Workspace() {
  const { user, logout, refreshUser, triggerPlanPrompt } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState('edit');

  const [invoices, setInvoices] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState('');

  const [planInfo, setPlanInfo] = useState(null);
  const [previewLockedTemplate, setPreviewLockedTemplate] = useState(null);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const [activeInvoiceId, setActiveInvoiceId] = useState(null);
  const [activeInvoiceNo, setActiveInvoiceNo] = useState('');
  const [form, setForm] = useState(() => createBlankForm(user));
  const [currencyConversion, setCurrencyConversion] = useState(null);
  const [currencyConversionLoading, setCurrencyConversionLoading] = useState(false);
  const [currencyConversionError, setCurrencyConversionError] = useState('');

  const [editorLoading, setEditorLoading] = useState(false);
  const [editorLoadError, setEditorLoadError] = useState('');
  const [lastRequestedId, setLastRequestedId] = useState(null);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const [savingSignatureProfile, setSavingSignatureProfile] = useState(false);
  const [signatureProfileSaved, setSignatureProfileSaved] = useState(false);
  const [signatureProfileError, setSignatureProfileError] = useState('');

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const fetchInvoices = useCallback(async () => {
    setListLoading(true);
    setListError('');
    try {
      const response = await api.get('/api/invoices');
      setInvoices(response.data.invoices || []);
    } catch (error) {
      setListError(
        error.response?.data?.message || 'Could not load your invoices.'
      );
    } finally {
      setListLoading(false);
    }
  }, []);

  const fetchPlanInfo = useCallback(async () => {
    try {
      const response = await api.get('/api/plans/me');
      setPlanInfo(response.data);
    } catch {
      // Fall back to AuthContext user summary if needed.
    }
  }, []);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  useEffect(() => {
    fetchPlanInfo();
  }, [fetchPlanInfo, user?.plan]);

  const handleNewInvoice = useCallback(() => {
    setActiveInvoiceId(null);
    setActiveInvoiceNo('');
    setEditorLoadError('');
    setLastRequestedId(null);
    setSaveError('');
    setAiError('');
    setPreviewLockedTemplate(null);
    setFieldErrors({});
    setSavedNotice(false);
    setCurrencyConversion(null);
    setCurrencyConversionError('');
    setForm(createBlankForm(user));
    setMobileTab('edit');
  }, [user]);

  const loadInvoiceById = useCallback(
    async (invoiceId) => {
      setLastRequestedId(invoiceId);
      setEditorLoading(true);
      setEditorLoadError('');
      setSaveError('');
      setAiError('');
      setPreviewLockedTemplate(null);
      setFieldErrors({});
      setSavedNotice(false);
      setCurrencyConversion(null);
      setCurrencyConversionError('');

      try {
        const response = await api.get(`/api/invoices/${invoiceId}`);
        const loaded = response.data.invoice;
        setActiveInvoiceId(loaded._id);
        setActiveInvoiceNo(loaded.invoiceNo);
        setForm(invoiceToForm(loaded, user));
      } catch (error) {
        setEditorLoadError(
          error.response?.data?.message || 'Could not load the selected invoice.'
        );
      } finally {
        setEditorLoading(false);
      }
    },
    [user]
  );

  const requestedInvoiceParam = searchParams.get('invoice');
  useEffect(() => {
    if (requestedInvoiceParam) {
      loadInvoiceById(requestedInvoiceParam);
      setSearchParams({}, { replace: true });
    }
  }, [loadInvoiceById, requestedInvoiceParam, setSearchParams]);

  const handleSelectInvoice = useCallback(
    (invoice) => {
      loadInvoiceById(invoice._id);
    },
    [loadInvoiceById]
  );

  const handleFieldChange = useCallback(async (field, value) => {
    setSavedNotice(false);
    if (field !== 'currency') {
      setForm((prev) => ({ ...prev, [field]: value }));
      return;
    }

    setCurrencyConversionError('');
    setCurrencyConversion(null);
    setCurrencyConversionLoading(true);
    try {
      const currentCurrency = form.currency || 'USD';
      if (value === currentCurrency) return;

      const response = await fetch(
        `https://api.frankfurter.dev/v2/rate/${encodeURIComponent(currentCurrency.toLowerCase())}/${encodeURIComponent(value.toLowerCase())}`
      );
      const data = await response.json();
      if (!response.ok || !Number.isFinite(Number(data?.rate)) || Number(data.rate) <= 0) {
        throw new Error(data?.message || 'An exchange rate is not available for this currency pair.');
      }

      const rate = Number(data.rate);
      setForm((prev) => ({
        ...prev,
        currency: value,
        discount: roundCurrency((Number(prev.discount) || 0) * rate),
        items: prev.items.map((item) => ({
          ...item,
          unitPrice: roundCurrency((Number(item.unitPrice) || 0) * rate),
        })),
      }));
      setCurrencyConversion({ from: currentCurrency, to: value, rate, date: data.date });
    } catch (error) {
      setCurrencyConversionError(
        error instanceof TypeError
          ? 'Could not reach the exchange-rate service. Your currency and amounts were left unchanged.'
          : `${error.message || 'Could not get an exchange rate.'} Your currency and amounts were left unchanged.`
      );
    } finally {
      setCurrencyConversionLoading(false);
    }
  }, [form.currency]);

  const handleClientChange = useCallback((field, value) => {
    setSavedNotice(false);
    if (field === 'name') {
      setFieldErrors((prev) => ({ ...prev, clientName: '' }));
    }
    setForm((prev) => ({
      ...prev,
      client: { ...prev.client, [field]: value },
    }));
  }, []);

  const handleItemChange = useCallback((index, field, value) => {
    setSavedNotice(false);
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      ),
    }));
  }, []);

  const handleAddItem = useCallback(() => {
    setSavedNotice(false);
    setForm((prev) => ({
      ...prev,
      items: [...prev.items, { description: '', quantity: 1, unitPrice: 0 }],
    }));
  }, []);

  const handleRemoveItem = useCallback((index) => {
    setSavedNotice(false);
    setForm((prev) => {
      if (prev.items.length <= 1) {
        return {
          ...prev,
          items: [{ description: '', quantity: 1, unitPrice: 0 }],
        };
      }
      return {
        ...prev,
        items: prev.items.filter((_, idx) => idx !== index),
      };
    });
  }, []);

  const handleSignatureChange = useCallback((nextSignature) => {
    setSavedNotice(false);
    setSignatureProfileSaved(false);
    setSignatureProfileError('');
    setForm((prev) => ({ ...prev, signature: nextSignature }));
  }, []);

  const handleSaveSignatureToProfile = useCallback(async () => {
    setSavingSignatureProfile(true);
    setSignatureProfileSaved(false);
    setSignatureProfileError('');

    try {
      await api.patch('/api/account', { signature: form.signature });
      await refreshUser();
      setSignatureProfileSaved(true);
      setTimeout(() => setSignatureProfileSaved(false), 2500);
    } catch (error) {
      const code = error.response?.data?.code;
      if (
        error.response?.status === 403 &&
        ['LIMIT_REACHED', 'TEMPLATE_LOCKED', 'FEATURE_LOCKED'].includes(code)
      ) {
        return;
      }
      setSignatureProfileError(
        error.response?.data?.message || 'Could not save signature to profile.'
      );
    } finally {
      setSavingSignatureProfile(false);
    }
  }, [form.signature, refreshUser]);

  const handleGenerateAiNote = useCallback(
    async (description) => {
      setAiError('');
      const trimmed = String(description || '').trim();
      if (!trimmed) {
        setAiError('Enter a short description of the work first.');
        return;
      }

      setAiLoading(true);
      try {
        const response = await api.post('/api/ai/note', {
          description: trimmed,
          clientName: form.client.name,
          items: form.items,
          currency: form.currency,
          dueDate: form.dueDate || null,
        });
        const drafted = response.data?.note;
        if (drafted) {
          setSavedNotice(false);
          setForm((prev) => ({
            ...prev,
            notes: drafted,
            aiGenerated: true,
          }));
        }
      } catch (error) {
        const code = error.response?.data?.code;
        if (
          error.response?.status === 403 &&
          ['LIMIT_REACHED', 'TEMPLATE_LOCKED', 'FEATURE_LOCKED'].includes(code)
        ) {
          return;
        }
        setAiError(
          error.response?.data?.message ||
            'Could not draft an AI note right now. Please type your note manually.'
        );
      } finally {
        setAiLoading(false);
      }
    },
    [form.client.name, form.currency, form.dueDate, form.items]
  );

  const handleSave = useCallback(async () => {
    setSaveError('');
    setSavedNotice(false);

    const errors = {};
    if (!form.client.name.trim()) {
      errors.clientName = 'Client name is required';
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setMobileTab('edit');
      return;
    }

    const populatedItems = [];
    for (let i = 0; i < form.items.length; i += 1) {
      const item = form.items[i];
      const desc = String(item.description || '').trim();
      const qty = Number(item.quantity) || 0;
      const rate = Number(item.unitPrice) || 0;

      if (!desc && rate === 0) {
        continue;
      }
      if (!desc) {
        setSaveError(`Line item ${i + 1} needs a description.`);
        setMobileTab('edit');
        return;
      }
      if (qty < 0 || rate < 0) {
        setSaveError(`Line item ${i + 1} cannot have negative values.`);
        setMobileTab('edit');
        return;
      }
      populatedItems.push({ description: desc, quantity: qty, unitPrice: rate });
    }

    const payload = {
      status: form.status,
      template: form.template,
      currency: form.currency,
      issueDate: form.issueDate || new Date().toISOString().slice(0, 10),
      dueDate: form.dueDate || null,
      client: {
        name: form.client.name.trim(),
        email: form.client.email.trim(),
        address: form.client.address.trim(),
      },
      items: populatedItems,
      taxPercent: Math.max(0, Number(form.taxPercent) || 0),
      discount: Math.max(0, Number(form.discount) || 0),
      notes: form.notes.trim(),
      aiGenerated: Boolean(form.aiGenerated),
      signature: form.signature,
    };

    setSaving(true);
    try {
      if (activeInvoiceId) {
        const response = await api.patch(`/api/invoices/${activeInvoiceId}`, payload);
        const updated = response.data.invoice;
        setInvoices((prev) =>
          prev.map((inv) => (inv._id === updated._id ? updated : inv))
        );
        setForm(invoiceToForm(updated, user));
        setActiveInvoiceNo(updated.invoiceNo);
      } else {
        const response = await api.post('/api/invoices', payload);
        const created = response.data.invoice;
        setInvoices((prev) => [created, ...prev]);
        setActiveInvoiceId(created._id);
        setActiveInvoiceNo(created.invoiceNo);
        setForm(invoiceToForm(created, user));
        await Promise.all([fetchPlanInfo(), refreshUser()]);
      }

      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (error) {
      const code = error.response?.data?.code;
      if (
        error.response?.status === 403 &&
        ['LIMIT_REACHED', 'TEMPLATE_LOCKED', 'FEATURE_LOCKED'].includes(code)
      ) {
        return;
      }
      setSaveError(
        error.response?.data?.message || 'Could not save invoice. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  }, [activeInvoiceId, fetchPlanInfo, form, refreshUser, user]);

  const handleStatusChange = useCallback(
    async (invoiceId, nextStatus) => {
      try {
        const response = await api.patch(`/api/invoices/${invoiceId}/status`, {
          status: nextStatus,
        });
        const updated = response.data.invoice;
        setInvoices((prev) =>
          prev.map((inv) => (inv._id === updated._id ? updated : inv))
        );
        if (invoiceId === activeInvoiceId) {
          setForm((prev) => ({ ...prev, status: updated.status }));
        }
      } catch (error) {
        setSaveError(
          error.response?.data?.message || 'Could not update invoice status.'
        );
      }
    },
    [activeInvoiceId]
  );

  const handleRequestDelete = useCallback((invoice) => {
    if (!invoice?._id) return;
    setDeleteTarget({ id: invoice._id, invoiceNo: invoice.invoiceNo });
    setDeleteError('');
    setDeleteOpen(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget?.id) return;
    const invoiceId = deleteTarget.id;
    setDeleting(true);
    setDeleteError('');
    try {
      await api.delete('/api/invoices/' + invoiceId);
      setInvoices((prev) => prev.filter((inv) => inv._id !== invoiceId));
      setDeleteOpen(false);
      setDeleteTarget(null);
      if (invoiceId === activeInvoiceId) {
        handleNewInvoice();
      }
    } catch (error) {
      setDeleteError(
        error.response?.data?.message || 'Could not delete invoice. Please try again.'
      );
    } finally {
      setDeleting(false);
    }
  }, [activeInvoiceId, deleteTarget, handleNewInvoice]);

  const handleDownloadPdf = useCallback(() => {
    if (previewLockedTemplate) {
      triggerPlanPrompt({
        code: 'TEMPLATE_LOCKED',
        message: `Upgrade to Pro to download PDFs with the ${previewLockedTemplate.name} template.`,
      });
      return;
    }
    if (!activeInvoiceId) {
      setSaveError('Save this invoice before downloading its PDF.');
      return;
    }
    window.print();
  }, [activeInvoiceId, previewLockedTemplate, triggerPlanPrompt]);

  const previewInvoice = useMemo(() => {
    if (previewLockedTemplate) {
      const sampleCurrency = form.currency || 'USD';
      return {
        invoiceNo: 'SAMPLE-001',
        status: 'published',
        template: previewLockedTemplate.id,
        currency: sampleCurrency,
        issueDate: new Date().toISOString().slice(0, 10),
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
          .toISOString()
          .slice(0, 10),
        client: {
          name: 'Horizon Retail Partners',
          email: 'billing@horizonpartners.com',
          address: '420 Market Street, Suite 300',
        },
        items: [
          { description: 'Brand & Strategy Sprint', quantity: 1, unitPrice: 1200 },
          { description: 'Design Implementation', quantity: 10, unitPrice: 85 },
        ],
        taxPercent: 10,
        discount: 0,
        subtotal: 2050,
        taxAmount: 205,
        total: 2255,
        notes: 'Sample preview. Upgrade to Pro to use this template with your own invoice data.',
        signature: {
          type: 'typed',
          data: user?.name || 'Alex Rivera',
        },
      };
    }

    const rawSubtotal = form.items.reduce((sum, item) => {
      const qty = Number(item.quantity) || 0;
      const rate = Number(item.unitPrice) || 0;
      return sum + qty * rate;
    }, 0);
    const subtotal = roundCurrency(rawSubtotal);
    const taxPercent = Math.max(0, Number(form.taxPercent) || 0);
    const discount = Math.max(0, Number(form.discount) || 0);
    const taxAmount = roundCurrency(subtotal * (taxPercent / 100));
    const total = roundCurrency(Math.max(0, subtotal + taxAmount - discount));

    return {
      ...form,
      invoiceNo: activeInvoiceNo || 'DRAFT',
      subtotal,
      taxAmount,
      total,
    };
  }, [activeInvoiceNo, form, previewLockedTemplate, user?.name]);

  const templatesList = planInfo?.templates || [
    { id: 'freelancer', name: 'Freelancer', minPlan: 'free' },
    { id: 'retail', name: 'Retail', minPlan: 'free' },
    { id: 'agency', name: 'Agency', minPlan: 'pro' },
    { id: 'consulting', name: 'Consulting', minPlan: 'pro' },
    { id: 'general-services', name: 'General Services', minPlan: 'pro' },
  ];

  const allowedTemplates =
    planInfo?.rules?.allowedTemplates || ['freelancer', 'retail'];

  const aiNoteEnabled = Boolean(planInfo?.rules?.aiNote);

  const handleSelectUnlockedTemplate = useCallback((templateId) => {
    setPreviewLockedTemplate(null);
    setSavedNotice(false);
    setForm((prev) => ({ ...prev, template: templateId }));
  }, []);

  const handlePreviewLockedTemplate = useCallback((tpl) => {
    setPreviewLockedTemplate(tpl);
    setMobileTab('preview');
  }, []);

  const usageText = useMemo(() => {
    const effectivePlan = planInfo?.plan || user?.plan || 'free';
    const created =
      planInfo?.usage?.invoicesCreated ?? user?.invoicesCreated ?? 0;
    const maxInvoices =
      planInfo?.rules?.maxInvoices !== undefined
        ? planInfo.rules.maxInvoices
        : effectivePlan === 'free'
        ? 2
        : null;

    if (maxInvoices === null) {
      return `${created} invoices created · Unlimited`;
    }
    return `${created} of ${maxInvoices} ${effectivePlan} invoices used`;
  }, [planInfo, user]);

  const allowedSignatureTypes =
    planInfo?.rules?.allowedSignatureTypes || ['typed', 'drawn'];

  return (
    <div className="app-shell-grid bg-cool-white text-dark-navy">
      <WorkspaceSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        invoices={invoices}
        loading={listLoading}
        error={listError}
        onRetry={fetchInvoices}
        activeInvoiceId={activeInvoiceId}
        onSelectInvoice={handleSelectInvoice}
        onDeleteInvoice={handleRequestDelete}
        onNewInvoice={handleNewInvoice}
        onStatusChange={handleStatusChange}
        user={user}
        onLogout={logout}
        activeRoute="workspace"
      />

      <div className="flex flex-col min-w-0 lg:col-start-2">
        {/* Sticky Top Bar (hidden when printing PDF) */}
        <header className="no-print sticky top-0 z-20 bg-white border-b border-light-slate px-md md:px-lg py-sm flex flex-col gap-sm">
          <div className="flex items-center justify-between gap-sm min-h-10">
            <div className="flex items-center gap-sm min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
                className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded bg-white text-midnight-navy border border-light-slate hover:bg-cool-white shrink-0"
              >
                <Menu className="w-5 h-5" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-xs min-w-0">
                <ReceiptText
                  className="hidden sm:inline-block w-[18px] h-[18px] text-electric-blue shrink-0"
                  aria-hidden="true"
                />
                <span className="font-label text-label-sm sm:text-label-md text-on-draft-container truncate">
                  {usageText}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-xs sm:gap-sm shrink-0">
              {savedNotice && (
                <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Saved</span>
                </span>
              )}

              <button
                type="button"
                onClick={handleSave}
                disabled={saving || currencyConversionLoading || editorLoading || Boolean(editorLoadError)}
                className="inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors font-label text-label-md sm:text-label-lg"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>

              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={
                  currencyConversionLoading ||
                  editorLoading ||
                  Boolean(editorLoadError) ||
                  (!activeInvoiceId && !previewLockedTemplate)
                }
                title={
                  !activeInvoiceId && !previewLockedTemplate
                    ? 'Save this invoice before downloading its PDF.'
                    : undefined
                }
                className="inline-flex items-center justify-center gap-xs px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors shadow-sm font-label text-label-md sm:text-label-lg"
              >
                <Download className="w-4 h-4 sm:w-[18px] sm:h-[18px]" aria-hidden="true" />
                <span className="sm:hidden">PDF</span>
                <span className="hidden sm:inline">Download PDF</span>
              </button>
            </div>
          </div>

          {!activeInvoiceId &&
            !previewLockedTemplate &&
            !editorLoading &&
            !editorLoadError && (
              <p className="text-right font-body text-body-sm text-slate">
                Save this invoice before downloading its PDF.
              </p>
            )}

          {/* Mobile Edit / Preview Segmented Tabs */}
          <div
            className="grid grid-cols-2 sm:hidden rounded bg-cool-white p-xs border border-light-slate"
            role="tablist"
            aria-label="Workspace view"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'edit'}
              onClick={() => setMobileTab('edit')}
              className={`py-1.5 rounded-sm font-label text-label-md text-center transition-colors ${
                mobileTab === 'edit'
                  ? 'bg-white text-midnight-navy shadow-sm'
                  : 'text-on-draft-container'
              }`}
            >
              Edit
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'preview'}
              onClick={() => setMobileTab('preview')}
              className={`py-1.5 rounded-sm font-label text-label-md text-center transition-colors ${
                mobileTab === 'preview'
                  ? 'bg-white text-midnight-navy shadow-sm'
                  : 'text-on-draft-container'
              }`}
            >
              Preview
            </button>
          </div>
        </header>

        {/* Main Workspace Grid */}
        <main className="flex-1 workspace-main-pad max-w-[min(100%,1280px)] w-full mx-auto">
          <div className="workspace-split-grid">
            <div className={`no-print ${mobileTab === 'edit' ? 'block' : 'hidden sm:block'}`}>
              <InvoiceEditor
                form={form}
                onFieldChange={handleFieldChange}
                currencyConversion={currencyConversion}
                currencyConversionLoading={currencyConversionLoading}
                currencyConversionError={currencyConversionError}
                onClientChange={handleClientChange}
                onItemChange={handleItemChange}
                onAddItem={handleAddItem}
                onRemoveItem={handleRemoveItem}
                onSave={handleSave}
                saving={saving}
                saveError={saveError}
                fieldErrors={fieldErrors}
                loading={editorLoading}
                loadError={editorLoadError}
                onRetryLoad={() => lastRequestedId && loadInvoiceById(lastRequestedId)}
                onNewInvoice={handleNewInvoice}
                isNew={!activeInvoiceId}
                invoiceNo={activeInvoiceNo}
                onRequestDelete={() => {
                  setDeleteError('');
                  handleRequestDelete({
                    _id: activeInvoiceId,
                    invoiceNo: activeInvoiceNo,
                  });
                }}
                allowedSignatureTypes={allowedSignatureTypes}
                templates={templatesList}
                allowedTemplates={allowedTemplates}
                previewLockedTemplate={previewLockedTemplate}
                onPreviewLockedTemplate={handlePreviewLockedTemplate}
                onSelectUnlockedTemplate={handleSelectUnlockedTemplate}
                aiNoteEnabled={aiNoteEnabled}
                onGenerateAiNote={handleGenerateAiNote}
                aiLoading={aiLoading}
                aiError={aiError}
                onSignatureChange={handleSignatureChange}
                onSaveSignatureToProfile={handleSaveSignatureToProfile}
                savingSignatureProfile={savingSignatureProfile}
                signatureProfileSaved={signatureProfileSaved}
                signatureProfileError={signatureProfileError}
                onUpgradePrompt={triggerPlanPrompt}
              />
            </div>

            {!editorLoadError && (
              <div
                className={`invoice-print-wrapper ${
                  mobileTab === 'preview' ? 'block' : 'hidden sm:block'
                }`}
              >
                <InvoicePreview
                  invoice={previewInvoice}
                  sender={user}
                  loading={editorLoading}
                  lockedTemplate={previewLockedTemplate}
                  onClearLockedPreview={() => setPreviewLockedTemplate(null)}
                  onUpgradePrompt={triggerPlanPrompt}
                />
              </div>
            )}
          </div>
        </main>
      </div>

      <DeleteInvoiceModal
        isOpen={deleteOpen}
        invoiceNo={deleteTarget?.invoiceNo || activeInvoiceNo}
        deleting={deleting}
        error={deleteError}
        onCancel={() => {
          setDeleteOpen(false);
          setDeleteTarget(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
