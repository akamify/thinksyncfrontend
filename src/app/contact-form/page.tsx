import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import Breadcrumb from '@/components/common/Breadcrumb';
import ContactFormFields from './components/ContactFormFields';
import ContactInfo from './components/ContactInfo';
import LocationMap from './components/LocationMap';
import FAQSection from './components/FAQSection';
import EmergencyContact from './components/EmergencyContact';
import LiveChatWidget from './components/LiveChatWidget';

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
        <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
          <Breadcrumb />
        </div>
      </div>

      {/* Hero Section */}
      <section className="border-b border-border bg-gradient-to-br from-primary/5 via-background to-accent/5 py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 text-center md:px-6 lg:px-8">
          <h1 className="mb-4 font-heading text-4xl font-semibold text-foreground lg:text-5xl">
            We're Here to Help
          </h1>
          <p className="mx-auto max-w-2xl font-body text-lg text-muted-foreground">
            Have questions about our co-working spaces? Need assistance with bookings? Our team is ready to assist you through multiple channels.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Left Column - Contact Form */}
            <div>
              <ContactFormFields />
            </div>

            {/* Right Column - Contact Info */}
            <div className="space-y-8">
              <ContactInfo />
              <EmergencyContact />
            </div>
          </div>
        </div>
      </section>

      {/* Location Map Section */}
      <section className="border-t border-border bg-muted/30 py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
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
      <section className="border-t border-border bg-gradient-to-r from-primary/10 via-accent/10 to-secondary/10 py-8">
        <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between space-y-4 text-center md:flex-row md:space-y-0 md:text-left">
            <div>
              <h3 className="mb-1 font-heading text-xl font-semibold text-foreground">
                Quick Response Guaranteed
              </h3>
              <p className="font-body text-sm text-muted-foreground">
                We typically respond to all inquiries within 24 hours during business days
              </p>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <p className="font-heading text-3xl font-semibold text-primary">24h</p>
                <p className="font-caption text-xs text-muted-foreground">Response Time</p>
              </div>
              <div className="text-center">
                <p className="font-heading text-3xl font-semibold text-primary">98%</p>
                <p className="font-caption text-xs text-muted-foreground">Satisfaction Rate</p>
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