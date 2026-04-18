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

  if (pathname === "/sitemap.xml" || pathname === "/sitemap-news.xml") {
    return NextResponse.next();
  }

  const isTelegram = /TelegramBot|Telegram/i.test(ua);

  if (isTelegram) {
    const ogUrl = req.nextUrl.clone();

    // EN: /en/category/slug
    if (/^\/en\/[^/]+\/[^/]+$/.test(pathname)) {
      ogUrl.pathname = `/og${pathname}`;
      return NextResponse.rewrite(ogUrl);
    }

    // RU: /category/slug
    if (/^\/[^/]+\/[^/]+$/.test(pathname)) {
      ogUrl.pathname = `/og/ru${pathname}`;
      return NextResponse.rewrite(ogUrl);
    }
  }

  return intlMiddleware(req);
}

export const config = {
  matcher: ["/", "/(ru|en)/:path*", "/((?!api|_next|.*\\..*).*)"],
};
