import "../styles/index.css";
import Providers from "./providers";
import CartDrawerWrapper from "./space/components/CartDrawerWrapper"; // ✅ add
import { AuthProvider } from "@/context/AuthContext";


export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata = {
  title: "Next.js with Tailwind CSS",
  description: "A Co-working space project with Next.js and Tailwind CSS",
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
          <CartDrawerWrapper />
        </Providers>
      </body>
    </html>
  );
}