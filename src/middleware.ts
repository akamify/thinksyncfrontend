import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname !== "/") {
    return NextResponse.next();
  }

  const selectedCity = request.cookies.get("selectedCity")?.value;

  if (selectedCity) {
    return NextResponse.redirect(new URL(`/${selectedCity}`, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/"],
};