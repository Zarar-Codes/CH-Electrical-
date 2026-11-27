import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight, ArrowRight, Box } from 'lucide-react';
import { BUSINESS_INFO, CREDIBILITY_ITEMS } from './config/businessInfo';
import { Header } from './components/Header';
import { ResilientImage } from './components/ResilientImage';
import { ElectricalSystem3D } from './components/ElectricalSystem3D';
import { ServicesSection } from './components/ServicesSection';
import { WorkmanshipAndAboutSection } from './components/WorkmanshipAndAboutSection';
import { WarrantyAndReviewsSection } from './components/WarrantyAndReviewsSection';
import { QuotationSection } from './components/QuotationSection';
import { Footer } from './components/Footer';
import { OwnerVerificationModal } from './components/OwnerVerificationModal';
import { SubsystemId } from './three/buildElectricalDiorama';

export default function App() {
  const [selectedServiceForQuote, setSelectedServiceForQuote] = useState<string>(
    'Solar & Renewable Energy',
  );
  const [focus3D, setFocus3D] = useState<SubsystemId | null>(null);
  const [ownerAuditOpen, setOwnerAuditOpen] = useState(false);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectServiceForQuote = (serviceFormOption: string) => {
    setSelectedServiceForQuote(serviceFormOption);
    scrollToSection('contact');
  };

  const handleInspectIn3D = (subsystem: SubsystemId) => {
    setFocus3D(subsystem);
    scrollToSection('system-3d');
  };

  return (
    <div id="home" className="min-h-screen flex flex-col bg-white text-[#181818]">
      <Header onRequestQuote={() => scrollToSection('contact')} />

      <main className="flex-1">
        {/* SECTION 5: HERO */}
        <section
          aria-labelledby="hero-heading"
          className="relative bg-white pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24"
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Editorial Proposition */}
              <div className="lg:col-span-6 flex flex-col justify-between py-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-neutral-600 mb-5">
                    <span className="font-medium text-[#6E5915]">
                      {BUSINESS_INFO.provisionalLocation}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Residential &amp; Commercial Electrical Contractor</span>
                  </div>

                  <h1
                    id="hero-heading"
                    className="font-display font-extrabold text-[#181818] tracking-[-0.03em] leading-[1.06] text-[clamp(2.35rem,4.4vw,3.75rem)]"
                  >
                    Electrical Solutions, Installed with Care.
                  </h1>

                  <p className="mt-6 text-base sm:text-[17px] text-neutral-700 leading-relaxed max-w-xl">
                    From electrical installations and property rewires to solar PV, battery
                    storage, EV charging, and safety inspections, CH Electrical Contractor provides
                    practical electrical solutions for residential and commercial projects across
                    Southampton and surrounding areas.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => scrollToSection('contact')}
                      className="inline-flex items-center justify-center gap-2.5 bg-[#FED800] hover:bg-[#E8C500] text-[#181818] font-display font-bold text-sm sm:text-[15px] px-6 py-3.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181818]"
                    >
                      <span>Request a Quote</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => scrollToSection('services')}
                      className="inline-flex items-center justify-center gap-2 border border-[#181818] text-[#181818] hover:bg-[#181818] hover:text-white font-display font-semibold text-sm sm:text-[15px] px-6 py-3.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181818]"
                    >
                      <span>Explore Our Services</span>
                      <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Quiet Core Specialisms Footer within Hero Split */}
                <div className="mt-10 pt-6 border-t border-neutral-200 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-neutral-600">
                  <span className="font-medium text-[#181818]">Core expertise:</span>
                  <span>Solar &amp; Battery Storage</span>
                  <span aria-hidden="true">·</span>
                  <span>Full &amp; Partial Rewires</span>
                  <span aria-hidden="true">·</span>
                  <span>EV Charging</span>
                  <span aria-hidden="true">·</span>
                  <span>EICRs &amp; Consumer Units</span>
                </div>
              </div>

              {/* Right Layered Visual Composition (Primary LCP Image) */}
              <div className="lg:col-span-6 relative">
                <div className="relative h-full min-h-[300px] sm:min-h-[380px] lg:min-h-full bg-[#181818] p-2 sm:p-3">
                  {/* Subtle technical corner brackets in verified brand volt gold */}
                  <span
                    aria-hidden="true"
                    className="absolute -top-1.5 -left-1.5 w-6 h-6 border-t-2 border-l-2 border-[#FED800]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1.5 -right-1.5 w-6 h-6 border-b-2 border-r-2 border-[#FED800]"
                  />

                  <div className="relative w-full h-full overflow-hidden aspect-[16/10] lg:aspect-auto">
                    <ResilientImage
                      src="/src/assets/images/hero_electrical_install_1795779546744.jpg"
                      alt="Cleanly installed residential hybrid solar inverter, modular battery storage, labelled rotary isolators, and metal consumer unit on a plastered utility wall"
                      width={1408}
                      height={768}
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      fallbackLabel="Modern Residential Electrical & Renewables Installation"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-5 py-4 flex items-end justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-[#FED800]">
                          Clean Installation Standards
                        </p>
                        <p className="text-xs sm:text-sm text-white/95 mt-0.5">
                          Solar inverters, battery storage, switchgear, and circuit protection.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => scrollToSection('system-3d')}
                        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#181818]/90 text-white border border-white/20 hover:border-[#FED800] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Box className="w-3.5 h-3.5 text-[#FED800]" aria-hidden="true" />
                        <span>View 3D System</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 6: COMPACT TRUST & CREDIBILITY STRIP (Full-Width Row Below Hero Split) */}
            <div className="mt-12 pt-8 border-t border-neutral-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {CREDIBILITY_ITEMS.map((item) => (
                <div key={item.label} className="space-y-1">
                  <p className="font-display text-sm font-bold text-[#181818]">{item.label}</p>
                  <p className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* INTERACTIVE THREE.JS 3D HOME ELECTRICAL & RENEWABLES ARCHITECTURE SHOWCASE */}
        <motion.section
          id="system-3d"
          aria-labelledby="system-3d-heading"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="py-16 sm:py-20 bg-[#181818] text-white border-t border-white/10"
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-8">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-[#FED800] mb-2">
                  Interactive 3D System Walkthrough
                </p>
                <h2
                  id="system-3d-heading"
                  className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight"
                >
                  See How Solar, Battery Storage, EV Charging &amp; Circuit Protection Work Together
                </h2>
              </div>
              <p className="text-sm text-neutral-400 max-w-md leading-relaxed">
                Click any component in the 3D cutaway, drag to orbit, or slide the cutaway control
                to inspect roof mounting, switchgear, and armoured cable routes.
              </p>
            </div>

            <ElectricalSystem3D
              externalFocus={focus3D}
              onSelectServiceForQuote={handleSelectServiceForQuote}
            />
          </div>
        </motion.section>

        {/* SECTION 7: SERVICES — CLEAR CUSTOMER PATHWAYS */}
        <ServicesSection
          onEnquireService={handleSelectServiceForQuote}
          onInspectIn3D={handleInspectIn3D}
        />

        {/* SECTIONS 8, 9, 10 & 11: OUR WORK, ABOUT, WHY CHOOSE US, 4-STEP PROCESS */}
        <WorkmanshipAndAboutSection />

        {/* SECTIONS 12 & 13: WARRANTY TRANSPARENCY & CUSTOMER REVIEWS */}
        <WarrantyAndReviewsSection
          onEnquireWarranty={() =>
            handleSelectServiceForQuote('Other / General Electrical Enquiry')
          }
        />

        {/* SECTIONS 14 & 15: SERVICE AREA & QUOTATION ENQUIRY FORM */}
        <QuotationSection preselectedService={selectedServiceForQuote} />
      </main>

      {/* SECTION 16: ORGANISED FOOTER */}
      <Footer
        onSelectService={handleSelectServiceForQuote}
        onOpenOwnerAudit={() => setOwnerAuditOpen(true)}
      />

      {/* Discreet Owner Pre-Launch Verification Modal */}
      <OwnerVerificationModal
        open={ownerAuditOpen}
        onClose={() => setOwnerAuditOpen(false)}
      />
    </div>
  );
}
