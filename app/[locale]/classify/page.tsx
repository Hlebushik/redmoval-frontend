"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";


export default function ClassifyPage() {
  const params = useParams();
  const locale = Array.isArray(params.locale) ? params.locale[0] : params.locale || "en";
  const otherLocale = locale === "en" ? "uk" : "en";
  const t = useTranslations();
  const [eyeColor, setEyeColor] = useState<string | null>(null);
  const [infoIndex, setInfoIndex] = useState<number | null>(null);
  const [hexColor, setHexColor] = useState<string | null>(null);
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
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/classify`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const data = await res.json();

      // Debug
      // console.log("Response data:", data);
      // console.log(data.fact_index);
      // console.log(typeof data.fact_index);

      setEyeColor(data.eye_color);
      setInfoIndex(data.fact_index);
      setHexColor(data.hex);
      setProcessed(true);

      // Debug
      // const fact = (data.eye_color && data.fact_index !== null) ? (t.raw(`facts.${data.eye_color}`) as string[])[data.fact_index] : "-"
      // console.log("Eye color:", data.eye_color);
      // console.log("Fact:", fact);
      // console.log("Index:", data.fact_index);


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
    setEyeColor(null);
    setInfoIndex(null);
    setHexColor(null);
  };

  return (
    <main className="min-h-screen bg-peach text-red-custom flex flex-col relative">
      {/* Top header */}
      <header className="flex items-center justify-between px-6 py-4 shadow-md bg-red-custom">
        <Link href="/" className="text-3xl font-bold tracking-tight text-whitish">
          Redmoval
        </Link>

        {/* Language switcher */}
        <Link
          href={`/${otherLocale}/classify`}
          className="px-4 py-2 rounded-lg bg-blue-custom text-whitish font-semibold hover:text-red-custom transition-colors"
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

      {/* Debug popup
      {eyeColor && (
        <div className="absolute top-2 left-2/3 transform -translate-x-1/2 z-50 animate-fade-in-out">
          <div role="alert" className="alert alert-success shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{eyeColor}</span>
          </div>
        </div>
      )} */}


      {/* Centered content */}
      <section className={`flex flex-col items-center flex-grow px-4 ${!imageUrl ? "justify-center" : "justify-start"}`}>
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
              className="cursor-pointer text-white text-l md:text-2xl font-semibold bg-red-custom hover:bg-blue-custom transition-colors px-6 py-3 md:px-8 md:py-4 rounded-2xl shadow-lg"
            >
              {t("button.upload")}
            </button>
            {imageUrl && (
              <button
                onClick={handleStart}
                className="cursor-pointer text-white text-l md:text-2xl font-semibold bg-red-custom hover:bg-blue-custom transition-colors px-6 py-3 md:px-8 md:py-4 rounded-2xl shadow-lg"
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
            {/* Image + side cards */}
            <div className="flex flex-col md:flex-row items-center justify-center mb-6 mt-6 gap-6 w-full flex-grow">
              {/* Left block */}
              <div className="flex justify-center flex-1">
                <div className="card w-full max-w-sm md:max-w-md lg:max-w-lg bg-red-custom shadow-sm">
                  <div className="card-body items-center text-center">
                    <h2 className="card-title text-2xl text-whitish">{t("labels.leftblock")}</h2>
                    <p
                      className="text-3xl font-bold"
                      style={{ color: hexColor || "#FFFFFF" }}
                      
                    >
                      {eyeColor ? t(`eyeColors.${eyeColor}`) : "-"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Image in the center */}
              <div className="flex justify-center">
                <img
                  src={imageUrl}
                  alt={t("image.uploadedAlt")}
                  className="rounded-xl shadow-lg max-h-[600px] object-contain"
                />
              </div>

              {/* Right block */}
              <div className="flex justify-center flex-1">
                <div className="card w-full max-w-sm md:max-w-md lg:max-w-lg bg-red-custom shadow-sm">
                  <div className="card-body text-base text-whitish">
                    <h2 className="card-title text-center justify-center text-2xl text-whitish">{t("labels.rightblock")}</h2>
                    <p>
                      {eyeColor && infoIndex !== null
                        ? (t.raw(`facts.${eyeColor}`) as string[])[infoIndex]
                        : "-"}
                      </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Links/buttons row under */}
            <div className="flex flex-col items-center gap-4 mb-6">
              <Link
                href="/remove"
                className="w-full text-center text-xl md:text-3xl font-bold text-whitish hover:drop-shadow-lg drop-shadow-[0_1px_1px_rgba(0,0,0,1)]"
              >
                {t("link.remover")}
              </Link>
              <button
                onClick={handleReset}
                className="w-full text-center cursor-pointer text-xl md:text-3xl font-bold text-whitish hover:drop-shadow-lg drop-shadow-[0_1px_1px_rgba(0,0,0,1)]"
              >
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
