import Header from "@/components/common/Header";
import SortFooter from "@/components/common/SortFooter";
import React from "react";

const companyName = " PARTNERSPLACE VENTURES PRIVATE LIMITED";
const domain = "thinksyncspace.com";

const TermsOfService = () => {
  return (
    <>
      <Header />
      <article style={{ maxWidth: 900, margin: "0 auto", padding: 20, lineHeight: 1.6 }}>
        <h1>Terms of Service</h1>
        <p>Effective date: {new Date().toISOString().slice(0, 10)}</p>

        <p>
          These Terms of Service ("Terms") govern your access to and use of the
          {` ${companyName}`} website and services at {domain} (the "Service"). By
          using the Service you agree to these Terms.
        </p>

        <h2>1. Accounts</h2>
        <p>
          You must register an account to book, manage, or list spaces. Provide
          accurate information and maintain security of your credentials. We may
          require identity verification (KYC) for owners/operators.
        </p>

        <h2>2. User roles</h2>
        <p>
          The Service supports several roles (Platform Admin, Space Owner/Operator,
          Space Manager/Staff, Customer/Member). Each role has different rights and
          responsibilities. Owners/operators must comply with applicable laws and
          local regulations when listing spaces.
        </p>

        <h2>3. Bookings & payments</h2>
        <ul>
          <li>Bookings are subject to availability and the individual space's rules.</li>
          <li>Payments are processed using third-party providers (e.g., Razorpay). We do not store full payment card details.</li>
          <li>Invoices will be issued for paid bookings; GST/taxes will be applied where applicable.</li>
        </ul>

        <h2>4. Refunds & cancellations</h2>
        <p>
          Refunds and cancellation terms depend on the specific booking and the
          space owner’s policy. Our standard/refund policy component provides the
          platform-level default. Owners may set stricter or more lenient policies
          for their listings within platform rules.
        </p>

        <h2>5. Fees & commissions</h2>
        <p>
          We may charge commissions, subscription fees, or listing fees. Fee
          structures are communicated to owners/operators and may be updated with
          notice.
        </p>

        <h2>6. Content & conduct</h2>
        <p>
          You are responsible for content you upload (listings, images, reviews).
          Do not post unlawful, infringing, or abusive content. We may remove
          content and suspend accounts for policy violations.
        </p>

        <h2>7. Intellectual property</h2>
        <p>
          The Service and its content (design, logos, text) are owned or licensed
          by {companyName}. You may not copy or use our trademarks without written consent.
        </p>

        <h2>8. Access control & hardware integrations</h2>
        <p>
          The platform may integrate with access control systems (QR, smart locks,
          RFID, biometrics) to enable entry based on bookings. Owners/operators
          control hardware integrations; you must follow local laws and privacy
          norms when using biometric or access data.
        </p>

        <h2>9. Disclaimers & limitation of liability</h2>
        <p>
          THE SERVICE IS PROVIDED "AS IS". TO THE MAXIMUM EXTENT PERMITTED BY LAW,
          {companyName} DISCLAIMS ALL WARRANTIES. IN NO EVENT WILL {companyName}
          BE LIABLE FOR INDIRECT, INCIDENTAL, SPECIAL OR CONSEQUENTIAL DAMAGES,
          OR FOR LOST PROFITS, REVENUE, OR DATA.
        </p>

        <h2>10. Indemnity</h2>
        <p>You agree to indemnify and hold harmless {companyName} from claims arising from your use of the Service.</p>

        <h2>11. Termination</h2>
        <p>We may suspend or terminate your access for violations of these Terms or unlawful conduct.</p>

        <h2>12. Governing law & disputes</h2>
        <p>These Terms are governed by the laws of the jurisdiction where {companyName} is incorporated. Disputes should be escalated via our support channels first.</p>

        <footer style={{ marginTop: 20 }}>
          <p>Contact: <a href={`mailto:support@${domain}`}>support@{domain}</a></p>

        </footer>
      </article>
      <SortFooter />
    </>

  );
}
export default TermsOfService;