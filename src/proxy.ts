import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const token = await getToken({ req: request }) as any;
  const { pathname } = request.nextUrl;

  // 1. Handle Public/Auth Pages
  const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/register");

  if (isAuthPage) {
    if (token) {
      if (token.is2FAEnabled && !token.is2FAVerified) {
        return NextResponse.redirect(new URL("/auth/2fa", request.url));
      }
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  // 2. Handle All Protected Pages
  const isProtectedRoute =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/vendor") ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/consumer") ||
    pathname.startsWith("/receptionist") ||
    pathname.startsWith("/moderator") ||
    pathname.startsWith("/engineer") ||
    pathname.startsWith("/consultant");

  if (isProtectedRoute && !token) {
    let from = pathname;
    if (request.nextUrl.search) {
      from += request.nextUrl.search;
    }
    return NextResponse.redirect(
      new URL(`/login?callbackUrl=${encodeURIComponent(from)}`, request.url)
    );
  }

  // 3. Handle 2FA Requirement
  if (token && token.is2FAEnabled && !token.is2FAVerified && pathname !== "/auth/2fa") {
    return NextResponse.redirect(new URL("/auth/2fa", request.url));
  }

  // 4. Role-based Access Control
  if (pathname.startsWith("/admin") && token?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (pathname.startsWith("/engineer") && !["ADMIN", "ENGINEER"].includes(token?.role)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (pathname.startsWith("/moderator")) {
    if (!["ADMIN", "MODERATOR"].includes(token?.role)) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    // Explicitly block moderators from user management if they try to access the path
    if (pathname.startsWith("/moderator/users") && token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/moderator", request.url));
    }
  }


  if (pathname.startsWith("/receptionist") && !["ADMIN", "RECEPTIONIST"].includes(token?.role)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (pathname.startsWith("/vendor") && !["ADMIN", "VENDOR"].includes(token?.role)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (pathname.startsWith("/consultant") && !["ADMIN", "CONSULTANT"].includes(token?.role)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // 5. Security Headers (existing logic)
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV !== "production";
  const cspHeader = `
    default-src 'self';
    connect-src 'self' https://us.posthog.com https://us.i.posthog.com https://us-assets.i.posthog.com https://*.jivosite.com wss://*.jivosite.com;
    script-src 'self' 'unsafe-inline' res.cloudinary.com https://us.posthog.com https://us-assets.i.posthog.com https://code.jivosite.com https://*.jivosite.com ${isDev ? "'unsafe-eval'" : ""};
    style-src 'self' 'unsafe-inline' https://*.jivosite.com;
    img-src 'self' blob: data: res.cloudinary.com images.unsplash.com www.transparenttextures.com https://us.posthog.com https://us-assets.i.posthog.com https://*.jivosite.com;
    font-src 'self' https://*.jivosite.com;
    media-src 'self' https://*.jivosite.com https://code.jivosite.com;
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-src 'self' https://*.jivosite.com;
    frame-ancestors 'none';
    upgrade-insecure-requests;

  `.replace(/\s{2,}/g, " ").trim();

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("x-pathname", pathname);
  requestHeaders.set("Content-Security-Policy", cspHeader);


  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set("Content-Security-Policy", cspHeader);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), interest-cohort=()"
  );

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
