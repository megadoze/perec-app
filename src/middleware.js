import { NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";

const intlMiddleware = createMiddleware({
  locales: ["ru", "en"],
  defaultLocale: "ru",
  localePrefix: "as-needed",
});

export function middleware(req) {
  const { pathname } = req.nextUrl;
  const ua = req.headers.get("user-agent") || "";

  // sitemap не трогаем
  if (pathname === "/sitemap.xml" || pathname === "/sitemap-news.xml") {
    return NextResponse.next();
  }

  // Telegram rewrite для статей
  if (
    ua.includes("TelegramBot") &&
    /^\/(ru|en)?\/?[^/]+\/[^/]+$/.test(pathname)
  ) {
    const ogUrl = req.nextUrl.clone();
    ogUrl.pathname = `/og${pathname}`;
    return NextResponse.rewrite(ogUrl);
  }

  return intlMiddleware(req);
}

export const config = {
  matcher: ["/", "/(ru|en)/:path*", "/((?!api|_next|.*\\..*).*)"],
};
