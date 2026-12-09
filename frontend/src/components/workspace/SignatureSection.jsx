import { useRef, useState } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Check, Eraser, Lock, Upload } from 'lucide-react';

/**
 * Signature editor section supporting Typed (handwriting font), Draw (react-signature-canvas),
 * and Upload (locked on Free, unlocked on Pro/Advanced). Saves to profile via PATCH /api/account.
 */
export default function SignatureSection({
  signature,
  allowedTypes = ['typed', 'drawn'],
  onChange,
  onSaveToProfile,
  savingProfile,
  profileSavedNotice,
  profileError,
  onUpgradePrompt,
}) {
  const sigCanvasRef = useRef(null);
  const [uploadError, setUploadError] = useState('');

  const activeTab = signature?.type || 'typed';
  const uploadUnlocked = allowedTypes.includes('image');

  function handleTabSelect(tab) {
    setUploadError('');
    if (tab === 'typed') {
      onChange({
        type: 'typed',
        data: activeTab === 'typed' ? signature?.data || '' : '',
      });
    } else if (tab === 'draw') {
      onChange({
        type: 'drawn',
        data: activeTab === 'drawn' ? signature?.data || '' : '',
      });
    } else if (tab === 'image') {
      onChange({
        type: 'image',
        data: activeTab === 'image' ? signature?.data || '' : '',
      });
    }
  }

  function handleDrawEnd() {
    if (!sigCanvasRef.current || sigCanvasRef.current.isEmpty()) return;
    const dataUrl = sigCanvasRef.current.toDataURL('image/png');
    onChange({ type: 'drawn', data: dataUrl });
  }

  function handleClearDraw() {
    if (sigCanvasRef.current) {
      sigCanvasRef.current.clear();
    }
    onChange({ type: 'drawn', data: '' });
  }

  function handleImageUpload(event) {
    setUploadError('');
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please choose a PNG, JPG, or SVG image.');
      return;
    }
    if (file.size > 512 * 1024) {
      setUploadError('Signature image must be under 512 KB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({ type: 'image', data: reader.result });
      }
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="flex flex-col gap-sm pt-md border-t border-light-slate">
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <span className="font-label text-label-md text-midnight-navy">Signature</span>

        <div
          className="inline-flex rounded bg-cool-white p-xs border border-light-slate"
          role="tablist"
          aria-label="Signature method"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'typed'}
            onClick={() => handleTabSelect('typed')}
            className={`px-3 py-1 rounded-sm font-label text-label-sm transition-colors ${
              activeTab === 'typed'
                ? 'bg-white text-midnight-navy shadow-sm'
                : 'text-on-draft-container hover:text-midnight-navy'
            }`}
          >
            Typed
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'drawn'}
            onClick={() => handleTabSelect('drawn')}
            className={`px-3 py-1 rounded-sm font-label text-label-sm transition-colors ${
              activeTab === 'drawn'
                ? 'bg-white text-midnight-navy shadow-sm'
                : 'text-on-draft-container hover:text-midnight-navy'
            }`}
          >
            Draw
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'image'}
            onClick={() => handleTabSelect('image')}
            className={`inline-flex items-center gap-1 px-3 py-1 rounded-sm font-label text-label-sm transition-colors ${
              activeTab === 'image'
                ? 'bg-white text-midnight-navy shadow-sm'
                : 'text-on-draft-container hover:text-midnight-navy'
            }`}
          >
            {!uploadUnlocked && <Lock className="w-3 h-3" aria-hidden="true" />}
            <span>Upload</span>
          </button>
        </div>
      </div>

      {/* Typed Signature Panel */}
      {activeTab === 'typed' && (
        <div className="flex flex-col gap-xs">
          <input
            type="text"
            value={signature?.data || ''}
            onChange={(e) => onChange({ type: 'typed', data: e.target.value })}
            placeholder="Type your full name"
            aria-label="Typed signature"
            className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy placeholder:text-slate border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
          />
          <div className="rounded bg-cool-white border border-light-slate px-md py-sm flex items-center justify-between gap-sm">
            <span className="font-label text-label-sm text-on-draft-container">
              Preview
            </span>
            <span
              className="text-midnight-navy leading-none"
              style={{ fontFamily: '"Caveat", cursive', fontSize: '26px' }}
            >
              {signature?.data || 'Your Signature'}
            </span>
          </div>
        </div>
      )}

      {/* Drawn Signature Panel (react-signature-canvas) */}
      {activeTab === 'drawn' && (
        <div className="flex flex-col gap-xs">
          <div className="relative rounded bg-cool-white border border-light-slate overflow-hidden">
            <SignatureCanvas
              ref={sigCanvasRef}
              penColor="#041934"
              onEnd={handleDrawEnd}
              canvasProps={{
                className: 'w-full h-28 cursor-crosshair block',
                'aria-label': 'Draw signature pad',
              }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-sm">
            <span className="font-body text-body-md text-on-draft-container">
              Sign inside the box above.
            </span>
            <button
              type="button"
              onClick={handleClearDraw}
              className="inline-flex items-center gap-xs px-2.5 py-1 rounded bg-white text-on-draft-container border border-light-slate hover:text-midnight-navy font-label text-label-sm"
            >
              <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear pad</span>
            </button>
          </div>

          {signature?.data && (
            <div className="rounded bg-white border border-light-slate px-sm py-xs flex items-center justify-between gap-sm">
              <span className="font-label text-label-sm text-on-draft-container">
                Saved drawing
              </span>
              <img
                src={signature.data}
                alt="Drawn signature preview"
                className="h-9 w-auto object-contain"
              />
            </div>
          )}
        </div>
      )}

      {/* Upload Signature Panel (Locked on Free, Active on Pro/Advanced) */}
      {activeTab === 'image' && !uploadUnlocked && (
        <div className="rounded bg-cool-white border border-light-slate p-md flex flex-wrap items-center justify-between gap-sm">
          <div className="flex items-center gap-sm min-w-0">
            <Lock className="w-[18px] h-[18px] text-on-draft-container shrink-0" aria-hidden="true" />
            <span className="font-body text-body-md text-on-draft-container">
              Upload a PNG or SVG signature on the Pro plan.
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpgradePrompt?.({
                code: 'FEATURE_LOCKED',
                message: 'Image signature upload requires a Pro or Advanced plan.',
              })
            }
            className="inline-flex items-center px-2.5 py-1 rounded-sm bg-midnight-navy text-white hover:bg-dark-navy font-label text-label-sm uppercase shrink-0"
          >
            Pro
          </button>
        </div>
      )}

      {activeTab === 'image' && uploadUnlocked && (
        <div className="flex flex-col gap-xs">
          <label className="rounded bg-cool-white border border-dashed border-light-outline-strong p-md flex items-center justify-between gap-sm cursor-pointer hover:border-electric-blue transition-colors">
            <span className="inline-flex items-center gap-sm font-label text-label-md text-midnight-navy">
              <Upload className="w-4 h-4 text-electric-blue" aria-hidden="true" />
              <span>Choose signature image (PNG, JPG, SVG)</span>
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/svg+xml"
              onChange={handleImageUpload}
              className="sr-only"
            />
          </label>
          {uploadError && (
            <span role="alert" className="font-label text-label-sm text-light-error">
              {uploadError}
            </span>
          )}
          {signature?.data && (
            <div className="rounded bg-white border border-light-slate px-sm py-xs flex items-center justify-between gap-sm">
              <span className="font-label text-label-sm text-on-draft-container">
                Uploaded image
              </span>
              <img
                src={signature.data}
                alt="Uploaded signature preview"
                className="h-10 w-auto object-contain"
              />
            </div>
          )}
        </div>
      )}

      {/* Save signature to user profile (PATCH /api/account) */}
      {(activeTab !== 'image' || uploadUnlocked) && (
        <div className="flex flex-wrap items-center justify-between gap-sm pt-xs">
          <div className="min-w-0">
            {profileError && (
              <span role="alert" className="font-label text-label-sm text-light-error">
                {profileError}
              </span>
            )}
            {profileSavedNotice && !profileError && (
              <span className="inline-flex items-center gap-1 font-label text-label-sm text-on-success-container bg-success-container px-2 py-0.5 rounded-full">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Saved to profile</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onSaveToProfile}
            disabled={savingProfile}
            className="inline-flex items-center justify-center px-3 py-1.5 rounded bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40 disabled:opacity-60 font-label text-label-sm transition-colors"
          >
            {savingProfile ? 'Saving...' : 'Save signature to profile'}
          </button>
        </div>
      )}
    </div>
  );
}
