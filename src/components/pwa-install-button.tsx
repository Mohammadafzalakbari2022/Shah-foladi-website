"use client";

import { useEffect, useState } from "react";
import { Download, Share } from "lucide-react";
import { useTranslations } from "next-intl";

function isIos() {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // iOS Safari
    ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
  );
}

export function PwaInstallButton() {
  const t = useTranslations("footer");
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [androidVisible, setAndroidVisible] = useState(false);
  const [iosVisible, setIosVisible] = useState(false);
  const [showIosHelp, setShowIosHelp] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;

    if (isIos()) {
      setIosVisible(true);
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setAndroidVisible(true);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (androidVisible && deferredPrompt) {
    return (
      <button
        type="button"
        onClick={async () => {
          await deferredPrompt.prompt();
          setDeferredPrompt(null);
          setAndroidVisible(false);
        }}
        className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm hover:bg-muted"
      >
        <Download className="h-4 w-4" />
        {t("install")}
      </button>
    );
  }

  if (!iosVisible) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setShowIosHelp((v) => !v)}
        className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm hover:bg-muted"
      >
        <Share className="h-4 w-4" />
        {t("install")}
      </button>
      {showIosHelp && (
        <div className="absolute bottom-full end-0 z-20 mb-2 w-72 rounded-2xl border border-border bg-background p-4 text-sm shadow-lg">
          <p className="font-medium">{t("iosInstallTitle")}</p>
          <ol className="mt-2 list-decimal space-y-1 ps-4 text-muted-foreground">
            <li>{t("iosInstallStep1")}</li>
            <li>{t("iosInstallStep2")}</li>
            <li>{t("iosInstallStep3")}</li>
          </ol>
        </div>
      )}
    </div>
  );
}
