"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";

export default function RemovePage() {
  const params = useParams();
  const locale = Array.isArray(params.locale) ? params.locale[0] : params.locale || "en";
  const otherLocale = locale === "en" ? "uk" : "en";
  const t = useTranslations();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processed, setProcessed] = useState(false);

  const handleButtonClick = () => {
    if (!processing) fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file) {
      const validTypes = ["image/png", "image/jpeg", "image/jpg"];
      if (!validTypes.includes(file.type)) {
        setError(t("error.invalidFormat"));
        setTimeout(() => setError(null), 3000);
        return;
      }

      if (file.size > 20 * 1024 * 1024) {
        setError(t("error.sizeTooBig"));
        setTimeout(() => setError(null), 3000);
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        setImageUrl(reader.result as string);
        setProcessed(false);
      };
      reader.readAsDataURL(file);
    }
  };

  // Dummy function to simulate processing
  
  // const handleStart = () => {
  //   if (processing) return;
  //   setProcessing(true);
  //   setTimeout(() => {
  //     setProcessing(false);
  //     setProcessed(true);
  //   }, 3000);
  // };


  const handleStart = async () => {
    if (processing || !fileInputRef.current?.files?.[0]) return;

    setProcessing(true);

    const formData = new FormData();
    formData.append("file", fileInputRef.current.files[0]);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/remove`,{
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const blob = await res.blob();
      const processedUrl = URL.createObjectURL(blob);

      setImageUrl(processedUrl);
      setProcessed(true);
    } catch (err) {
      console.error(err);
      setError(t("error.processing"));
      setTimeout(() => setError(null), 3000);
    } finally {
      setProcessing(false);
    }
  }


  const handleReset = () => {
    setImageUrl(null);
    setError(null);
    setProcessing(false);
    setProcessed(false);
    // fileInputRef.current && (fileInputRef.current.value = "");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <main className="min-h-screen bg-peach text-blue-custom flex flex-col relative">
      {/* Top header */}
      <header className="flex items-center justify-between px-6 py-4 shadow-md bg-blue-custom">
        <Link href="/" className="text-3xl font-bold tracking-tight text-whitish">
          Redmoval
        </Link>

        {/* Language switcher */}
        <Link
          href={`/${otherLocale}/remove`}
          className="px-4 py-2 rounded-lg bg-red-custom text-whitish font-semibold hover:text-blue-custom transition-colors"
        >
          {locale.toUpperCase()}
        </Link>

      </header>


      {/* Error popup */}
      {error && (
        <div className="absolute top-20 right-4 z-50 animate-fade-in-out">
          <div role="alert" className="alert shadow-lg bg-red-custom text-whitish">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Success popup */}
      {processed && (
        <div className="absolute top-20 right-4 z-50 animate-fade-in-out">
          <div role="alert" className="alert shadow-lg bg-blue-custom text-whitish">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{t("success.processed")}</span>
          </div>
        </div>
      )}

      {/* Centered content */}
      <section className={`flex flex-col items-center flex-1 px-4 ${!imageUrl ? "justify-center flex-grow" : "justify-start"}`}>
        {!imageUrl && (
          <>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-whitish mb-2 md:mb-6 text-center drop-shadow-[0_1px_1px_rgba(0,0,0,1)]">
              {t("labels.upload")}
            </h1>
            <label className="text-lg md:text-xl mb-4 text-center">(.png, .jpg, .jpeg)</label>
          </>
        )}

        {imageUrl && !processed && (
          <img
            src={imageUrl}
            alt={t("image.uploadedAlt")}
            className="max-w-full max-h-[60vh] mb-6 mt-6 rounded-xl shadow-lg"
          />
        )}

        {!processing && !processed && (
          <div className="flex gap-6">
            <button
              onClick={handleButtonClick}
              className="cursor-pointer text-white text-l md:text-2xl font-semibold bg-blue-custom hover:bg-red-custom transition-colors px-6 py-3 md:px-8 md:py-4 rounded-2xl shadow-lg"
            >
              {t("button.upload")}
            </button>
            {imageUrl && (
              <button
                onClick={handleStart}
                className="cursor-pointer text-white text-l md:text-2xl font-semibold bg-blue-custom hover:bg-red-custom transition-colors px-6 py-3 md:px-8 md:py-4 rounded-2xl shadow-lg"
              >
                {t("button.start")}
              </button>
            )}
          </div>
        )}

        {processing && (
          <div className="mt-8">
            <progress className="progress w-56"></progress>
          </div>
        )}

        {processed && imageUrl && (
          <>
            {/* Processed image */}
            <img
              src={imageUrl}
              alt={t("image.uploadedAlt")}
              className="max-w-full max-h-[60vh] mt-6 rounded-xl shadow-lg"
            />

            <a
              href={imageUrl || "#"}
              download="processed-image.png"
              className="mt-6 text-white text-l md:text-2xl font-semibold bg-blue-custom hover:bg-red-custom transition-colors px-6 py-3 md:px-8 md:py-4 rounded-2xl shadow-lg"
            > 
              {t("button.download")}
            </a>

            <div className="flex flex-col items-center gap-5 mt-auto mb-10">
              <Link href="/classify" className="w-full text-center text-xl md:text-3xl font-bold text-whitish hover:drop-shadow-lg drop-shadow-[0_1px_1px_rgba(0,0,0,1)]">
                {t("link.classifier")}
              </Link>
              <button onClick={handleReset} className="w-full text-center cursor-pointer text-xl md:text-3xl font-bold text-whitish hover:drop-shadow-lg drop-shadow-[0_1px_1px_rgba(0,0,0,1)]">
                {t("button.reset")}
              </button>
            </div>
          </>
        )}

        <input
          type="file"
          accept=".png, .jpg, .jpeg"
          className="hidden"
          ref={fileInputRef}
          onChange={handleFileChange}
        />
      </section>

      {/* DaisyUI fade animation */}
      <style jsx global>{`
        @keyframes fade-in-out {
          0% { opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { opacity: 0; }
        }
        .animate-fade-in-out {
          animation: fade-in-out 3s ease-in-out forwards;
        }
      `}</style>
    </main>
  );
}
