import React, { useState } from 'react';
import { ArrowRight, Box, Check } from 'lucide-react';
import { SERVICE_CATEGORIES, ServiceCategory } from '../config/businessInfo';
import { ResilientImage } from './ResilientImage';
import { SubsystemId } from '../three/buildElectricalDiorama';

interface ServicesSectionProps {
  onEnquireService: (serviceFormOption: string) => void;
  onInspectIn3D: (focus: SubsystemId) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  onEnquireService,
  onInspectIn3D,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  const visibleServices =
    selectedFilter === 'all'
      ? SERVICE_CATEGORIES
      : SERVICE_CATEGORIES.filter((s) => s.id === selectedFilter);

  const renderCard = (service: ServiceCategory, featuredWide: boolean) => (
    <article
      key={service.id}
      className={`group bg-white border border-neutral-200 flex flex-col justify-between transition-colors duration-200 hover:border-[#181818] ${
        featuredWide ? 'lg:col-span-2 lg:grid lg:grid-cols-12' : ''
      }`}
    >
      <div
        className={`relative overflow-hidden bg-neutral-100 ${
          featuredWide ? 'lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:h-full' : 'aspect-[4/3]'
        }`}
      >
        <ResilientImage
          src={service.image}
          alt={service.imageAlt}
          width={800}
          height={600}
          sizes={
            featuredWide
              ? '(max-width: 1024px) 100vw, 42vw'
              : '(max-width: 768px) 100vw, 50vw'
          }
          fallbackLabel={service.title}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>

      <div
        className={`p-6 sm:p-7 flex flex-col justify-between ${
          featuredWide ? 'lg:col-span-7' : 'flex-1'
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-4 text-xs text-neutral-500 mb-3">
            <span className="font-mono tabular-nums font-medium text-[#6E5915]">
              Service {service.index}
            </span>
            <span>Residential &amp; Commercial</span>
          </div>

          <h3 className="font-display text-xl sm:text-[22px] font-bold text-[#181818] tracking-tight leading-snug">
            {service.title}
          </h3>

          <p className="mt-3 text-[15px] text-neutral-700 leading-relaxed">
            {service.summary}
          </p>

          <div className="mt-4 pt-4 border-t border-neutral-100">
            <p className="text-xs font-semibold text-[#181818] mb-1">
              Typical customer requirement
            </p>
            <p className="text-sm text-neutral-600 leading-relaxed">
              {service.typicalRequirement}
            </p>
          </div>

          <ul className="mt-4 space-y-2" aria-label={`Services included in ${service.title}`}>
            {service.includedServices.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-neutral-800">
                <Check
                  className="w-4 h-4 text-[#8C731E] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 pt-5 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onEnquireService(service.formOption)}
            className="inline-flex items-center gap-2 bg-[#181818] hover:bg-[#2d2d2d] text-white font-display font-semibold text-sm px-4 py-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181818]"
          >
            <span>Enquire About This Service</span>
            <ArrowRight className="w-4 h-4 text-[#FED800]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onInspectIn3D(service.focus3D)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-[#181818] py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Box className="w-3.5 h-3.5 text-[#8C731E]" aria-hidden="true" />
            <span>Inspect in 3D</span>
          </button>
        </div>
      </div>
    </article>
  );

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="py-20 sm:py-24 bg-[#F5F5F5] border-y border-neutral-200"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#6E5915] mb-2">
              Confirmed Electrical &amp; Renewable Services
            </p>
            <h2
              id="services-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#181818] tracking-tight"
            >
              Clear Pathways for Every Residential &amp; Commercial Requirement
            </h2>
            <p className="mt-3 text-base text-neutral-600 leading-relaxed">
              Select the service area that matches your property project. Every installation is
              scoped around your existing electrical supply and confirmed in writing before work
              starts.
            </p>
          </div>

          {/* Interactive Filter Controls (Functional buttons, not static metadata pills) */}
          <div
            className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 border border-neutral-200 self-start lg:self-end"
            role="tablist"
            aria-label="Filter service categories"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedFilter === 'all'}
              onClick={() => setSelectedFilter('all')}
              className={`px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedFilter === 'all'
                  ? 'bg-[#181818] text-white'
                  : 'text-neutral-600 hover:text-[#181818] hover:bg-neutral-100'
              }`}
            >
              All Services (5)
            </button>
            {SERVICE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedFilter === cat.id}
                onClick={() => setSelectedFilter(cat.id)}
                className={`px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedFilter === cat.id
                    ? 'bg-[#181818] text-white'
                    : 'text-neutral-600 hover:text-[#181818] hover:bg-neutral-100'
                }`}
              >
                {cat.shortTitle}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {visibleServices.map((service, idx) =>
            renderCard(service, selectedFilter === 'all' && idx === 0),
          )}
        </div>
      </div>
    </section>
  );
};
