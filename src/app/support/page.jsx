import Header from "@/components/common/Header";
import Footer from "@/app/components/Footer";

export const metadata = {
  title: "Support Tickets | ThinkSync Marketplace",
  description:
    "Raise support tickets for workspace bookings, payments, KYC, consultant enquiries, and company admin access.",
};

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="mx-auto max-w-5xl px-4 pb-20 pt-10">
        <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-indigo-700">
            Ticket support
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
            Support for bookings, spaces, payments, and accounts
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
            The recommended production flow is ticket-based support connected to the SaaS CRM, booking ID, payment ID, and user account.
          </p>
        </section>

        <section className="mt-6 grid gap-5 md:grid-cols-2">
          {[
            "Booking or visit issue",
            "Payment or invoice issue",
            "KYC or account verification",
            "Company admin access",
            "Consultant or tender enquiry",
            "List-space onboarding",
          ].map((item) => (
            <div key={item} className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-black text-slate-950">{item}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Capture user, booking, payment, city, listing, priority, screenshots, and current status before assigning the ticket.
              </p>
            </div>
          ))}
        </section>
      </main>
      <Footer />
    </div>
  );
}
