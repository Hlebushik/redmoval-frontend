"use client";

import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import Link from "next/link";

export default function Home() {
  const params = useParams();
  const locale = Array.isArray(params.locale) ? params.locale[0] : params.locale || "en";
  const t = useTranslations();

  // Determine the other language
  const otherLocale = locale === "en" ? "uk" : "en";

  return (
    <main className="min-h-screen flex flex-col bg-peach text-base-content">
      {/* Top navigation bar */}
      <header className="flex items-center justify-between px-6 py-4 shadow-md">
        <div className="text-4xl font-bold tracking-tight text-blue-custom">Redmoval</div>
        
        {/* Language switcher */}
        <Link
          href={`/${otherLocale}`}
          className="px-4 py-2 rounded-lg bg-blue-custom text-whitish font-semibold hover:bg-red-custom transition-colors"
        >
          {locale.toUpperCase()}
        </Link>
      </header>

      {/* wrapper */}

      <div className="flex flex-col flex-1">

        {/* Split top area */}
        <section className="grid grid-cols-1 md:grid-cols-2 h-32">
          <Link
            href={`/${locale}/classify`}
            className="flex items-center justify-center font-semibold text-xl sm:text-2xl md:text-xl lg:text-2xl transition-colors duration-300 text-white hover:text-blue-custom bg-red-custom"
          >
            {t("section.classify")}
          </Link>
          <Link
            href={`/${locale}/remove`}
            className="flex items-center justify-center font-semibold text-xl sm:text-2xl md:text-xl lg:text-2xl transition-colors duration-300 text-white hover:text-red-custom bg-blue-custom"
          >
            {t("section.remove")}
          </Link>
        </section>

        {/* Center message */}
        <section className="flex flex-col items-center justify-start flex-1 px-4 text-center gap-10 sm:gap-20 pt-24 sm:pt-48 md:pt-60">
          <h1 className="w-full text-xl sm:text-3xl md:text-4xl font-bold text-center text-whitish drop-shadow-[0_1px_1px_rgba(0,0,0,1)]">
            {t("labels.home")}
          </h1>
          <Link
            href={`/${locale}/remove`}
            className="btn btn-xl sm:btn-xl sm:btn-wide text-2xl sm:text-2xl md:text-3xl px-16 sm:px-16 md:px-20 py-8 sm:py-8 md:py-10 rounded-2xl border-none text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)] hover:text-blue-custom bg-red-custom hover:bg-red-custom transition-colors"
          >
            {t("button.start")}
          </Link>
        </section>
      </div>
    </main>
  );
}
