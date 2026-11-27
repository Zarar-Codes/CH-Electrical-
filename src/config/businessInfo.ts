export interface ServiceCategory {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  formOption: string;
  image: string;
  imageAlt: string;
  summary: string;
  typicalRequirement: string;
  includedServices: string[];
  focus3D: 'solar' | 'battery' | 'ev' | 'consumer' | 'overview';
}

export interface CustomerReview {
  id: string;
  author: string;
  date?: string;
  projectContext: string;
  quote: string;
  sourceLabel: string;
}

export interface WarrantyCategoryScope {
  id: string;
  category: string;
  workmanshipNote: string;
  manufacturerNote: string;
  status: 'Requires owner confirmation';
}

export interface OwnerVerificationItem {
  area: string;
  discrepancyFound: string;
  actionRequired: string;
}

/**
 * SINGLE SOURCE OF TRUTH — CH ELECTRICAL CONTRACTOR
 *
 * Update verified contact details, customer-facing address, warranty terms, and
 * accreditation numbers here once confirmed by the business owner. Every section
 * (Header, Contact, Footer, Warranty, and Governance panel) reads from this file
 * so contradictory details can never appear across pages or sections.
 */
export const BUSINESS_INFO = {
  brandName: 'CH Electrical Contractor',
  legalName: 'CH Electrical Contractors Ltd',
  companyNumber: '15579604',
  vatNumber: '484367064',
  websiteUrl: 'https://chelectricalcontractor.com/',
  instagramUrl: 'https://www.instagram.com/ch_electricalcontractor/',
  instagramHandle: '@ch_electricalcontractor',
  facebookUrl: 'https://www.facebook.com/CHElectricalContractor/',
  facebookHandle: 'CHElectricalContractor',

  /**
   * Address governance (Section 14):
   * Live website & third-party listings currently show conflicting addresses
   * (Unit 5 Radcliffe Rd, SO14 0PH vs 20 Quayside Rd, SO18 1EG).
   * Keep `verifiedStreetAddress` as null until the owner confirms the single
   * customer-facing address (and whether visits by appointment are appropriate).
   */
  provisionalLocation: 'Southampton, Hampshire',
  verifiedStreetAddress: null as string | null,

  /**
   * Contact governance (Section 15):
   * Third-party listings and live pages show multiple telephone numbers
   * (02381 113214 / 07399 806174) and two email addresses
   * (info@chelectricalcontractor.com / chris@chelectricalcontractor.com).
   * Set the single confirmed values below after owner sign-off.
   */
  verifiedPhone: null as string | null,
  verifiedEmail: null as string | null,

  /**
   * Confirmed service locations listed on chelectricalcontractor.com:
   */
  confirmedServiceAreas: [
    'Southampton',
    "Chandler's Ford",
    'Chilworth',
    'Hedge End',
    'Netley',
    'Winchester',
  ],

  /**
   * Verified brand colours extracted directly from chelectricalcontractor.com
   * Elementor Global Kit CSS (post-5.css).
   */
  verifiedBrandPalette: [
    { name: 'Primary Charcoal', hex: '#181818', source: 'Verified from existing site (--e-global-color-primary)' },
    { name: 'Signature Volt Gold', hex: '#FED800', source: 'Verified from existing site (--e-global-color-accent)' },
    { name: 'Burnished Brass', hex: '#8C731E', source: 'Verified from existing site (--e-global-color-secondary)' },
    { name: 'Architectural Surface', hex: '#F5F5F5', source: 'Verified from existing site (--e-global-color-54270e2)' },
    { name: 'Pure Canvas', hex: '#FFFFFF', source: 'Verified from existing site (--e-global-color-0ea134e)' },
  ],

  /**
   * Neutral warranty statement (Section 12):
   * Existing pages publish conflicting numerical guarantees (2-year vs 3-year vs 10-year).
   * Until the owner confirms the exact workmanship vs manufacturer warranty terms,
   * no unverified numerical guarantee is displayed.
   */
  neutralWarrantyStatement:
    'Please contact us to confirm the applicable workmanship guarantee and any manufacturer warranty associated with your installation.',
};

