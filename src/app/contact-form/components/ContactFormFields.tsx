'use client';

import { useState } from 'react';
import Icon from '@/components/ui/AppIcon';

interface FormData {
  name: string;
  email: string;
  phone: string;
  inquiryType: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  inquiryType?: string;
  message?: string;
}

const ContactFormFields = () => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    inquiryType: '',
    message: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const inquiryTypes = [
    { value: '', label: 'Select inquiry type' },
    { value: 'general', label: 'General Inquiry' },
    { value: 'listing', label: 'Space Listing Request' },
    { value: 'partnership', label: 'Partnership Opportunity' },
    { value: 'support', label: 'Technical Support' },
    { value: 'corporate', label: 'Corporate Sales' }
  ];

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email)) newErrors.email = 'Valid email required';
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!formData.phone.trim() || !phoneRegex.test(formData.phone.replace(/\s/g, ''))) newErrors.phone = '10-digit mobile number required';
    if (!formData.inquiryType) newErrors.inquiryType = 'Please select a type';
    if (formData.message.trim().length < 10) newErrors.message = 'Message must be at least 10 characters';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsSubmitting(false);
    setSubmitSuccess(true);
    setFormData({ name: '', email: '', phone: '', inquiryType: '', message: '' });
    setTimeout(() => setSubmitSuccess(false), 5000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) setErrors(prev => ({ ...prev, [name]: undefined }));
  };

  return (
    <div className="relative overflow-hidden rounded-[2.5rem] border border-white/40 bg-gray-100 p-8 shadow-sm backdrop-blur-xl md:p-12">
      
      {/* --- Header --- */}
      <div className="mb-10 text-center lg:text-left">
        <h2 className="text-3xl font-black tracking-tight text-slate-900 md:text-4xl">
          Send Us a <span className="text-indigo-600">Message</span>
        </h2>
        <p className="mt-3 text-base text-slate-500">
          Our team usually responds within <span className="font-bold text-slate-900 underline decoration-indigo-200 underline-offset-4">24 hours</span>.
        </p>
      </div>

      {/* --- Success Alert --- */}
      {submitSuccess && (
        <div className="mb-8 flex items-center gap-4 rounded-2xl bg-emerald-50 p-5 ring-1 ring-emerald-200 animate-in fade-in slide-in-from-top-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-200">
            <Icon name="CheckIcon" size={20} variant="solid" />
          </div>
          <div>
            <p className="font-bold text-emerald-900">Message Delivered!</p>
            <p className="text-sm text-emerald-700">Check your inbox for a confirmation shortly.</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 md:grid-cols-2">
        
        {/* Name */}
        <div className="md:col-span-1">
          <label className="mb-2 block text-xs font-black uppercase tracking-widest text-slate-400">Full Name</label>
          <div className="group relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400 transition-colors group-focus-within:text-indigo-600">
              <Icon name="UserIcon" size={18} />
            </div>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
              className={`w-full rounded-xl border bg-white/50 py-3.5 pl-12 pr-4 text-sm font-bold text-slate-900 outline-none transition-all focus:ring-4 ${
                errors.name ? 'border-red-200 ring-red-50' : 'border-slate-100 ring-indigo-50 group-hover:border-slate-200'
              }`}
            />
          </div>
          {errors.name && <p className="mt-1.5 text-[10px] font-bold uppercase text-red-500">{errors.name}</p>}
        </div>

        {/* Email */}
        <div className="md:col-span-1">
          <label className="mb-2 block text-xs font-black uppercase tracking-widest text-slate-400">Email Address</label>
          <div className="group relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400 transition-colors group-focus-within:text-indigo-600">
              <Icon name="EnvelopeIcon" size={18} />
            </div>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="name@company.com"
              className={`w-full rounded-xl border bg-white/50 py-3.5 pl-12 pr-4 text-sm font-bold text-slate-900 outline-none transition-all focus:ring-4 ${
                errors.email ? 'border-red-200 ring-red-50' : 'border-slate-100 ring-indigo-50 group-hover:border-slate-200'
              }`}
            />
          </div>
          {errors.email && <p className="mt-1.5 text-[10px] font-bold uppercase text-red-500">{errors.email}</p>}
        </div>

        {/* Phone */}
        <div className="md:col-span-1">
          <label className="mb-2 block text-xs font-black uppercase tracking-widest text-slate-400">Phone</label>
          <div className="group relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400 transition-colors group-focus-within:text-indigo-600">
              <Icon name="PhoneIcon" size={18} />
            </div>
            <input
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="91 00000 00000"
              className={`w-full rounded-xl border bg-white/50 py-3.5 pl-12 pr-4 text-sm font-bold text-slate-900 outline-none transition-all focus:ring-4 ${
                errors.phone ? 'border-red-200 ring-red-50' : 'border-slate-100 ring-indigo-50 group-hover:border-slate-200'
              }`}
            />
          </div>
        </div>

        {/* Inquiry Type */}
        <div className="md:col-span-1">
          <label className="mb-2 block text-xs font-black uppercase tracking-widest text-slate-400">Inquiry Type</label>
          <div className="group relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400 transition-colors group-focus-within:text-indigo-600">
              <Icon name="QueueListIcon" size={18} />
            </div>
            <select
              name="inquiryType"
              value={formData.inquiryType}
              onChange={handleChange}
              className={`w-full appearance-none rounded-xl border bg-white/50 py-3.5 pl-12 pr-10 text-sm font-bold text-slate-900 outline-none transition-all focus:ring-4 ${
                errors.inquiryType ? 'border-red-200 ring-red-50' : 'border-slate-100 ring-indigo-50 group-hover:border-slate-200'
              }`}
            >
              {inquiryTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-400">
              <Icon name="ChevronDownIcon" size={16} />
            </div>
          </div>
        </div>

        {/* Message */}
        <div className="md:col-span-2">
          <label className="mb-2 block text-xs font-black uppercase tracking-widest text-slate-400">Message</label>
          <textarea
            name="message"
            rows={5}
            value={formData.message}
            onChange={handleChange}
            placeholder="Tell us about your requirements..."
            className={`w-full resize-none rounded-2xl border bg-white/50 p-4 text-sm font-bold text-slate-900 outline-none transition-all focus:ring-4 ${
              errors.message ? 'border-red-200 ring-red-50' : 'border-slate-100 ring-indigo-50 group-hover:border-slate-200'
            }`}
          />
          <div className="mt-2 flex items-center justify-between">
            {errors.message && <p className="text-[10px] font-bold uppercase text-red-500">{errors.message}</p>}
            <p className="ml-auto text-[10px] font-black tracking-widest text-slate-300 uppercase">
              {formData.message.length} / 500
            </p>
          </div>
        </div>

        {/* Submit */}
        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-slate-900 py-4 font-black uppercase tracking-widest text-white transition-all hover:bg-indigo-600 disabled:opacity-50"
          >
            {isSubmitting ? (
              <Icon name="ArrowPathIcon" size={20} className="animate-spin" />
            ) : (
              <>
                <span>Launch Message</span>
                <Icon name="PaperAirplaneIcon" size={18} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </>
            )}
            {/* Gloss Reflection Effect */}
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ContactFormFields;