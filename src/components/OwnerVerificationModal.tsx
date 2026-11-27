import React from 'react';
import { CheckSquare, X } from 'lucide-react';
import {
  BUSINESS_INFO,
  OWNER_VERIFICATION_CHECKLIST,
} from '../config/businessInfo';

interface OwnerVerificationModalProps {
  open: boolean;
  onClose: () => void;
}

export const OwnerVerificationModal: React.FC<OwnerVerificationModalProps> = ({
  open,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-audit-heading"
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white border border-neutral-200 max-w-3xl w-full max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-neutral-200 px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#6E5915]">
              Single Source of Truth · Brand &amp; Content Governance
            </p>
            <h2
              id="owner-audit-heading"
              className="font-display text-lg font-bold text-[#181818]"
            >
              Owner Pre-Launch Verification Checklist
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close owner verification checklist"
            className="w-9 h-9 border border-neutral-200 flex items-center justify-center text-[#181818] hover:bg-neutral-100 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Verified Extracted Brand Palette */}
          <div>
            <h3 className="font-display text-sm font-bold text-[#181818] mb-3">
              Verified Brand Palette (Extracted from chelectricalcontractor.com)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {BUSINESS_INFO.verifiedBrandPalette.map((swatch) => (
                <div
                  key={swatch.hex}
                  className="border border-neutral-200 p-3 flex items-center gap-3"
                >
                  <span
                    className="w-9 h-9 border border-neutral-300 shrink-0"
                    style={{ backgroundColor: swatch.hex }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#181818] truncate">{swatch.name}</p>
                    <p className="font-mono text-xs text-neutral-600">{swatch.hex}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Discrepancy & Sign-Off Checklist */}
          <div>
            <h3 className="font-display text-sm font-bold text-[#181818] mb-3">
              Items Requiring Owner Sign-Off Before Final Publication
            </h3>
            <ul className="space-y-3">
              {OWNER_VERIFICATION_CHECKLIST.map((item) => (
                <li key={item.area} className="border border-neutral-200 bg-[#F5F5F5]/60 p-4">
                  <div className="flex items-start gap-3">
                    <CheckSquare
                      className="w-4 h-4 text-[#8C731E] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-1.5 text-sm">
                      <p className="font-display font-semibold text-[#181818]">{item.area}</p>
                      <p className="text-xs text-neutral-600 leading-relaxed">
                        <span className="font-semibold text-neutral-800">Audit finding:</span>{' '}
                        {item.discrepancyFound}
                      </p>
                      <p className="text-xs text-neutral-700 leading-relaxed">
                        <span className="font-semibold text-[#181818]">Action:</span>{' '}
                        {item.actionRequired}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
