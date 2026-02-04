import Header from "@/components/common/Header";
import SortFooter from "@/components/common/SortFooter";
import React from "react";

const companyName = "PARTNERSPLACE VENTURES PRIVATE LIMITED";
const domain = "thinksyncspace.com";


const RefundPolicy = ()=> {
  return (
    <>
    <Header />
    <article style={{ maxWidth: 900, margin: "0 auto", padding: 20, lineHeight: 1.6 }}>
      <h1>Refund & Cancellation Policy</h1>
      <p>Effective date: {new Date().toISOString().slice(0,10)}</p>

      <h2>Scope</h2>
      <p>
        This policy describes refunds and cancellations for bookings made via
        {` ${companyName}`} at {domain}. Individual space owners may publish
        their own policies for their listings; where an owner policy exists it
        will be shown on the listing at checkout and will govern that booking.
      </p>

      <h2>Platform default rules (applies when owner policy not specified)</h2>
      <ul>
        <li><strong>Hourly bookings:</strong> Full refund if canceled at least 24 hours before start time. 50% refund if canceled between 24 and 6 hours prior. No refund if canceled within 6 hours of start time.</li>
        <li><strong>Day passes / One-day bookings:</strong> Full refund if canceled at least 48 hours before the date. 50% refund if canceled between 48 and 24 hours. No refund within 24 hours.</li>
        <li><strong>Weekly / Monthly memberships:</strong> Pro-rata refunds (less any applicable administrative fees) for unused days if you cancel with at least 7 days' notice. Memberships billed on subscription plans may be governed by the subscription terms.</li>
        <li><strong>Event or custom bookings:</strong> Refunds are per owner policy and subject to negotiation with the owner.</li>
      </ul>

      <h2>Processing refunds</h2>
      <p>
        Refunds are processed via the original payment method where possible,
        through our payment partner (e.g., Razorpay). Processing times depend on
        banks and payment processors. Platform fees or commissions that have
        already been paid to partners/owners may affect refund amounts.
      </p>

      <h2>No-shows & cancellations by owners</h2>
      <p>
        If a user is prevented from using a booked space due to owner cancellation
        or closure, we will work to provide an alternative space or a full refund.
      </p>

      <h2>Chargebacks & disputes</h2>
      <p>
        If you initiate a chargeback with your payment provider, we may seek to
        recover funds and will cooperate in dispute resolution. Repeated
        fraudulent chargebacks may result in account suspension.
      </p>

      <h2>How to request a refund</h2>
      <ol>
        <li>Open your booking in "My Bookings".</li>
        <li>Click Cancel (if allowed) and follow the prompts.</li>
        <li>If you need assistance, contact <a href={`mailto:support@${domain}`}>support@{domain}</a> with your booking ID and reason.</li>
      </ol>

      <h2>Changes</h2>
      <p>We may update this policy. The booking page will show the applicable policy for each booking.</p>

      <footer style={{ marginTop: 20 }}>
        <p>Questions? Contact <a href={`mailto:support@${domain}`}>support@{domain}</a>.</p>
     
      </footer>
    </article>
    <SortFooter />
    </>
  );
}

export default RefundPolicy;