export const CREDIBILITY_ITEMS = [
  {
    label: 'Based in Southampton',
    detail: 'Serving residential and commercial properties across Southampton and surrounding areas.',
  },
  {
    label: 'Domestic & Commercial',
    detail: 'Electrical installations, property rewires, solar PV, battery storage, EV charging, and testing.',
  },
  {
    label: 'Listed Scheme Memberships',
    detail: 'NAPIT, MCS, TrustMark, and RECC are referenced on the existing company website (verify current certificate numbers prior to final sign-off).',
  },
  {
    label: 'Written Quotations',
    detail: 'Clear, itemised scope of work agreed before any electrical installation begins.',
  },
];

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'solar-renewables',
    index: '01',
    title: 'Solar & Renewable Energy',
    shortTitle: 'Solar & Battery',
    formOption: 'Solar & Renewable Energy',
    image: '/src/assets/images/service_solar_battery_1795779546581.jpg',
    imageAlt:
      'Flush-mounted all-black monocrystalline solar photovoltaic panels installed on a modern pitched slate roof',
    summary:
      'Practical solar PV and home battery storage installations designed around your roof layout, existing electrical supply, and household electricity demand.',
    typicalRequirement:
      'Homeowners and commercial premises looking to generate on-site electricity, store surplus generation, or upgrade existing electrical connections for renewable equipment.',
    includedServices: [
      'Solar panel (PV) installations',
      'Solar electrical installation work and AC/DC isolation',
      'Home battery storage installations',
      'Solar-related electrical upgrades and integration',
    ],
    focus3D: 'solar',
  },
  {
    id: 'rewiring-renovations',
    index: '02',
    title: 'Electrical Rewiring & Property Renovations',
    shortTitle: 'Rewiring & Renovations',
    formOption: 'Electrical Rewiring & Property Renovations',
    image: '/src/assets/images/service_rewire_renovation_1795779548572.jpg',
    imageAlt:
      'Newly renovated modern British kitchen showing recessed ceiling downlights, under-cabinet lighting, and switched UK wall sockets',
    summary:
      'Carefully planned full and partial rewires that bring older properties up to current electrical safety standards and support modern kitchen or extension layouts.',
    typicalRequirement:
      'Older homes with dated wiring, properties undergoing refurbishment or kitchen remodelling, and extensions requiring dedicated new circuits.',
    includedServices: [
      'Full house rewires',
      'Partial property rewires',
      'Kitchen rewiring and appliance circuits',
      'Electrical alterations for renovations and extensions',
      'Additional electrical circuits and upgrades',
    ],
    focus3D: 'overview',
  },
  {
    id: 'ev-charging',
    index: '03',
    title: 'EV Charging Installations',
    shortTitle: 'EV Charging',
    formOption: 'EV Charging Installations',
    image: '/src/assets/images/service_ev_charger_1795779549495.jpg',
    imageAlt:
      'Matte-black residential electric vehicle wallbox charger cleanly mounted on a brick driveway wall with neatly coiled Type-2 charging cable',
    summary:
      'Dedicated home and workplace EV charge-point installations with tidy cable routing, appropriate circuit protection, and supply-capacity checks for suitable properties.',
    typicalRequirement:
      'Drivers with off-street parking and commercial premises seeking safe, dedicated charging hardware rather than relying on standard domestic sockets.',
    includedServices: [
      'Home EV charger installation',
      'Dedicated EV charging electrical connections',
      'Charging installations for suitable residential and commercial properties',
    ],
    focus3D: 'ev',
  },
  {
    id: 'inspections-testing',
    index: '04',
    title: 'Electrical Inspections & Testing',
    shortTitle: 'EICRs & Testing',
    formOption: 'Electrical Inspections & Testing (EICR)',
    image: '/src/assets/images/service_testing_consumer_1795779550782.jpg',
    imageAlt:
      'Modern metal 18th Edition RCBO consumer unit with straight conduit runs and a calibrated digital multifunction electrical tester on a workbench',
    summary:
      'Thorough Electrical Installation Condition Reports (EICRs) and safety testing to assess the condition of fixed wiring, identify defects clearly, and explain any remedial options.',
    typicalRequirement:
      'Homeowners buying or selling a property, landlords meeting statutory inspection obligations, and commercial property managers maintaining electrical compliance.',
    includedServices: [
      'Electrical Installation Condition Reports (EICRs)',
      'Periodic electrical safety inspections',
      'Domestic and commercial testing and inspection services',
    ],
    focus3D: 'consumer',
  },
  {
    id: 'consumer-units-general',
    index: '05',
    title: 'Consumer Units & General Electrical Work',
    shortTitle: 'Consumer Units & General',
    formOption: 'Consumer Units & General Electrical Work',
    image: '/src/assets/images/hero_electrical_install_1795779546744.jpg',
    imageAlt:
      'Cleanly installed utility wall featuring a metal consumer unit, labelled rotary isolators, hybrid inverter, and neatly trunked electrical conduits',
    summary:
      'Modern metal consumer unit upgrades, circuit protection improvements, fault investigation, and everyday electrical installation work carried out neatly and safely.',
    typicalRequirement:
      'Properties with legacy fuse boards lacking modern circuit protection, intermittent electrical faults, or rooms needing additional sockets, circuits, or lighting.',
    includedServices: [
      'Fuse-board and consumer-unit changes',
      'Additional sockets, switches, and circuits',
      'Electrical fault investigation and rectification',
      'Interior, exterior, and garden-room lighting installations',
    ],
    focus3D: 'consumer',
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Tell Us What You Need',
    description:
      'Share your electrical requirements, property location, and any relevant details using the enquiry form below.',
  },
  {
    step: '02',
    title: 'Discuss the Project',
    description:
      'CH Electrical Contractor reviews your requirements, asks any practical questions about the property, and outlines the right next steps.',
  },
  {
    step: '03',
    title: 'Receive a Quotation',
    description:
      'You receive a clear written quotation based on the actual scope of work, equipment, and site conditions.',
  },
  {
    step: '04',
    title: 'Installation & Completion',
    description:
      'The agreed electrical work is carried out cleanly and safely, followed by relevant testing and documentation where applicable.',
  },
];

