"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

const locales = ["ru", "en"];

export default function LanguageSwitcher() {
  const pathname = usePathname();
  const router = useRouter();
  const currentLocale = useLocale();

  const handleLocaleChange = async (locale) => {
    if (locale === currentLocale) return;

    const segments = pathname.split("/").filter(Boolean);
    const currentSlug = segments.at(-1);
    const isArticlePage = segments.length === 2 && currentSlug?.includes("-");

    if (!isArticlePage) {
      router.replace(pathname, { locale });
      return;
    }

    const id = currentSlug.split("-").at(-1);

    try {
      const res = await fetch(`/api/news-slug?id=${id}&locale=${locale}`);
      const data = await res.json();

      if (!res.ok) {
        console.error(data.error);
        router.replace(pathname, { locale });
        return;
      }

      router.replace(`/${data.category}/${data.slug}`, { locale });
    } catch (err) {
      console.error("Ошибка при переключении языка", err);
      router.replace(pathname, { locale });
    }
  };

  return (
    <div className="flex gap-2">
      {locales.map((locale) => (
        <button
          key={locale}
          onClick={() => handleLocaleChange(locale)}
          className={`w-7 text-center font-light ${
            locale === currentLocale
              ? "text-white bg-red-500 decoration-red-500"
              : ""
          }`}
        >
          {locale}
        </button>
      ))}
    </div>
  );
}
