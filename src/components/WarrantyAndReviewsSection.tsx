import React, { useState } from 'react';
import { FileCheck2, Info, Shield } from 'lucide-react';
import {
  BUSINESS_INFO,
  CUSTOMER_REVIEWS,
  WARRANTY_BREAKDOWN,
} from '../config/businessInfo';

interface WarrantyAndReviewsSectionProps {
  onEnquireWarranty: () => void;
}

export const WarrantyAndReviewsSection: React.FC<WarrantyAndReviewsSectionProps> = ({
  onEnquireWarranty,
}) => {
  const [selectedWarrantyId, setSelectedWarrantyId] = useState<string>(
    WARRANTY_BREAKDOWN[0].id,
  );

  const activeScope =
    WARRANTY_BREAKDOWN.find((item) => item.id === selectedWarrantyId) ??
    WARRANTY_BREAKDOWN[0];

  return (
    <>
      {/* SECTION 12: WARRANTY AND GUARANTEE TRANSPARENCY (HIGH PRIORITY) */}
      <section
        id="warranty"
        aria-labelledby="warranty-heading"
        className="py-20 sm:py-24 bg-[#F5F5F5] border-b border-neutral-200"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-sm font-medium text-[#6E5915] mb-2">
                Warranty &amp; Guarantee Clarity
              </p>
              <h2
                id="warranty-heading"
                className="font-display text-3xl sm:text-4xl font-bold text-[#181818] tracking-tight"
              >
                Clear Separation Between Workmanship &amp; Manufacturer Cover
              </h2>
              <p className="mt-4 text-[15px] text-neutral-700 leading-relaxed">
                Electrical installations combine two distinct forms of cover: the contractor’s
                workmanship guarantee for the installation itself, and the separate manufacturer
                warranties supplied with equipment such as solar panels, inverters, batteries, EV
                chargers, and consumer units.
              </p>

              <div className="mt-6 bg-white border border-neutral-200 p-5">
                <div className="flex items-start gap-3">
                  <Info
                    className="w-5 h-5 text-[#8C731E] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#181818]">
                      Confirmation Prior to Work
                    </h3>
                    <p className="mt-1.5 text-sm text-neutral-700 leading-relaxed">
                      {BUSINESS_INFO.neutralWarrantyStatement}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={onEnquireWarranty}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#181818] underline decoration-[#FED800] decoration-2 underline-offset-4 hover:decoration-[#181818] transition-colors cursor-pointer"
                >
                  <span>Ask about written warranty terms with your quotation</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-neutral-200 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-neutral-200">
                <h3 className="font-display text-lg font-bold text-[#181818]">
                  How Cover Applies by Installation Type
                </h3>
                <span className="text-xs text-neutral-500">
                  Terms confirmed in writing per quotation
                </span>
              </div>

              {/* Interactive installation type tabs */}
              <div
                className="mt-4 flex flex-wrap gap-1.5"
                role="tablist"
                aria-label="Warranty scope by service category"
              >
                {WARRANTY_BREAKDOWN.map((item) => {
                  const isActive = item.id === activeScope.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedWarrantyId(item.id)}
                      className={`px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#181818] text-white'
                          : 'bg-[#F5F5F5] text-neutral-700 hover:bg-neutral-200'
                      }`}
                    >
                      {item.category}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="border border-neutral-200 p-5 bg-[#F5F5F5]/50">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#181818] mb-2">
                    <Shield className="w-4 h-4 text-[#8C731E]" aria-hidden="true" />
                    <span>Contractor Workmanship Guarantee</span>
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed">
                    {activeScope.workmanshipNote}
                  </p>
                </div>

                <div className="border border-neutral-200 p-5 bg-[#F5F5F5]/50">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#181818] mb-2">
                    <FileCheck2 className="w-4 h-4 text-[#8C731E]" aria-hidden="true" />
                    <span>Manufacturer Product Warranties</span>
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed">
                    {activeScope.manufacturerNote}
                  </p>
                </div>
              </div>

              <p className="mt-5 text-xs text-neutral-500 leading-relaxed">
                Warranty durations, registration requirements, and exclusions vary depending on the
                product manufacturer and the scope of installation. Exact written terms are provided
                with your quotation so there is no ambiguity before work begins.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 13: CUSTOMER REVIEWS */}
      <section
        id="reviews"
        aria-labelledby="reviews-heading"
        className="py-20 sm:py-24 bg-white border-b border-neutral-200"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-[#6E5915] mb-2">Customer Feedback</p>
            <h2
              id="reviews-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#181818] tracking-tight"
            >
              What Local Homeowners Say About Working With the Team
            </h2>
            <p className="mt-3 text-base text-neutral-600 leading-relaxed">
              Genuine, attributable comments published on CH Electrical Contractor’s existing
              website from customers across Southampton and surrounding areas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CUSTOMER_REVIEWS.map((review) => (
              <figure
                key={review.id}
                className="border border-neutral-200 bg-white p-6 flex flex-col justify-between"
              >
                <blockquote className="text-[15px] text-neutral-800 leading-relaxed">
                  “{review.quote}”
                </blockquote>

                <figcaption className="mt-6 pt-4 border-t border-neutral-100">
                  <p className="font-display text-sm font-bold text-[#181818]">{review.author}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-neutral-500">
                    <span>{review.projectContext}</span>
                    {review.date && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{review.date}</span>
                      </>
                    )}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
