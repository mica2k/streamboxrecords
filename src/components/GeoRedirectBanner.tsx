import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { X } from "lucide-react";

export default function GeoRedirectBanner() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [target, setTarget] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem("sbr-geo-override")) return;

    const host = window.location.hostname;
    const isBE =
      host === "streambox-records.be" || host === "www.streambox-records.be";
    const isCOM =
      host === "streambox-records.com" || host === "www.streambox-records.com";
    if (!isBE && !isCOM) return;

    const country = sessionStorage.getItem("sbr-geo-country");
    if (country) {
      checkMismatch(country);
      return;
    }

    fetch("https://ipapi.co/json/")
      .then((r) => r.json())
      .then((data) => {
        const code = data.country_code;
        if (code) sessionStorage.setItem("sbr-geo-country", code);
        checkMismatch(code);
      })
      .catch(() => {});

    function checkMismatch(country: string) {
      const isBelgium = country === "BE";
      const path =
        window.location.pathname +
        window.location.search +
        window.location.hash;
      if (isBelgium && isCOM) {
        setTarget("https://streambox-records.be" + path);
        setMessage(t.geo.banner.beText);
        setVisible(true);
      } else if (!isBelgium && isBE) {
        setTarget("https://streambox-records.com" + path);
        setMessage(t.geo.banner.comText);
        setVisible(true);
      }
    }
  }, [t]);

  const handleDismiss = () => {
    localStorage.setItem("sbr-geo-override", "1");
    setVisible(false);
  };

  if (!visible || !target) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 z-[100] mx-auto max-w-xl"
    >
      <div className="flex items-center justify-between gap-4 rounded-[10px] border border-border bg-card/95 px-4 py-3 shadow-2xl backdrop-blur-sm">
        <p className="text-sm leading-snug text-foreground">{message}</p>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={target}
            className="rounded-[10px] bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {t.geo.banner.switch}
          </a>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label={t.geo.banner.dismiss}
            className="rounded-[10px] p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
