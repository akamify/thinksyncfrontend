import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export const metadata = {
  title: "Browse Coworking Spaces | ThinkSync",
  description:
    "Browse coworking spaces, private offices, managed offices, short-term workspaces, and virtual offices on ThinkSync.",
};

export default async function SpacesRedirectPage({ searchParams }) {
  const cookieStore = await cookies();
  const params = await searchParams;
  const selectedCity = cookieStore.get("selectedCity")?.value || "";
  const city = selectedCity || "bangalore";
  const query = params?.q ? `?q=${encodeURIComponent(params.q)}` : "";
  redirect(`/${city}/dedicated/coworking-space-in-${city}${query}`);
}
