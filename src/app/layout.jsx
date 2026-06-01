import "../styles/index.css";
import Providers from "./providers";
import { AuthProvider } from "@/context/AuthContext";
import Script from "next/script"; // ✅ Import this
import VisitorFeedbackWidget from "@/components/VisitorFeedbackWidget";

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata = {
  title: {
    default: "ThinkSync | Flexible Workspace Marketplace",
    template: "%s | ThinkSync",
  },
  description:
    "Discover, compare, and book coworking spaces, meeting rooms, private offices, and virtual offices with ThinkSync.",
  icons: {
    icon: [{ url: "/favicon.png", type: "image/x-icon" }],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <AuthProvider>{children}</AuthProvider>
        </Providers>

        <VisitorFeedbackWidget />

        <Script
          id="razorpay-checkout-js"
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="afterInteractive" 
        />
      </body>
    </html>
  );
}