export const WHY_CHOOSE_ITEMS = [
  {
    title: 'Clear, Straightforward Communication',
    description:
      'We explain what is required, what we are doing on site, and what comes next in plain English without unnecessary jargon.',
  },
  {
    title: 'Careful, Tidy Workmanship',
    description:
      'From straight conduit runs and clearly labelled consumer units to leaving rooms clean at the end of each day, installation quality matters.',
  },
  {
    title: 'Solutions Suited to Your Property',
    description:
      'Every property has different wiring age, supply capacity, and layout constraints. Recommendations are tailored to the actual building.',
  },
  {
    title: 'Domestic & Commercial Capability',
    description:
      'Whether upgrading a family home, rewiring a kitchen, or integrating solar PV, battery storage, and EV charging, one team coordinates the work.',
  },
  {
    title: 'Testing & Documentation Included',
    description:
      'Where applicable, completed electrical installations are tested and accompanied by the relevant electrical certification and handover guidance.',
  },
];

export const WARRANTY_BREAKDOWN: WarrantyCategoryScope[] = [
  {
    id: 'general',
    category: 'General Electrical Installations',
    workmanshipNote: 'Covers installation workmanship performed by CH Electrical Contractor, subject to confirmed terms.',
    manufacturerNote: 'Accessories, switchgear, and lighting fittings carry their respective manufacturer product warranties.',
    status: 'Requires owner confirmation',
  },
  {
    id: 'rewiring',
    category: 'Full & Partial Rewiring',
    workmanshipNote: 'Covers fixed wiring installation and circuit terminations once confirmed in your quotation.',
    manufacturerNote: 'Connected accessories, protective devices, and fixtures are covered by individual manufacturer warranties.',
    status: 'Requires owner confirmation',
  },
  {
    id: 'consumer-unit',
    category: 'Consumer-Unit Installations',
    workmanshipNote: 'Covers board replacement workmanship, earthing connections, and circuit testing documentation.',
    manufacturerNote: 'Enclosure, RCBOs, and surge protection devices are subject to the switchgear manufacturer’s terms.',
    status: 'Requires owner confirmation',
  },
  {
    id: 'solar',
    category: 'Solar PV Installations',
    workmanshipNote: 'Covers roof mounting, electrical integration, and commissioning workmanship as confirmed prior to work.',
    manufacturerNote: 'Solar panels, inverters, and mounting hardware each carry separate manufacturer performance and product warranties.',
    status: 'Requires owner confirmation',
  },
  {
    id: 'battery',
    category: 'Battery Storage Installations',
    workmanshipNote: 'Covers electrical installation, isolation switchgear, and system configuration.',
    manufacturerNote: 'Battery modules and hybrid inverters carry separate manufacturer warranties with product-specific cycle conditions.',
    status: 'Requires owner confirmation',
  },
  {
    id: 'ev',
    category: 'EV Charger Installations',
    workmanshipNote: 'Covers dedicated supply circuit, protection devices, and wallbox mounting workmanship.',
    manufacturerNote: 'The EV charge-point unit itself is backed by the charge-point manufacturer’s warranty terms.',
    status: 'Requires owner confirmation',
  },
];

/**
 * Genuine, attributable customer feedback published on chelectricalcontractor.com.
 * Presented verbatim in meaning without fabricated aggregate scores.
 */
