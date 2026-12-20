import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getCookieCache, getSessionCookie } from "better-auth/cookies";

const PROTECTED_PREFIXES = [
  "/account",
  "/checkout",
  "/orders",
  "/payments",
  "/dashboard",
  "/addresses",
  "/refunds",
  "/seller",
  "/admin",
];
const CUSTOMER_ONLY_PREFIXES = [
  "/account",
  "/checkout",
  "/orders",
  "/payments",
  "/addresses",
  "/refunds",
  "/cart",
  "/wishlist",
];
const AUTH_ROUTES = [
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/login",
  "/register",
];

interface ProxySession {
  user?: {
    id?: string;
    email?: string;
    role?: string;
  };
}

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function getSafeCallbackUrl(rawUrl: string | null): string | null {
  if (!rawUrl || !rawUrl.startsWith("/") || rawUrl.startsWith("//")) {
    return null;
  }
  return rawUrl;
}

function getDefaultRedirectForRole(role?: string): string {
  if (role === "admin") return "/admin/dashboard";
  if (role === "seller") return "/seller/dashboard";
  return "/";
}

async function resolveSession(request: NextRequest): Promise<ProxySession | null> {
  const sessionCookie = getSessionCookie(request);
  if (!sessionCookie) {
    return null;
  }

  try {
    const cached = await getCookieCache(request, {
      secret: process.env.BETTER_AUTH_SECRET,
      isSecure: request.nextUrl.protocol === "https:",
    });
    if (cached?.user) {
      return cached as ProxySession;
    }
  } catch {
    // Fall back to Better Auth session endpoint if cookie cache verification fails.
  }

  try {
    const response = await fetch(
      new URL("/api/auth/get-session", request.url),
      {
        headers: {
          cookie: request.headers.get("cookie") || "",
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as ProxySession | null;
    return data?.user ? data : null;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isAuthRoute = matchesPrefix(pathname, AUTH_ROUTES);
  const isProtectedRoute = matchesPrefix(pathname, PROTECTED_PREFIXES);
  const isCustomerOnlyRoute = matchesPrefix(pathname, CUSTOMER_ONLY_PREFIXES);

  if (!isAuthRoute && !isProtectedRoute && !isCustomerOnlyRoute) {
    return NextResponse.next();
  }

  const session = await resolveSession(request);
  const role = session?.user?.role;

  if (isAuthRoute) {
    if (session?.user) {
      const callbackUrl = getSafeCallbackUrl(
        request.nextUrl.searchParams.get("callbackUrl")
      );
      const destination = callbackUrl ?? getDefaultRedirectForRole(role);
      return NextResponse.redirect(new URL(destination, request.url));
    }
    return NextResponse.next();
  }

  if (isProtectedRoute && !session?.user) {
    const signInUrl = new URL("/sign-in", request.url);
    signInUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(signInUrl);
  }

  if (session?.user && role === "admin" && isCustomerOnlyRoute) {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }

  if (matchesPrefix(pathname, ["/admin"]) && role !== "admin") {
    return NextResponse.redirect(
      new URL(getDefaultRedirectForRole(role), request.url)
    );
  }

  if (
    matchesPrefix(pathname, ["/seller"]) &&
    role !== "seller" &&
    role !== "admin"
  ) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
