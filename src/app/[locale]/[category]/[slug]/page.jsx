// app/[locale]/[category]/[slug]/page.js
import { db, ref, get, child } from "@/lib/firebase";
import { notFound } from "next/navigation";
import NewsContent from "@/components/newsClient";
import FadeWrapper from "@/components/fadeWrapper";
import { getMessages } from "@/lib/getMessages";
import MediaLayout from "@/components/mediaLayout";

const SITE_URL = "https://perec.news";

const getArticleUrl = (locale, category, slug) => {
  return locale === "ru"
    ? `${SITE_URL}/${category}/${slug}`
    : `${SITE_URL}/${locale}/${category}/${slug}`;
};

export async function generateMetadata({ params }) {
  const { slug, locale } = await params;

  const id = slug?.split("-").at(-1);

  if (!id) {
    return { title: "Not found", robots: { index: false, follow: false } };
  }

  const messages = await getMessages(locale);
  const siteName = messages.metaTitle;

  const snapshot = await get(child(ref(db), `news/${id}`));
  const news = snapshot.val();

  const emptyNews = {
    ru: "Новость не найдена",
    en: "News not found",
  };

  if (!news) {
    return {
      title: emptyNews[locale],
      robots: { index: false, follow: false },
    };
  }

  const t = news.translations?.[locale];
  if (!t) {
    return {
      title: emptyNews[locale],
      robots: { index: false, follow: false },
    };
  }


  const title = t.seoTitle || t.title;
  const description = t.seoDescription || t.subTitle;
  

  const url = getArticleUrl(locale, news.category, t.slug);

  const ruUrl = news.translations?.ru?.slug
    ? getArticleUrl("ru", news.category, news.translations.ru.slug)
    : undefined;

  const enUrl = news.translations?.en?.slug
    ? getArticleUrl("en", news.category, news.translations.en.slug)
    : undefined;

  const image =
    news.images?.[0]?.type === "video"
      ? news.images?.[0]?.poster
      : news.images?.[0]?.url ||
        "https://firebasestorage.googleapis.com/v0/b/perec-news.firebasestorage.app/o/public%2Fpublic_perec.webp?alt=media";

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        ...(ruUrl ? { ru: ruUrl } : {}),
        ...(enUrl ? { en: enUrl } : {}),
        ...(ruUrl ? { "x-default": ruUrl } : {}),
      },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: siteName || "PEREC NEWS",
      type: "article",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    other: {
      "x-debug-tag": "from-generateMetadata",
    },
  };
}

export default async function NewsPage({ params }) {
  const { slug, locale } = await params;
  const id = slug?.split("-").at(-1);

  if (!id || /[.#$\[\]]/.test(id)) {
    return { title: "Not found" };
  }

  const snapshot = await get(child(ref(db), `news/${id}`));
  const data = snapshot.exists() ? snapshot.val() : null;

  if (!data || data.status !== "published" || !data.translations?.[locale]) {
    return notFound();
  }

  if (data.category === "media") {
    return <MediaLayout data={data} locale={locale} />;
  }

  const messages = await getMessages(locale);
  const categoryName = messages.categoryName?.[data.category];

  const newsSnapshot = await get(child(ref(db), "news"));
  const authorsSnapshot = await get(child(ref(db), "authors"));

  const newsData = newsSnapshot.exists() ? newsSnapshot.val() : {};
  const authorsData = authorsSnapshot.exists() ? authorsSnapshot.val() : {};

  const news = Object.entries(newsData)
    .map(([id, item]) => ({ _id: id, ...item }))
    .filter((item) => {
      const t = item.translations?.[locale];
      return (
        item.status === "published" &&
        item.category === data.category &&
        item._id !== data._id &&
        t?.title?.trim() &&
        t?.content?.trim()
      );
    })
    .sort((a, b) => b.publishedAt - a.publishedAt)
    .slice(0, 4);

  const authors = Object.values(authorsData);
  const currentAvatar =
    data?.satire?.author !== ""
      ? authors.find((a) => a.style === data?.satire?.style)?.avatar
      : data.user.avatar;

  const schema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline:
      data.translations[locale].seoTitle || data.translations[locale].title,
    image: [
      data.images?.[0]?.type === "video"
        ? data.images?.[0]?.poster
        : data.images?.[0]?.url ||
          "https://firebasestorage.googleapis.com/v0/b/perec-news.firebasestorage.app/o/public%2Fpublic_perec.webp?alt=media",
    ],
    datePublished: new Date(data.createdAt).toISOString(),
    dateModified: new Date(data.updatedAt || data.createdAt).toISOString(),
    author: {
      "@type": "Person",
      name: data.satire?.author || "PEREC.news",
    },
    publisher: {
      "@type": "Organization",
      name: "PEREC.news",
      logo: {
        "@type": "ImageObject",
        url: "https://perec.news/logoperec.png",
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": getArticleUrl(
        locale,
        data.category,
        data.translations[locale].slug,
      ),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <FadeWrapper>
        <NewsContent
          data={data}
          locale={locale}
          messages={messages}
          categoryName={categoryName}
          news={news}
          currentAvatar={currentAvatar}
        />
      </FadeWrapper>
    </>
  );
}
