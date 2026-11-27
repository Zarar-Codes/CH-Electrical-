import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BUSINESS_INFO, SERVICE_CATEGORIES } from '../config/businessInfo';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onSelectService: (serviceOption: string) => void;
  onOpenOwnerAudit: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectService,
  onOpenOwnerAudit,
}) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#181818] text-neutral-300 border-t border-white/10">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Column 1: Brand & Core Summary */}
          <div className="lg:col-span-4 space-y-4">
            <a href="#home" aria-label="Back to top">
              <BrandLogo variant="light" />
            </a>
            <p className="text-sm text-neutral-400 leading-relaxed max-w-sm">
              Practical residential and commercial electrical installations, property rewires,
              solar PV, battery storage, EV charging, and electrical safety testing across{' '}
              {BUSINESS_INFO.provisionalLocation}.
            </p>
            <p className="text-xs text-neutral-500 font-mono tabular-nums">
              {BUSINESS_INFO.legalName} · Co. No. {BUSINESS_INFO.companyNumber} · VAT{' '}
              {BUSINESS_INFO.vatNumber}
            </p>
          </div>

          {/* Column 2: Quick Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#home" className="hover:text-[#FED800] transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#system-3d" className="hover:text-[#FED800] transition-colors">
                  3D System View
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#FED800] transition-colors">
                  Services
                </a>
              </li>
              <li>
                <a href="#our-work" className="hover:text-[#FED800] transition-colors">
                  Our Work
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#FED800] transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="#warranty" className="hover:text-[#FED800] transition-colors">
                  Warranty Policy
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-[#FED800] transition-colors">
                  Contact &amp; Quotes
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Confirmed Services */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Electrical Services
            </h3>
            <ul className="space-y-2.5 text-sm">
              {SERVICE_CATEGORIES.map((service) => (
                <li key={service.id}>
                  <button
                    type="button"
                    onClick={() => onSelectService(service.formOption)}
                    className="text-left hover:text-[#FED800] transition-colors cursor-pointer"
                  >
                    {service.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Service Areas & Verified Profiles */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-display text-sm font-semibold text-white">
              Service Area &amp; Channels
            </h3>
            <div className="text-sm text-neutral-400 space-y-1.5">
              <p className="text-white font-medium">
                {BUSINESS_INFO.verifiedStreetAddress || BUSINESS_INFO.provisionalLocation}
              </p>
              <p className="text-xs leading-relaxed">
                Serving {BUSINESS_INFO.confirmedServiceAreas.join(', ')}.
              </p>
              {BUSINESS_INFO.verifiedPhone && (
                <p className="text-xs font-mono tabular-nums text-neutral-300 pt-1">
                  {BUSINESS_INFO.verifiedPhone}
                </p>
              )}
              {BUSINESS_INFO.verifiedEmail && (
                <p className="text-xs text-neutral-300">{BUSINESS_INFO.verifiedEmail}</p>
              )}
            </div>

            <div className="flex flex-col space-y-2 pt-2 text-sm">
              <a
                href={BUSINESS_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-neutral-200 hover:text-[#FED800] transition-colors"
              >
                <span>Instagram ({BUSINESS_INFO.instagramHandle})</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href={BUSINESS_INFO.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-neutral-200 hover:text-[#FED800] transition-colors"
              >
                <span>Facebook ({BUSINESS_INFO.facebookHandle})</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Governance Strip */}
        <div className="pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-neutral-500">
          <p>
            © {currentYear} {BUSINESS_INFO.legalName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#warranty" className="hover:text-neutral-300 transition-colors">
              Warranty &amp; Guarantee Notice
            </a>
            <button
              type="button"
              onClick={onOpenOwnerAudit}
              className="hover:text-[#FED800] transition-colors cursor-pointer"
            >
              Owner Pre-Launch Verification
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