export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'conor-m',
    author: 'Conor M.',
    date: '30 Jan 2026',
    projectContext: 'Full House Rewire & Fuse Board Replacement',
    quote:
      'Chris & Kane have been absolutely outstanding. My wife and I bought our first house and to our horror the entire house needed a rewire. The fusebox was from the 70s and the cabling was decommissioned years ago and was unsafe. Chris came and quoted and was very fair with the price. They have been great at communicating throughout the entire rewire, explaining what they have done and what will be next.',
    sourceLabel: 'Published on chelectricalcontractor.com',
  },
  {
    id: 'roman-l',
    author: 'Roman L.',
    date: '02 Nov 2026',
    projectContext: 'Electrical & Solar Installation',
    quote:
      'Really good team to work with. CH Electrical are professional, responsive and easy to deal with, and clearly take pride in their electrical and solar work. Highly recommended.',
    sourceLabel: 'Published on chelectricalcontractor.com',
  },
  {
    id: 'anthony-b',
    author: 'Anthony Billings',
    projectContext: 'Garden Lodge Supply, Lighting & Sockets',
    quote:
      'An outstanding job installing electricity supply, lights, wall heaters and plug sockets in a solid wood garden lodge. Ryan had great attention to detail, listened to and adapted to customer requests to create a stylish effect which minimised unsightly cables in a log cabin. Realistic quote and a truly professional approach to the job.',
    sourceLabel: 'Published on chelectricalcontractor.com',
  },
  {
    id: 'aj-s',
    author: 'Aj S.',
    date: '25 Jul 2026',
    projectContext: 'Residential Electrical Work',
    quote:
      'Chris did an excellent job from start to finish. He was professional, friendly, and clearly takes pride in his work. Everything was completed to a high standard, and he made sure everything was tidy before he left. Communication was great throughout, and I really appreciated how reliable and efficient he was.',
    sourceLabel: 'Published on chelectricalcontractor.com',
  },
  {
    id: 'june-g',
    author: 'June Glasspell',
    projectContext: 'Domestic Electrical Installation',
    quote:
      'Punctual. Gave a good quote. Completed the work to my satisfaction. Left site clean and tidy. I was quite happy to leave him working at my property when I had to attend a medical appointment.',
    sourceLabel: 'Published on chelectricalcontractor.com',
  },
  {
    id: 'gail-j',
    author: 'Gail J.',
    date: '26 Oct 2026',
    projectContext: 'Electrical Service',
    quote:
      'Great team. Reasonable price, polite, respectful and thorough. Would definitely not hesitate to recommend.',
    sourceLabel: 'Published on chelectricalcontractor.com',
  },
];

export const OWNER_VERIFICATION_CHECKLIST: OwnerVerificationItem[] = [
  {
    area: 'Warranty & Guarantee Terms',
    discrepancyFound:
      'Existing pages list conflicting periods (2-year workmanship warranty on the homepage, 3-year electrical guarantee and 10-year solar guarantee on service pages).',
    actionRequired:
      'Confirm exact workmanship guarantee periods by installation type (general electrical, rewiring, consumer units, solar PV, battery, EV) and separate clearly from manufacturer warranties and exclusions.',
  },
  {
    area: 'Customer-Facing Business Address',
    discrepancyFound:
      'Homepage footer lists Unit 5 Radcliffe Rd, Northam, Southampton SO14 0PH, whereas third-party profiles list 20 Quayside Road, Southampton SO18 1EG.',
    actionRequired:
      'Confirm one single customer-facing address (or confirm service-area-only listing if customers should not visit unannounced) and update BUSINESS_INFO.verifiedStreetAddress.',
  },
  {
    area: 'Primary Phone Number & Email',
    discrepancyFound:
      'Multiple contact numbers (07399 806174 and 02381 113214) and emails (info@ and chris@) appear across pages and external directories.',
    actionRequired:
      'Confirm the single primary phone number and enquiry email to populate BUSINESS_INFO.verifiedPhone and BUSINESS_INFO.verifiedEmail across the site and structured data.',
  },
  {
    area: 'Accreditations & Insurance',
    discrepancyFound:
      'NAPIT, MCS, TrustMark, RECC, CHAS, and IWA are referenced on the current website.',
    actionRequired:
      'Verify active registration numbers and logo-usage authorisation before displaying third-party accreditation marks publicly.',
  },
  {
    area: 'Authorised Project Photography',
    discrepancyFound:
      'Editorial reference images are clearly labelled as illustrative until authorised CH Electrical project photography is supplied.',
    actionRequired:
      'Supply high-resolution completed project photos from Instagram/Facebook/site archive (solar, battery, consumer units, EV chargers, rewires) with brief confirmed installation notes.',
  },
  {
    area: 'Enquiry Form Delivery Webhook',
    discrepancyFound:
      'The /api/enquiries endpoint validates and logs submissions live, with webhook dispatch optional.',
    actionRequired:
      'Set ENQUIRY_WEBHOOK_URL (or connect SMTP/CRM email dispatch) in production environment variables so quotation requests forward directly to the office inbox.',
  },
];
