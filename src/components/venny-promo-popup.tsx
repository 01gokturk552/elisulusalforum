"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const STORAGE_KEY = "venny_studio_promo_dismissed";

export default function VennyPromoPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const isAdminRoute = pathname?.startsWith("/admin");

  useEffect(() => {
    if (isAdminRoute) return;
    try {
      const dismissed = window.sessionStorage.getItem(STORAGE_KEY);
      if (!dismissed) {
        setOpen(true);
      }
    } catch {
      setOpen(true);
    }
  }, [isAdminRoute]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  function dismiss() {
    setOpen(false);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // sessionStorage may be unavailable in restricted browsers
    }
  }

  if (isAdminRoute || !open) return null;

  return (
    <div
      className="venny-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="venny-promo-title"
      onClick={dismiss}
    >
      <div className="venny-modal" onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          className="venny-close"
          onClick={dismiss}
          aria-label="Reklamı kapat"
          title="Kapat"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <span className="venny-badge">Web Tasarım &amp; Yazılım</span>

        <div className="venny-logo-wrap">
          {!logoFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/vennystudio.png"
              alt="Venny Studio Logo"
              className="venny-logo"
              onError={() => setLogoFailed(true)}
            />
          ) : (
            <div className="venny-logo-fallback">
              VENNY
              <span>STUDIO</span>
            </div>
          )}
        </div>

        <h2 id="venny-promo-title" className="venny-title">
          Site mi yaptırmak istiyorsunuz?
        </h2>
        <p className="venny-copy">
          O zaman <strong>Venny Studio</strong> sizlerle! Modern, hızlı ve markanıza özel web siteleriyle dijital dünyada fark yaratın.
        </p>

        <button type="button" className="venny-cta" onClick={dismiss}>
          Siteye Devam Et
        </button>
      </div>
    </div>
  );
}
