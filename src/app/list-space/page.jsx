import { redirect } from "next/navigation";

export const metadata = {
  title: "List Your Space | ThinkSync Marketplace",
  description:
    "List coworking spaces, private offices, managed offices, resources, and virtual office plans through the ThinkSync admin onboarding flow.",
};

export default function ListSpaceRedirectPage() {
  const adminUrl = process.env.NEXT_PUBLIC_ADMIN_APP_URL || "http://localhost:3000";
  const normalizedAdminUrl = adminUrl.replace(/\/+$/, "").replace(/\/admin$/, "");
  redirect(`${normalizedAdminUrl}/admin-registration`);
}
