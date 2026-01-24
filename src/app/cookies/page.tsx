import Header from "@/components/common/Header";
import SortFooter from "@/components/common/SortFooter";
import React from "react";

const domain = "thinksyncspace.com";

const CookiePolicy = () => {
  return (
    <>
    <Header />
    <article style={{ maxWidth: 800, margin: "0 auto", padding: 20, lineHeight: 1.6 }}>
      <h1>Cookie Policy</h1>
      <p>Last updated: {new Date().toISOString().slice(0,10)}</p>

      <p>
        We use cookies and similar technologies on {domain} to operate the Service,
        enhance user experience, analyze site traffic, and support advertising.
      </p>

      <h2>What are cookies?</h2>
      <p>Cookies are small text files stored in your browser that help the site remember information.</p>

      <h2>Types of cookies we use</h2>
      <ul>
        <li><strong>Essential cookies:</strong> Required for account sessions, authentication, and booking flows.</li>
        <li><strong>Preference cookies:</strong> Store language, display preferences, and saved settings.</li>
        <li><strong>Analytics cookies:</strong> Collect aggregated, anonymous usage data to improve the Service (Google Analytics, Microsoft Clarity).</li>
        <li><strong>Advertising cookies:</strong> Used for marketing and to personalize ads (e.g., Meta Pixel).</li>
      </ul>

      <h2>Third-party cookies</h2>
      <p>We use third-party services that may set cookies (analytics, ad platforms, payment providers). Their use is governed by their own policies.</p>

      <h2>Manage cookies</h2>
      <p>You can control or delete cookies through your browser settings. You may also opt out of analytics or ad tracking through the cookie consent banner or third-party opt-out links.</p>

      <h2>Changes</h2>
      <p>We may update this policy. Check this page for changes.</p>

      <footer style={{ marginTop: 20 }}>
        <p>Questions? <a href={`mailto:support@${domain}`}>support@{domain}</a></p>
      </footer>
    </article>
    <SortFooter />
    </>
  );
}

export default CookiePolicy;