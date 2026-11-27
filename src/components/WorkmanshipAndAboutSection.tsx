import React, { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  ExternalLink,
  MessageSquare,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react';
import {
  BUSINESS_INFO,
  PROCESS_STEPS,
  WHY_CHOOSE_ITEMS,
} from '../config/businessInfo';
import { ResilientImage } from './ResilientImage';

interface WorkReferenceItem {
  id: string;
  category: string;
  title: string;
  description: string;
  detailNote: string;
  image: string;
  imageAlt: string;
}

const WORKMANSHIP_REFERENCES: WorkReferenceItem[] = [
  {
    id: 'solar-array',
    category: 'Solar PV & Renewables',
    title: 'Roof-Mounted Solar Array & Utility Integration',
    description:
      'Flush-mounted roof arrays paired with tidy DC/AC isolation and cleanly trunked utility-room inverters.',
    detailNote: 'Illustrative installation standard · View completed local jobs on Instagram',
    image: '/src/assets/images/service_solar_battery_1795779546581.jpg',
    imageAlt: 'Illustrative reference of flush-mounted black solar panels on a slate residential roof',
  },
  {
    id: 'consumer-unit',
    category: 'Consumer Units & Testing',
    title: '18th Edition RCBO Board & Circuit Labelling',
    description:
      'Non-combustible steel enclosures with straight conduit entries, surge protection, and legible circuit schedules.',
    detailNote: 'Illustrative installation standard · View completed local jobs on Instagram',
    image: '/src/assets/images/service_testing_consumer_1795779550782.jpg',
    imageAlt: 'Illustrative reference of a neatly wired 18th Edition RCBO consumer unit and test meter',
  },
  {
    id: 'ev-charge',
    category: 'EV Charging Installations',
    title: 'Exterior Brick-Wall EV Charge Point',
    description:
      'Dedicated protected supply circuits, discreet armoured cable routing, and tidy everyday cable storage.',
    detailNote: 'Illustrative installation standard · View completed local jobs on Instagram',
    image: '/src/assets/images/service_ev_charger_1795779549495.jpg',
    imageAlt: 'Illustrative reference of a matte-black home EV wallbox mounted on a brick driveway wall',
  },
  {
    id: 'kitchen-rewire',
    category: 'Property Renovations',
    title: 'Kitchen Rewiring & Architectural Lighting',
    description:
      'Coordinated first-fix and second-fix wiring for recessed lighting, under-cabinet illumination, and appliance feeds.',
    detailNote: 'Illustrative installation standard · View completed local jobs on Instagram',
    image: '/src/assets/images/service_rewire_renovation_1795779548572.jpg',
    imageAlt: 'Illustrative reference of a renovated British kitchen with recessed downlights and wall sockets',
  },
];

const WHY_ICONS = [MessageSquare, Wrench, Compass, ShieldCheck, ClipboardCheck];

export const WorkmanshipAndAboutSection: React.FC = () => {
  const [lightboxItem, setLightboxItem] = useState<WorkReferenceItem | null>(null);

  return (
    <>
      {/* SECTION 8: OUR WORK & WORKMANSHIP STANDARDS */}
      <section
        id="our-work"
        aria-labelledby="our-work-heading"
        className="py-20 sm:py-24 bg-white"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#6E5915] mb-2">
                Our Work &amp; Installation Standards
              </p>
              <h2
                id="our-work-heading"
                className="font-display text-3xl sm:text-4xl font-bold text-[#181818] tracking-tight"
              >
                Practical Workmanship You Can Inspect Clearly
              </h2>
              <p className="mt-3 text-base text-neutral-600 leading-relaxed">
                Below are illustrative installation standards representing the scope of work CH
                Electrical Contractor undertakes. To browse genuine, recently completed jobs across
                Southampton, visit our official Instagram and Facebook project feeds.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={BUSINESS_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#181818] bg-[#FED800] hover:bg-[#E8C500] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Instagram Gallery</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={BUSINESS_INFO.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#181818] border border-neutral-300 hover:border-[#181818] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Facebook Projects</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {WORKMANSHIP_REFERENCES.map((item) => (
              <article
                key={item.id}
                className="group border border-neutral-200 bg-white overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-100 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#181818]"
                  aria-label={`Inspect ${item.title} reference image`}
                >
                  <ResilientImage
                    src={item.image}
                    alt={item.imageAlt}
                    width={800}
                    height={600}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    fallbackLabel={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-5 py-4">
                    <span className="text-xs font-medium text-[#FED800]">{item.category}</span>
                    <h3 className="font-display text-lg font-bold text-white mt-0.5">
                      {item.title}
                    </h3>
                  </div>
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <p className="text-sm text-neutral-700 leading-relaxed">{item.description}</p>
                  <p className="mt-4 pt-3 border-t border-neutral-100 text-xs text-neutral-500">
                    {item.detailNote}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9 & 10: ABOUT CH ELECTRICAL CONTRACTOR + WHY CHOOSE US */}
      <section
        id="about"
        aria-labelledby="about-heading"
        className="py-20 sm:py-24 bg-[#181818] text-white"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="text-sm font-medium text-[#FED800] mb-2">
                  About CH Electrical Contractor
                </p>
                <h2
                  id="about-heading"
                  className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight"
                >
                  Practical Electrical Expertise Built on Careful Execution
                </h2>
                <div className="mt-5 space-y-4 text-[15px] text-neutral-300 leading-relaxed">
                  <p>
                    CH Electrical Contractor ({BUSINESS_INFO.legalName}) supports homeowners,
                    landlords, and commercial premises across {BUSINESS_INFO.provisionalLocation} and
                    surrounding areas with dependable electrical and renewable energy installations.
                  </p>
                  <p>
                    Whether updating legacy wiring during a property refurbishment, installing a
                    modern RCBO consumer unit, fitting a dedicated EV charge point, or integrating
                    rooftop solar PV and battery storage, our focus stays consistent: sound
                    electrical design, neat installation work, and clear communication from initial
                    enquiry through to handover.
                  </p>
                  <p>
                    We take care to protect your property while work is underway, keep cable routes
                    and switchgear well organised, and provide clear answers so you always know what
                    is being installed and why.
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/12 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-neutral-400 text-xs">Primary Operating Area</p>
                  <p className="text-white font-medium mt-1">
                    {BUSINESS_INFO.provisionalLocation}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-400 text-xs">Company Registration</p>
                  <p className="text-white font-mono tabular-nums font-medium mt-1">
                    Co. No. {BUSINESS_INFO.companyNumber} · VAT {BUSINESS_INFO.vatNumber}
                  </p>
                </div>
              </div>
            </div>

            {/* Why Choose Us Column */}
            <div className="lg:col-span-6 bg-[#222222] border border-white/10 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-bold text-white mb-6">
                  Why Customers Work With Us
                </h3>
                <ul className="space-y-5">
                  {WHY_CHOOSE_ITEMS.map((item, idx) => {
                    const Icon = WHY_ICONS[idx % WHY_ICONS.length];
                    return (
                      <li key={item.title} className="flex items-start gap-4">
                        <div className="w-9 h-9 bg-[#181818] border border-white/12 flex items-center justify-center shrink-0 mt-0.5">
                          <Icon className="w-4 h-4 text-[#FED800]" aria-hidden="true" />
                        </div>
                        <div>
                          <h4 className="font-display text-[15px] font-semibold text-white">
                            {item.title}
                          </h4>
                          <p className="text-sm text-neutral-300 mt-1 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="mt-7 pt-5 border-t border-white/10 flex items-center gap-2.5 text-xs text-neutral-400">
                <CheckCircle2 className="w-4 h-4 text-[#FED800] shrink-0" aria-hidden="true" />
                <span>
                  Listed registrations (NAPIT, MCS, TrustMark, RECC) referenced on existing company
                  records; active certificate documentation available upon request.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11: HOW THE PROCESS WORKS */}
      <section
        aria-labelledby="process-heading"
        className="py-20 sm:py-24 bg-white border-b border-neutral-200"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-[#6E5915] mb-2">How the Process Works</p>
            <h2
              id="process-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#181818] tracking-tight"
            >
              A Straightforward Four-Step Quotation &amp; Installation Process
            </h2>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((item) => (
              <li
                key={item.step}
                className="border border-neutral-200 bg-[#F5F5F5]/60 p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono tabular-nums text-2xl font-semibold text-[#8C731E]">
                    {item.step}
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#181818] mt-3">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-neutral-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Lightweight Image Lightbox */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#181818] border border-white/15 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div>
                <p className="text-xs text-[#FED800] font-medium">{lightboxItem.category}</p>
                <h3 className="font-display text-base font-semibold text-white">
                  {lightboxItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close image preview"
                className="w-9 h-9 flex items-center justify-center text-white/80 hover:text-white border border-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="aspect-[4/3] max-h-[68vh] w-full bg-black">
              <ResilientImage
                src={lightboxItem.image}
                alt={lightboxItem.imageAlt}
                width={1200}
                height={900}
                sizes="90vw"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="px-5 py-4 text-sm text-neutral-300 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <p>{lightboxItem.description}</p>
              <span className="text-xs text-neutral-400 shrink-0">
                Illustrative installation standard
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
