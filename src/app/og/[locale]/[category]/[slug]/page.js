// app/og/[locale]/[category]/[slug]/page.js
import { db, ref, get, child } from "@/lib/firebase";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const getArticleUrl = (locale, category, slug) =>
  locale === "ru"
    ? `https://perec.news/${category}/${slug}`
    : `https://perec.news/${locale}/${category}/${slug}`;

export default async function OGPage({ params }) {
  const { locale, category, slug } = params;
  const id = slug?.split("-").at(-1);
  const canonicalUrl = getArticleUrl(locale, category, slug);

  if (!id) return notFoundHtml(canonicalUrl, locale);

  const snapshot = await get(child(ref(db), `news/${id}`));
  const news = snapshot.val();

  if (!news || !news.translations?.[locale]) {
    return notFoundHtml(canonicalUrl, locale);
  }

  const t = news.translations[locale];
  const title = t.title || "Новость от PEREC.news";
  const description =
    t.subTitle ||
    "Острая, сатирическая и немного странная новость от PEREC.news";

  const image =
    news.images?.[0]?.type === "video"
      ? news.images?.[0]?.poster
      : news.images?.[0]?.url ||
        "https://firebasestorage.googleapis.com/v0/b/perec-news.firebasestorage.app/o/public%2Fpublic_perec.webp?alt=media";

  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <title>{title}</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={image} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:site_name" content="PEREC.news" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta
          property="og:locale"
          content={locale === "ru" ? "ru_RU" : "en_US"}
        />

        {news.images?.[0]?.type === "video" && news.images?.[0]?.url && (
          <>
            <meta property="og:video" content={news.images[0].url} />
            <meta property="og:video:type" content="video/mp4" />
            <meta property="og:video:width" content="720" />
            <meta property="og:video:height" content="1280" />
          </>
        )}

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={image} />
      </head>
      <body>
        <p>{locale === "ru" ? "Перенаправляем..." : "Redirecting..."}</p>
      </body>
    </html>
  );
}

function notFoundHtml(redirectUrl, locale = "ru") {
  const isRu = locale === "ru";

  return (
    <html lang={locale}>
      <head>
        <title>{isRu ? "Новость не найдена" : "News not found"}</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta
          property="og:title"
          content={isRu ? "Новость не найдена" : "News not found"}
        />
        <meta
          property="og:description"
          content={
            isRu
              ? "Запрашиваемая новость недоступна"
              : "The requested article is unavailable"
          }
        />
        <meta
          property="og:image"
          content="https://firebasestorage.googleapis.com/v0/b/perec-news.firebasestorage.app/o/public%2Fpublic_perec.webp?alt=media"
        />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={redirectUrl} />
      </head>
      <body>
        <p>
          {isRu
            ? "Новость не найдена. Перенаправляем..."
            : "News not found. Redirecting..."}
        </p>
      </body>
    </html>
  );
}
