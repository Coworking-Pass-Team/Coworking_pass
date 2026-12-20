'use client';
import { useI18n } from '@/i18n';
import React, { useEffect, useState } from 'react';
import {
  MessageCircle,
  Mail,
  Phone,
  Send,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  HelpCircle,
  Upload,
  Image as ImageIcon,
  X,
  Paperclip
} from 'lucide-react';

import { useApp } from '@/app/store';

type InquiryType = 'general' | 'complaint' | 'refund';

export default function Contact() {
  const { t, translateMessage } = useI18n();
  const { addSupportTicket, currentUser, navigate } = useApp();
  const [submitted, setSubmitted] = useState(false);
  const [inquiryType, setInquiryType] = useState<InquiryType>('general');
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  // Signed-in customers do not retype their own details (the user can load after the first render)
  useEffect(() => {
    if (!currentUser) return;
    setName((prev) => prev || currentUser.name || '');
    setEmail((prev) => prev || currentUser.email || '');
  }, [currentUser]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setFieldErrors(prev => ({ ...prev, image: 'File size must be less than 5MB' }));
        return;
      }
      setFileName(file.name);
      setFieldErrors(prev => {
        const copy = { ...prev };
        delete copy.image;
        return copy;
      });
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setAttachedImage(null);
    setFileName('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Full name is required';
    if (!email.trim()) errs.email = 'Email address is required';
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Enter a valid email address';
    if (!subject.trim()) errs.subject = 'Subject is required';
    if (!message.trim()) errs.message = 'Message details are required';

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});

    addSupportTicket({
      userName: name.trim(),
      userEmail: email.trim(),
      userId: currentUser?.id,
      category: inquiryType,
      subject: subject.trim(),
      message: message.trim(),
      attachedImage: attachedImage || undefined,
      attachedFileName: fileName || undefined,
      status: 'open',
    });

    setSubmitted(true);
  };

  const inquiryLabels: Record<InquiryType, { label: string; badgeColor: string }> = {
    general: { label: t('contact.generalInquiry'), badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
    complaint: { label: 'Complaint', badgeColor: 'bg-rose-100 text-rose-900 border-rose-300' },
    refund: { label: t('contact.refundRequest'), badgeColor: 'bg-amber-100 text-amber-900 border-amber-300' }
  };

  return (
    <div className="portal-page max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Header Section */}
      <section className="ui-hero-gradient relative overflow-hidden rounded-[1.75rem] p-6 sm:p-10 mb-6 sm:mb-8 shadow-float text-white">
        <span aria-hidden="true" className="pointer-events-none absolute -top-24 -end-24 h-64 w-64 rounded-full border border-white/10" />
        <span aria-hidden="true" className="pointer-events-none absolute -top-12 -end-12 h-40 w-40 rounded-full border border-white/10" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-28 -start-20 h-56 w-56 rounded-full bg-white/[0.04]" />
        <div className="relative max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-white/90">
            <HelpCircle size={13} className="text-brand-gold" aria-hidden="true" />
            {t('contact.customerSupport')}
          </span>
          <h1 className="text-[1.75rem] sm:text-4xl leading-tight font-semibold text-white">
            {t('contact.contactSupportDesk')}
          </h1>
          <p className="text-white/75 text-sm sm:text-base leading-relaxed">
            {t('contact.submitComplaintsRequestBookingRefunds')}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* Contact Info Cards (Aligned with Form Height) */}
        <div className="flex flex-col gap-4 h-full justify-between">
          {/* Card 1: Customer Support */}
          <div
            className="flex-1 rounded-[1.25rem] border border-soot/[0.08] bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(19,43,71,0.04)] flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-accent-soft text-eucalyptus-dark flex items-center justify-center shrink-0">
              <HelpCircle size={22} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-soot mb-1 leading-snug">
                {t('contact.customerSupport')}
              </h2>
              <p className="text-xs sm:text-sm text-moss leading-relaxed">
                {t('contact.assistanceWithWorkspaceBookingsComplaints')}
              </p>
            </div>
          </div>

          {/* Card 2: Email Support */}
          <a
            href="mailto:info@muttakasa.com"
            className="flex-1 rounded-[1.25rem] border border-soot/[0.08] bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(19,43,71,0.04)] flex items-center gap-4 transition-all duration-200 group active:scale-[0.98] cursor-pointer hover:shadow-ambient hover:border-eucalyptus/40"
          >
            <div className="w-12 h-12 rounded-2xl bg-brand-gold-soft text-brand-gold-dark flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Mail size={22} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-soot mb-0.5 leading-snug">
                {t('contact.emailSupport')}
              </h2>
              <p className="text-sm font-semibold text-soot">info@muttakasa.com</p>
              <p className="text-xs text-moss mt-0.5">{t('contact.responseWithin24Hours')}</p>
            </div>
          </a>

          {/* Card 3: Phone Support */}
          <a
            href="tel:+966500000000"
            className="flex-1 rounded-[1.25rem] border border-soot/[0.08] bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(19,43,71,0.04)] flex items-center gap-4 transition-all duration-200 group active:scale-[0.98] cursor-pointer hover:shadow-ambient hover:border-eucalyptus/40"
          >
            <div className="w-12 h-12 rounded-2xl bg-soot text-plaster flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Phone size={22} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-soot mb-0.5 leading-snug">
                {t('contact.phoneSupport')}
              </h2>
              <p className="text-sm font-semibold text-soot dir-ltr" dir="ltr">+966 50 000 0000</p>
              <p className="text-xs text-moss mt-0.5">{t('contact.sunThu900Am')}</p>
            </div>
          </a>
        </div>

        {/* Contact Form */}
        <div
          className="lg:col-span-2 rounded-[1.5rem] border border-soot/[0.08] bg-white p-6 sm:p-8 shadow-ambient flex flex-col justify-between"
        >
          {submitted ? (
            <div className="text-center py-12 space-y-4 my-auto">
              <div
                className="w-16 h-16 rounded-full bg-accent text-white ring-8 ring-accent-soft shadow-glow mx-auto flex items-center justify-center"
              >
                <CheckCircle2 size={32} aria-hidden="true" />
              </div>
              <h2 className="text-2xl text-soot font-semibold">{t('contact.ticketSubmitted')}</h2>
              <p className="text-moss text-sm max-w-md mx-auto leading-relaxed">
                {t('contact.thanks')} <strong className="text-soot">{name}</strong>. {t('contact.ticketRegarding')} <span className={`px-2 py-0.5 rounded-md border text-xs font-semibold ${inquiryLabels[inquiryType].badgeColor}`}>{translateMessage(inquiryLabels[inquiryType].label)}</span> {t('contact.logged')} <strong className="text-soot">{email}</strong> {t('contact.shortly')}
              </p>
              {attachedImage && (
                <div className="p-3 bg-plaster-dark/30 rounded-2xl border border-soot/10 max-w-xs mx-auto text-start flex items-center gap-3">
                  <img src={attachedImage} alt={t('contact.attachment')} className="w-12 h-12 object-cover rounded-xl border border-soot/10" />
                  <div className="text-xs truncate">
                    <span className="font-semibold text-soot block truncate">{fileName}</span>
                    <span className="text-moss text-[11px]">{t('contact.attachedScreenshot')}</span>
                  </div>
                </div>
              )}
              {currentUser && currentUser.role !== 'admin' && (
                <button type="button" onClick={() => navigate('my-tickets')} className="btn-primary px-5 py-2.5 text-xs me-2">
                  {t('tickets.viewMine')}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setAttachedImage(null);
                  setFileName('');
                  setMessage('');
                  setSubject('');
                }}
                className="mt-4 px-6 py-2.5 rounded-xl border border-soot/20 text-soot text-sm font-semibold hover:bg-soot hover:text-white transition-colors cursor-pointer"
              >
                {t('contact.submitAnotherRequest')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <h2 className="font-semibold text-xl text-soot">{t('contact.submitASupportRequest')}</h2>

              {/* Inquiry Type Category Selection */}
              <div>
                <label className="block text-xs font-semibold text-soot mb-2">
                  {t('contact.inquiryTopic')} <span className="text-rose-600">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setInquiryType('general')}
                    className={`p-3.5 rounded-2xl border text-start transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                      inquiryType === 'general'
                        ? 'border-accent bg-accent-soft text-soot ring-1 ring-accent'
                        : 'border-soot/[0.1] bg-plaster text-soot hover:border-eucalyptus/40'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <HelpCircle size={16} className={inquiryType === 'general' ? 'text-emerald-700' : 'text-moss'} />
                      <span className="font-semibold text-xs sm:text-sm">{t('contact.generalInquiry')}</span>
                    </div>
                    <span className="text-[11px] text-moss leading-tight hidden sm:block">
                      {translateMessage('Questions & workspace info')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setInquiryType('complaint')}
                    className={`p-3.5 rounded-2xl border text-start transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                      inquiryType === 'complaint'
                        ? 'border-rose-600 bg-rose-50/70 text-rose-950 shadow-2xs ring-1 ring-rose-600'
                        : 'border-soot/[0.1] bg-plaster text-soot hover:border-eucalyptus/40'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <AlertCircle size={16} className={inquiryType === 'complaint' ? 'text-rose-700' : 'text-moss'} />
                      <span className="font-semibold text-xs sm:text-sm">{t('contact.fileAComplaint')}</span>
                    </div>
                    <span className="text-[11px] text-moss leading-tight hidden sm:block">
                      {t('contact.reportSpaceOrServiceIssue')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setInquiryType('refund')}
                    className={`p-3.5 rounded-2xl border text-start transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                      inquiryType === 'refund'
                        ? 'border-amber-600 bg-amber-50/70 text-amber-950 shadow-2xs ring-1 ring-amber-600'
                        : 'border-soot/[0.1] bg-plaster text-soot hover:border-eucalyptus/40'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <RotateCcw size={16} className={inquiryType === 'refund' ? 'text-amber-700' : 'text-moss'} />
                      <span className="font-semibold text-xs sm:text-sm">{t('contact.refundRequest')}</span>
                    </div>
                    <span className="text-[11px] text-moss leading-tight hidden sm:block">
                      {t('contact.requestPassCancellationRefund')}
                    </span>
                  </button>
                </div>
              </div>

              {/* Name & Email Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-soot mb-1.5">
                    {t('contact.fullName')} <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => {
                      setName(e.target.value);
                      if (fieldErrors.name) setFieldErrors(errs => ({ ...errs, name: '' }));
                    }}
                    placeholder={t('contact.mohammedAlFaisal')}
                    className={`w-full px-4 py-3 rounded-xl border text-soot text-sm placeholder:text-moss/60 focus:outline-none transition-all shadow-xs ${
                      fieldErrors.name ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20' : 'border-soot/15 focus:ring-2 focus:ring-eucalyptus/40 bg-plaster-dark/30'
                    }`}
                  />
                  {fieldErrors.name && <p className="text-xs text-rose-600 font-medium mt-1">* {translateMessage(fieldErrors.name)}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-soot mb-1.5">
                    {t('contact.emailAddress')} <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors(errs => ({ ...errs, email: '' }));
                    }}
                    placeholder={t('contact.nameCompanyCom')}
                    className={`w-full px-4 py-3 rounded-xl border text-soot text-sm placeholder:text-moss/60 focus:outline-none transition-all shadow-xs ${
                      fieldErrors.email ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20' : 'border-soot/15 focus:ring-2 focus:ring-eucalyptus/40 bg-plaster-dark/30'
                    }`}
                  />
                  {fieldErrors.email && <p className="text-xs text-rose-600 font-medium mt-1">* {translateMessage(fieldErrors.email)}</p>}
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-semibold text-soot mb-1.5">
                  {t('contact.subject')} <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={e => {
                    setSubject(e.target.value);
                    if (fieldErrors.subject) setFieldErrors(errs => ({ ...errs, subject: '' }));
                  }}
                  placeholder={
                    inquiryType === 'complaint'
                      ? translateMessage(translateMessage('e.g., Issue with workspace amenities at Hub Riyadh'))
                      : inquiryType === 'refund'
                      ? translateMessage('e.g., Cancellation refund request for booking #BK-102')
                      : translateMessage('e.g., Question about custom team workspace passes')
                  }
                  className={`w-full px-4 py-3 rounded-xl border text-soot text-sm placeholder:text-moss/60 focus:outline-none transition-all shadow-xs ${
                    fieldErrors.subject ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20' : 'border-soot/15 focus:ring-2 focus:ring-eucalyptus/40 bg-plaster-dark/30'
                  }`}
                />
                {fieldErrors.subject && <p className="text-xs text-rose-600 font-medium mt-1">* {translateMessage(fieldErrors.subject)}</p>}
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-semibold text-soot mb-1.5">
                  {t('contact.messageDetails')} <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={e => {
                    setMessage(e.target.value);
                    if (fieldErrors.message) setFieldErrors(errs => ({ ...errs, message: '' }));
                  }}
                  placeholder={
                    inquiryType === 'complaint'
                      ? translateMessage(translateMessage('Please describe the problem in detail...'))
                      : inquiryType === 'refund'
                      ? translateMessage('Please mention your booking ID and reason for refund request...')
                      : translateMessage('Provide details about your inquiry...')
                  }
                  className={`w-full px-4 py-3 rounded-xl border text-soot text-sm placeholder:text-moss/60 focus:outline-none transition-all shadow-xs resize-y ${
                    fieldErrors.message ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20' : 'border-soot/15 focus:ring-2 focus:ring-eucalyptus/40 bg-plaster-dark/30'
                  }`}
                />
                {fieldErrors.message && <p className="text-xs text-rose-600 font-medium mt-1">* {translateMessage(fieldErrors.message)}</p>}
              </div>

              {/* Image Upload Widget */}
              <div>
                <label className="block text-xs font-semibold text-soot mb-1.5 flex items-center justify-between">
                  <span>{t('contact.attachScreenshotOrDocumentOptional')}</span>
                  <span className="text-moss font-normal text-[11px] lowercase">{t('contact.max5mbPngJpg')}</span>
                </label>

                {attachedImage ? (
                  <div className="p-3 bg-plaster-dark/30 rounded-2xl border border-soot/15 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={attachedImage}
                        alt={t('contact.uploadedPreview')}
                        className="w-14 h-14 object-cover rounded-xl border border-soot/10 shrink-0 shadow-2xs"
                      />
                      <div className="min-w-0">
                        <span className="font-semibold text-xs text-soot block truncate">{fileName}</span>
                        <span className="text-[11px] text-emerald-800 font-medium flex items-center gap-1 mt-0.5">
                          <CheckCircle2 size={12} /> {translateMessage('Image attached')}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={removeImage}
                      className="p-2 rounded-xl text-rose-600 hover:bg-rose-100/60 transition-colors cursor-pointer shrink-0"
                      title={t('contact.removeImage')}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <label className="border-2 border-dashed border-soot/20 hover:border-soot/40 rounded-2xl p-4 bg-plaster-dark/20 hover:bg-plaster-dark/40 transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer text-center group">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="sr-only"
                    />
                    <div className="w-10 h-10 rounded-xl bg-white text-soot flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
                      <Upload size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-soot">
                        {t('contact.clickToUploadAnImage')} <span className="text-moss font-normal">{t('contact.orDrag')}</span>
                      </p>
                      <p className="text-[11px] text-moss mt-0.5">{t('contact.supportsProofPhotosReceiptScreenshots')}</p>
                    </div>
                  </label>
                )}
                {fieldErrors.image && <p className="text-xs text-rose-600 font-medium mt-1">* {translateMessage(fieldErrors.image)}</p>}
              </div>

              {/* Form Submit Action */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-moss hover:bg-soot text-white font-semibold text-sm active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <span className="text-white">{t('contact.submitSupportTicket')}</span>
                  <Send size={15} className="text-white" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

