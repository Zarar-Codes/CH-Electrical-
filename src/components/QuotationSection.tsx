import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Paperclip,
  Send,
  X,
} from 'lucide-react';
import { BUSINESS_INFO, SERVICE_CATEGORIES } from '../config/businessInfo';

interface QuotationSectionProps {
  preselectedService: string;
}

interface AttachmentMeta {
  name: string;
  size: number;
  type: string;
}

interface SubmitSuccess {
  reference: string;
  deliveryMode: string;
  message: string;
}

const SERVICE_OPTIONS = [
  ...SERVICE_CATEGORIES.map((s) => s.formOption),
  'Other / General Electrical Enquiry',
];

export const QuotationSection: React.FC<QuotationSectionProps> = ({
  preselectedService,
}) => {
  const formLoadedAtRef = useRef<number>(Date.now());
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [postcode, setPostcode] = useState('');
  const [serviceCategory, setServiceCategory] = useState(
    preselectedService || SERVICE_OPTIONS[0],
  );
  const [projectType, setProjectType] = useState<'Residential' | 'Commercial'>('Residential');
  const [description, setDescription] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [companyWebsite, setCompanyWebsite] = useState(''); // Honeypot trap
  const [attachments, setAttachments] = useState<AttachmentMeta[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successData, setSuccessData] = useState<SubmitSuccess | null>(null);

  useEffect(() => {
    if (preselectedService && SERVICE_OPTIONS.includes(preselectedService)) {
      setServiceCategory(preselectedService);
    }
  }, [preselectedService]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const validFiles: AttachmentMeta[] = [];
    for (const file of files) {
      if (attachments.length + validFiles.length >= 3) break;
      if (!file.type.startsWith('image/')) continue;
      if (file.size > 5 * 1024 * 1024) continue;
      validFiles.push({ name: file.name, size: file.size, type: file.type });
    }

    if (validFiles.length > 0) {
      setAttachments((prev) => [...prev, ...validFiles].slice(0, 3));
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);
    setFieldErrors({});

    // Client-side validation mirror before network call
    const localErrors: Record<string, string> = {};
    if (fullName.trim().length < 2) localErrors.fullName = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      localErrors.email = 'Please enter a valid email address.';
    }
    if (!/^[+\d\s()-]{8,20}$/.test(phone.trim())) {
      localErrors.phone = 'Please enter a valid UK telephone or mobile number.';
    }
    if (!/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(postcode.trim())) {
      localErrors.postcode = 'Please enter a valid UK postcode (e.g. SO14 0PH).';
    }
    if (description.trim().length < 12) {
      localErrors.description = 'Please include a brief summary of the electrical work needed.';
    }
    if (!privacyAccepted) {
      localErrors.privacyAccepted =
        'Please confirm we may use these details to respond to your quotation request.';
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      setGeneralError('Please review the highlighted fields before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          postcode: postcode.trim().toUpperCase(),
          serviceCategory,
          projectType,
          description: description.trim(),
          privacyAccepted,
          companyWebsite,
          formLoadedAt: formLoadedAtRef.current,
          attachments,
        }),
      });

      const payload = await response.json();

      if (!response.ok || !payload.ok) {
        setGeneralError(payload.error || 'Unable to submit your enquiry right now.');
        if (payload.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        return;
      }

      setSuccessData({
        reference: payload.reference,
        deliveryMode: payload.deliveryMode,
        message: payload.message,
      });
    } catch {
      setGeneralError(
        'We could not reach the enquiry endpoint. Please check your connection and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSuccessData(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setPostcode('');
    setDescription('');
    setAttachments([]);
    setPrivacyAccepted(false);
    setFieldErrors({});
    setGeneralError(null);
    formLoadedAtRef.current = Date.now();
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="py-20 sm:py-24 bg-[#F5F5F5]"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Service Area & Consistent Contact Information */}
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#6E5915] mb-2">
              Service Area &amp; Quotation Enquiries
            </p>
            <h2
              id="contact-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#181818] tracking-tight"
            >
              Let’s Discuss Your Electrical Project.
            </h2>
            <p className="mt-4 text-base text-neutral-700 leading-relaxed">
              Tell us what you need, and we’ll discuss the next steps for your electrical
              installation, upgrade, inspection, or renewable energy project.
            </p>

            {/* Single Source of Truth Location & Service Areas */}
            <div className="mt-8 bg-white border border-neutral-200 p-6 space-y-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#181818]">
                  <MapPin className="w-4 h-4 text-[#8C731E]" aria-hidden="true" />
                  <span>Operating Location</span>
                </div>
                <p className="mt-1.5 text-sm text-neutral-800 font-medium">
                  {BUSINESS_INFO.verifiedStreetAddress || BUSINESS_INFO.provisionalLocation}
                </p>
                {!BUSINESS_INFO.verifiedStreetAddress && (
                  <p className="mt-1 text-xs text-neutral-500 leading-relaxed">
                    On-site electrical contractor serving residential and commercial properties.
                    Visits are arranged by appointment.
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-neutral-100">
                <p className="text-xs font-semibold text-[#181818] mb-2">
                  Confirmed Service Areas
                </p>
                <p className="text-sm text-neutral-700 leading-relaxed">
                  {BUSINESS_INFO.confirmedServiceAreas.join(' · ')}
                </p>
              </div>

              <div className="pt-4 border-t border-neutral-100 space-y-2.5 text-sm">
                <p className="text-xs font-semibold text-[#181818]">Direct Channels</p>

                {BUSINESS_INFO.verifiedPhone ? (
                  <p className="text-neutral-800 font-mono tabular-nums">
                    Tel:{' '}
                    <a
                      href={`tel:${BUSINESS_INFO.verifiedPhone.replace(/\s+/g, '')}`}
                      className="underline hover:text-[#6E5915]"
                    >
                      {BUSINESS_INFO.verifiedPhone}
                    </a>
                  </p>
                ) : (
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    Submit your project details using the quotation form and we will follow up
                    directly using your preferred phone number or email.
                  </p>
                )}

                {BUSINESS_INFO.verifiedEmail && (
                  <p className="text-neutral-800">
                    Email:{' '}
                    <a
                      href={`mailto:${BUSINESS_INFO.verifiedEmail}`}
                      className="underline hover:text-[#6E5915]"
                    >
                      {BUSINESS_INFO.verifiedEmail}
                    </a>
                  </p>
                )}

                <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#181818]">
                  <a
                    href={BUSINESS_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#6E5915] transition-colors"
                  >
                    <span>Instagram ({BUSINESS_INFO.instagramHandle})</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={BUSINESS_INFO.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#6E5915] transition-colors"
                  >
                    <span>Facebook</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Structured Quotation Request Form */}
          <div className="lg:col-span-7 bg-white border border-neutral-200 p-6 sm:p-8 lg:p-10">
            {successData ? (
              <div className="py-6" role="status" aria-live="polite">
                <div className="w-11 h-11 bg-[#FED800] text-[#181818] flex items-center justify-center mb-5">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#181818]">
                  Quotation Request Received
                </h3>
                <p className="mt-2 text-sm text-neutral-600">
                  Reference:{' '}
                  <span className="font-mono tabular-nums font-semibold text-[#181818]">
                    {successData.reference}
                  </span>
                </p>
                <p className="mt-4 text-[15px] text-neutral-700 leading-relaxed">
                  {successData.message}
                </p>

                {successData.deliveryMode === 'endpoint-ready' && (
                  <p className="mt-4 p-4 bg-[#F5F5F5] border border-neutral-200 text-xs text-neutral-600 leading-relaxed">
                    Integration notice: This form submits to the live Express endpoint{' '}
                    <span className="font-mono">/api/enquiries</span>. Configure{' '}
                    <span className="font-mono">ENQUIRY_WEBHOOK_URL</span> in your deployment
                    environment to automatically route enquiries to your company email inbox or CRM.
                  </p>
                )}

                <button
                  type="button"
                  onClick={resetForm}
                  className="mt-6 inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold bg-[#181818] text-white hover:bg-[#2d2d2d] transition-colors cursor-pointer"
                >
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="pb-4 border-b border-neutral-100">
                  <h3 className="font-display text-xl font-bold text-[#181818]">
                    Request a Written Quotation
                  </h3>
                  <p className="mt-1 text-sm text-neutral-600">
                    All fields marked with * are required so we can understand your property and
                    electrical requirements.
                  </p>
                </div>

                {generalError && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 text-red-900 text-sm"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
                    <span>{generalError}</span>
                  </div>
                )}

                {/* Honeypot anti-spam field hidden from humans */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="company-website-field">Company website</label>
                  <input
                    id="company-website-field"
                    name="companyWebsite"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="quote-full-name"
                      className="block text-sm font-medium text-[#181818] mb-1.5"
                    >
                      Full name *
                    </label>
                    <input
                      id="quote-full-name"
                      name="fullName"
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Sarah Jenkins"
                      className={`w-full px-3.5 py-2.5 text-sm text-[#181818] bg-white border focus:outline-none focus:border-[#181818] ${
                        fieldErrors.fullName ? 'border-red-600' : 'border-neutral-300'
                      }`}
                    />
                    {fieldErrors.fullName && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-email"
                      className="block text-sm font-medium text-[#181818] mb-1.5"
                    >
                      Email address *
                    </label>
                    <input
                      id="quote-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.co.uk"
                      className={`w-full px-3.5 py-2.5 text-sm text-[#181818] bg-white border focus:outline-none focus:border-[#181818] ${
                        fieldErrors.email ? 'border-red-600' : 'border-neutral-300'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="quote-phone"
                      className="block text-sm font-medium text-[#181818] mb-1.5"
                    >
                      Phone number *
                    </label>
                    <input
                      id="quote-phone"
                      name="phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 07700 900123"
                      className={`w-full px-3.5 py-2.5 text-sm text-[#181818] bg-white border focus:outline-none focus:border-[#181818] ${
                        fieldErrors.phone ? 'border-red-600' : 'border-neutral-300'
                      }`}
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-postcode"
                      className="block text-sm font-medium text-[#181818] mb-1.5"
                    >
                      Property postcode *
                    </label>
                    <input
                      id="quote-postcode"
                      name="postcode"
                      type="text"
                      required
                      autoComplete="postal-code"
                      value={postcode}
                      onChange={(e) => setPostcode(e.target.value.toUpperCase())}
                      placeholder="e.g. SO15 2AB"
                      className={`w-full px-3.5 py-2.5 text-sm font-mono uppercase text-[#181818] bg-white border focus:outline-none focus:border-[#181818] ${
                        fieldErrors.postcode ? 'border-red-600' : 'border-neutral-300'
                      }`}
                    />
                    {fieldErrors.postcode && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.postcode}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                  <div className="sm:col-span-7">
                    <label
                      htmlFor="quote-service"
                      className="block text-sm font-medium text-[#181818] mb-1.5"
                    >
                      Type of service required *
                    </label>
                    <select
                      id="quote-service"
                      name="serviceCategory"
                      value={serviceCategory}
                      onChange={(e) => setServiceCategory(e.target.value)}
                      className={`w-full px-3.5 py-2.5 text-sm text-[#181818] bg-white border focus:outline-none focus:border-[#181818] ${
                        fieldErrors.serviceCategory ? 'border-red-600' : 'border-neutral-300'
                      }`}
                    >
                      {SERVICE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-5">
                    <span className="block text-sm font-medium text-[#181818] mb-1.5">
                      Project type *
                    </span>
                    <div className="grid grid-cols-2 border border-neutral-300 p-0.5 bg-[#F5F5F5]">
                      {(['Residential', 'Commercial'] as const).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setProjectType(type)}
                          aria-pressed={projectType === type}
                          className={`py-2 text-xs font-semibold transition-colors cursor-pointer ${
                            projectType === type
                              ? 'bg-[#181818] text-white'
                              : 'text-neutral-700 hover:text-[#181818]'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="quote-description"
                    className="block text-sm font-medium text-[#181818] mb-1.5"
                  >
                    Brief project description *
                  </label>
                  <textarea
                    id="quote-description"
                    name="description"
                    rows={4}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tell us about your property, the electrical work you are planning, and any helpful context (such as current fuse board age, roof aspect, or parking layout)."
                    className={`w-full px-3.5 py-2.5 text-sm text-[#181818] bg-white border focus:outline-none focus:border-[#181818] ${
                      fieldErrors.description ? 'border-red-600' : 'border-neutral-300'
                    }`}
                  />
                  {fieldErrors.description && (
                    <p className="mt-1 text-xs text-red-700">{fieldErrors.description}</p>
                  )}
                </div>

                {/* Optional Photo Upload */}
                <div>
                  <span className="block text-sm font-medium text-[#181818] mb-1.5">
                    Optional photos (consumer unit, meter cupboard, or installation area)
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileSelect}
                      className="sr-only"
                      id="quote-photo-upload"
                    />
                    <label
                      htmlFor="quote-photo-upload"
                      className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#181818] bg-[#F5F5F5] border border-neutral-300 hover:border-[#181818] transition-colors cursor-pointer"
                    >
                      <Paperclip className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Attach photos (up to 3, max 5 MB each)</span>
                    </label>
                    <span className="text-xs text-neutral-500">
                      JPG, PNG, or WebP
                    </span>
                  </div>

                  {attachments.length > 0 && (
                    <ul className="mt-2.5 space-y-1.5">
                      {attachments.map((file, idx) => (
                        <li
                          key={`${file.name}-${idx}`}
                          className="flex items-center justify-between gap-2 px-3 py-1.5 bg-[#F5F5F5] border border-neutral-200 text-xs text-neutral-700"
                        >
                          <span className="truncate">
                            {file.name} ({Math.round(file.size / 1024)} KB)
                          </span>
                          <button
                            type="button"
                            onClick={() => removeAttachment(idx)}
                            aria-label={`Remove ${file.name}`}
                            className="text-neutral-500 hover:text-[#181818] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={privacyAccepted}
                      onChange={(e) => setPrivacyAccepted(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-[#181818] shrink-0"
                    />
                    <span className="text-xs text-neutral-600 leading-relaxed">
                      I consent to CH Electrical Contractor using these contact details solely to
                      respond to my electrical quotation enquiry. *
                    </span>
                  </label>
                  {fieldErrors.privacyAccepted && (
                    <p className="mt-1 text-xs text-red-700">{fieldErrors.privacyAccepted}</p>
                  )}
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#FED800] hover:bg-[#E8C500] disabled:opacity-60 text-[#181818] font-display font-bold text-sm px-7 py-3.5 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181818]"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{submitting ? 'Sending Enquiry…' : 'Request My Quote'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
