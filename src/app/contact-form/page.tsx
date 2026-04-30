import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import Breadcrumb from '@/components/common/Breadcrumb';
import ContactFormFields from './components/ContactFormFields';
import ContactInfo from './components/ContactInfo';
import LocationMap from './components/LocationMap';
import FAQSection from './components/FAQSection';
import EmergencyContact from './components/EmergencyContact';
import LiveChatWidget from './components/LiveChatWidget';
import Icon from '@/components/ui/AppIcon';
import ContactHero from './components/ContactHero';

export const metadata: Metadata = {
  title: 'Contact Us - ThinkSync',
  description: 'Get in touch with ThinkSync for inquiries about co-working spaces, partnerships, technical support, or corporate sales. Multiple communication channels available with 24-hour response time.',
};

export default function ContactFormPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Breadcrumb */}
      <div className="border-b border-border bg-card">
        <div className="mx-auto max-w-8xl px-4 md:px-6 lg:px-8">
          <Breadcrumb />
        </div>
      </div>

      <section className="relative isolate overflow-hidden ">
        <ContactHero />
      </section>

      {/* Main Content */}
      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-8xl px-4 md:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Left Column - Contact Form */}
            <div>
              <ContactFormFields />
            </div>

            {/* Right Column - Contact Info */}
            <div className="space-y-8">
              <ContactInfo />
            </div>
          </div>
        </div>
      </section>
      <EmergencyContact />

      {/* Location Map Section */}
      <section className="border-t border-border bg-muted/30 py-12 lg:py-16">
        <div className="mx-auto max-w-8xl px-4 md:px-6 lg:px-8">
          <LocationMap />
        </div>
      </section>

      {/* FAQ Section */}
      <section className="border-t border-border py-12 lg:py-16">
        <div className="mx-auto max-w-4xl px-4 md:px-6 lg:px-8">
          <FAQSection />
        </div>
      </section>

      {/* Response Time Banner */}
      <section className="relative py-12 lg:py-16 overflow-hidden bg-white">
        {/* Background Decorative Element */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-indigo-50/50 via-transparent to-transparent opacity-70" />

        <div className="mx-auto max-w-8xl px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2.5rem] border border-white/40 bg-slate-50/50 p-8 backdrop-blur-xl shadow-sm md:p-10">

            {/* Shimmer Effect */}
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_3s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent" />

            <div className="relative flex flex-col items-center justify-between gap-8 md:flex-row">

              {/* Text Side */}
              <div className="flex flex-col items-center text-center md:items-start md:text-left">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
                  <Icon name="BoltIcon" size={24} variant="solid" />
                </div>
                <h3 className="text-2xl font-black tracking-tight text-slate-900">
                  Quick Response <span className="text-indigo-600">Guaranteed</span>
                </h3>
                <p className="mt-2 max-w-md text-sm font-medium text-slate-500 leading-relaxed">
                  We respect your time. Our team typically responds to all inquiries within
                  <span className="text-slate-900 font-bold"> 24 hours</span> during business days.
                </p>
              </div>

              {/* Stats Side */}
              <div className="flex items-center gap-8 sm:gap-12">
                <div className="relative group">
                  <div className="absolute -inset-4 rounded-full bg-indigo-500/5 blur-xl group-hover:bg-indigo-500/10 transition-colors" />
                  <div className="relative text-center">
                    <p className="text-4xl font-black tracking-tighter text-indigo-600 sm:text-5xl">24h</p>
                    <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-slate-400">Response Time</p>
                  </div>
                </div>

                {/* Vertical Divider (Desktop Only) */}
                <div className="hidden h-12 w-px bg-slate-200 md:block" />

                <div className="relative group">
                  <div className="absolute -inset-4 rounded-full bg-emerald-500/5 blur-xl group-hover:bg-emerald-500/10 transition-colors" />
                  <div className="relative text-center">
                    <p className="text-4xl font-black tracking-tighter text-slate-900 sm:text-5xl">98%</p>
                    <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-slate-400">Satisfaction</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Live Chat Widget */}
      <LiveChatWidget />
    </div>
  );
}