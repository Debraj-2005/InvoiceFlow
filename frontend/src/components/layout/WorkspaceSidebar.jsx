import { AlertCircle, LogOut, Plus, ReceiptText, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import BrandLogo from '../ui/BrandLogo';
import { formatCurrency, getInitials } from '../../utils/format';

const STATUS_BADGE_CLASSES = {
  draft: 'bg-draft-container text-on-draft-container',
  published: 'bg-light-primary-container text-light-on-primary-container',
  paid: 'bg-success-container text-on-success-container',
};

const TEMPLATE_CATEGORIES = [
  { id: 'freelancer', label: 'Freelancer' },
  { id: 'retail', label: 'Retail' },
  { id: 'agency', label: 'Agency' },
  { id: 'consulting', label: 'Consulting' },
  { id: 'general-services', label: 'General Services' },
];

export default function WorkspaceSidebar({
  isOpen,
  onClose,
  invoices,
  loading,
  error,
  onRetry,
  activeInvoiceId,
  onSelectInvoice,
  onDeleteInvoice,
  onNewInvoice,
  onStatusChange,
  user,
  onLogout,
  activeRoute = 'workspace',
}) {
  const [templateFilter, setTemplateFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const initials = getInitials(user?.name);
  const planLabel = user?.plan
    ? user.plan.charAt(0).toUpperCase() + user.plan.slice(1)
    : 'Free';
  const filteredInvoices = invoices.filter((invoice) => {
    const matchesTemplate =
      templateFilter === 'all' || (invoice.template || 'freelancer') === templateFilter;
    const matchesStatus =
      statusFilter === 'all' || (invoice.status || 'draft').toLowerCase() === statusFilter;
    return matchesTemplate && matchesStatus;
  });
  const getTemplateLabel = (templateId) =>
    TEMPLATE_CATEGORIES.find((template) => template.id === templateId)?.label || 'Freelancer';

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="no-print fixed inset-0 z-30 bg-deep-navy/60 lg:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Workspace navigation"
        className={`no-print fixed inset-y-0 left-0 z-40 w-[min(85vw,288px)] lg:w-64 bg-midnight-navy text-brand-dark-text border-r border-brand-dark-border flex flex-col justify-between transform transition-transform duration-200 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top: Logo + New Invoice + History */}
        <div className="flex flex-col gap-md p-md overflow-y-auto flex-1">
          <div className="flex items-center justify-between gap-sm">
            <BrandLogo to="/app" onDark size="sm" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded text-brand-dark-muted hover:text-white hover:bg-deep-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-dark-accent"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onNewInvoice();
              onClose();
            }}
            className="w-full inline-flex items-center justify-center gap-sm px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-dark-accent transition-colors shadow-sm"
          >
            <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span className="font-label text-label-lg">New invoice</span>
          </button>

          <div className="flex flex-col gap-xs pt-xs">
            <span className="font-label text-label-sm text-brand-dark-muted uppercase px-xs">
              Invoice history
            </span>

            {!loading && !error && invoices.length > 0 && (
              <>
                <label className="flex flex-col gap-xs px-xs">
                  <span className="font-label text-label-sm text-brand-dark-muted">
                    Template category
                  </span>
                  <select
                    value={templateFilter}
                    onChange={(event) => setTemplateFilter(event.target.value)}
                    aria-label="Filter invoices by template category"
                    className="w-full px-2.5 py-2 rounded bg-deep-navy text-white border border-brand-dark-border font-label text-label-sm focus:outline-none focus:ring-2 focus:ring-brand-dark-accent"
                  >
                    <option value="all">All categories</option>
                    {TEMPLATE_CATEGORIES.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-xs px-xs">
                  <span className="font-label text-label-sm text-brand-dark-muted">
                    Invoice status
                  </span>
                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    aria-label="Filter invoices by status"
                    className="w-full px-2.5 py-2 rounded bg-deep-navy text-white border border-brand-dark-border font-label text-label-sm focus:outline-none focus:ring-2 focus:ring-brand-dark-accent"
                  >
                    <option value="all">All statuses</option>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="paid">Paid</option>
                  </select>
                </label>
              </>
            )}

            {loading ? (
              <div className="flex flex-col gap-xs" aria-label="Loading invoices">
                {[0, 1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="p-sm rounded bg-deep-navy/50 border border-brand-dark-border/50 flex flex-col gap-xs"
                  >
                    <div className="flex items-center justify-between gap-xs">
                      <div className="h-3.5 w-20 rounded-sm bg-brand-dark-border animate-pulse" />
                      <div className="h-4 w-12 rounded-full bg-brand-dark-border animate-pulse" />
                    </div>
                    <div className="flex items-center justify-between gap-xs">
                      <div className="h-3.5 w-28 rounded-sm bg-brand-dark-border animate-pulse" />
                      <div className="h-3.5 w-14 rounded-sm bg-brand-dark-border animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div
                role="alert"
                className="p-sm rounded bg-light-error-container text-light-on-error-container flex flex-col gap-xs"
              >
                <div className="flex items-center gap-xs font-label text-label-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={onRetry}
                  className="self-start underline font-label text-label-sm hover:opacity-80"
                >
                  Retry
                </button>
              </div>
            ) : invoices.length === 0 ? (
              <div className="p-md rounded bg-deep-navy/40 border border-brand-dark-border text-center flex flex-col items-center gap-xs">
                <ReceiptText
                  className="w-6 h-6 text-brand-dark-muted"
                  aria-hidden="true"
                />
                <span className="font-label text-label-md text-brand-dark-text">
                  No invoices yet
                </span>
                <p className="font-body text-body-md text-brand-dark-muted">
                  Click New invoice above to create your first one.
                </p>
              </div>
            ) : (
              <nav className="flex flex-col gap-xs" aria-label="Past invoices">
                {filteredInvoices.length === 0 ? (
                  <p className="p-sm rounded bg-deep-navy/40 border border-brand-dark-border font-body text-body-md text-brand-dark-muted">
                    No invoices match these filters.
                  </p>
                ) : filteredInvoices.map((inv) => {
                  const isActive = inv._id === activeInvoiceId;
                  const statusStyle =
                    STATUS_BADGE_CLASSES[inv.status] || STATUS_BADGE_CLASSES.draft;

                  return (
                    <div
                      key={inv._id}
                      className={`w-full p-sm rounded border flex flex-col gap-xs transition-colors ${
                        isActive
                          ? 'bg-deep-navy border-brand-dark-border'
                          : 'border-transparent hover:bg-deep-navy/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-xs">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectInvoice(inv);
                            onClose();
                          }}
                          className="font-mono text-mono-md text-white tabular-nums text-left truncate flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-dark-accent rounded-sm"
                        >
                          {inv.invoiceNo}
                        </button>

                        <select
                          aria-label={`Change status for ${inv.invoiceNo}`}
                          value={inv.status || 'draft'}
                          onChange={(e) => onStatusChange(inv._id, e.target.value)}
                          className={`px-2 py-0.5 rounded-full font-label text-label-sm border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-dark-accent ${statusStyle}`}
                        >
                          <option value="draft">Draft</option>
                          <option value="published">Published</option>
                          <option value="paid">Paid</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onSelectInvoice(inv);
                          onClose();
                        }}
                        className="w-full flex items-center justify-between gap-xs text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-dark-accent rounded-sm"
                      >
                        <span className="font-body text-body-md text-brand-dark-muted truncate">
                          {inv.client?.name || 'Unnamed client'}
                        </span>
                        <span
                          className={isActive ? 'font-mono text-mono-md tabular-nums shrink-0 text-white' : 'font-mono text-mono-md tabular-nums shrink-0 text-brand-dark-muted'}
                        >
                          {formatCurrency(inv.total, inv.currency)}
                        </span>
                      </button>
                      <div className="flex items-center justify-between gap-xs">
                        <span className="inline-flex w-fit px-2 py-0.5 rounded-full bg-deep-navy text-brand-dark-accent font-label text-label-sm">
                          {getTemplateLabel(inv.template || 'freelancer')} template
                        </span>
                        {onDeleteInvoice && (
                          <button
                            type="button"
                            onClick={() => onDeleteInvoice(inv)}
                            title={'Delete invoice ' + inv.invoiceNo}
                            aria-label={'Delete invoice ' + inv.invoiceNo}
                            className="inline-flex items-center justify-center w-8 h-8 rounded text-brand-dark-muted hover:text-white hover:bg-light-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-dark-accent shrink-0"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </nav>
            )}
          </div>
        </div>

        {/* Bottom: Avatar, Name, Plan Badge, Account Link & Logout */}
        <div
          className={`p-md border-t border-brand-dark-border flex items-center justify-between gap-sm ${
            activeRoute === 'account' ? 'bg-deep-navy' : 'bg-deep-navy/60'
          }`}
        >
          <div className="flex items-center gap-sm min-w-0">
            <div className="w-9 h-9 rounded-full bg-electric-blue text-white flex items-center justify-center shrink-0 font-label text-label-md">
              {initials}
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-xs">
                <span className="font-label text-label-md text-white truncate">
                  {user?.name || 'User'}
                </span>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm bg-deep-navy text-brand-dark-text border border-brand-dark-border font-label text-label-sm">
                  {planLabel}
                </span>
              </div>
              <div className="flex items-center gap-md">
                <Link
                  to="/app/account"
                  onClick={onClose}
                  className={`font-label text-label-sm transition-colors w-fit ${
                    activeRoute === 'account'
                      ? 'text-white'
                      : 'text-brand-dark-accent hover:text-white'
                  }`}
                >
                  Account
                </Link>
                <Link
                  to="/app/plans"
                  onClick={onClose}
                  className={`font-label text-label-sm transition-colors w-fit ${
                    activeRoute === 'plans'
                      ? 'text-white'
                      : 'text-brand-dark-accent hover:text-white'
                  }`}
                >
                  Plans
                </Link>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            title="Log out"
            aria-label="Log out"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-brand-dark-muted hover:text-white hover:bg-deep-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-dark-accent shrink-0 transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </aside>
    </>
  );
}
