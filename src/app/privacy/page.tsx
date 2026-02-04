import Header from "@/components/common/Header";
import SortFooter from "@/components/common/SortFooter";
import React, { JSX } from "react";

const companyName = " PARTNERSPLACE VENTURES PRIVATE LIMITED";
const domain = "thinksyncspace.com";

const PrivacyPolicy = () => {
  return (
    <>
    <Header />
    <article style={{ maxWidth: 900, margin: "0 auto", padding: 20, lineHeight: 1.6 }}>
      <h1>Privacy Policy</h1>
      <p>
        Last updated: {new Date().toISOString().slice(0, 10)}
      </p>

      <p>
        {companyName} ("we", "us", "our") operates the website {domain} (the
        "Service"). This Privacy Policy explains how we collect, use, disclose,
        and safeguard your personal information when you use our platform for
        discovering, booking, and managing co-working spaces.
      </p>

      <h2>1. What information we collect</h2>
      <ul>
        <li><strong>Account information:</strong> name, email, phone, password, company name, role.</li>
        <li><strong>Identity & KYC:</strong> government ID numbers and documents for verification (Aadhaar/PAN where applicable) when required for onboarding or payouts.</li>
        <li><strong>Booking & payment data:</strong> booking details, invoices, payment transaction IDs, billing address. We integrate with payment providers (e.g. Razorpay) to process payments.</li>
        <li><strong>Usage data:</strong> pages visited, search queries, booking history, analytics and performance metrics.</li>
        <li><strong>Device & access data:</strong> IP address, device identifiers, location (when you permit location services), and access logs (for QR or IoT entry systems).</li>
      </ul>

      <h2>2. How we use your information</h2>
      <p>We use information to:</p>
      <ul>
        <li>operate and improve the Service (search, booking engine, access control);</li>
        <li>process payments, issue invoices, and manage refunds and payouts;</li>
        <li>perform identity verification / KYC for space owners or partners;</li>
        <li>send transactional messages (booking confirmations, receipts, alerts) and marketing communications where you’ve consented;</li>
        <li>detect and prevent fraud, abuse, and security incidents; and</li>
        <li>comply with legal obligations (tax/GST reporting) and to respond to lawful requests.</li>
      </ul>

      <h2>3. Legal bases for processing (if applicable)</h2>
      <p>Where required, we process personal data based on: contract performance, your consent, legitimate interests (service operations, fraud prevention), and legal obligations.</p>

      <h2>4. Sharing & third parties</h2>
      <p>We may share data with:</p>
      <ul>
        <li>Payment processors (for payment and refunds);</li>
        <li>Space owners and operators (to fulfill bookings and access control);</li>
        <li>Service providers (email, SMS, analytics, CRM, hosting, KYC vendors);</li>
        <li>Authorities where required by law.</li>
      </ul>

      <h2>5. Cookies & tracking</h2>
      <p>We use cookies and similar technologies for authentication, preferences, analytics and advertising. See our <a href="/cookies">Cookie Policy</a> for details.</p>

      <h2>6. Data retention</h2>
      <p>We retain information as long as necessary to provide services, comply with obligations (tax/GST), resolve disputes, and enforce agreements. Specific retention may vary by data type.</p>

      <h2>7. Data security</h2>
      <p>We implement administrative, technical, and physical safeguards to protect your data, including encryption and role-based access. No system is 100% secure—notify us promptly if you suspect a breach.</p>

      <h2>8. Your rights</h2>
      <p>Subject to local law, you may access, correct or delete your data, object to processing, request portability, or withdraw consent. To exercise rights contact: <a href={`mailto:privacy@${domain}`}>privacy@{domain}</a>.</p>

      <h2>9. International transfers</h2>
      <p>We may transfer and store data across jurisdictions (for hosting, analytics, or vendors). We take appropriate safeguards for such transfers.</p>

      <h2>10. Children</h2>
      <p>The Service is not directed to children under 16. We do not knowingly collect their personal information.</p>

      <h2>11. Changes</h2>
      <p>We may update this policy. We’ll post changes here and update the effective date.</p>

      <footer style={{ marginTop: 20 }}>
        <p>Questions? Contact us at <a href={`mailto:support@${domain}`}>support@{domain}</a>.</p>
      
      </footer>
    </article>
    <SortFooter />
    </>
  );
}

export default PrivacyPolicy;