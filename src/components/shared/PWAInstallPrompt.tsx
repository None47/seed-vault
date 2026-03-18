"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

const STORAGE_KEY = "seedvault-pwa-dismissed-at";

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const dismissedAt = window.localStorage.getItem(STORAGE_KEY);
    if (dismissedAt && Date.now() - Number(dismissedAt) < 7 * 24 * 60 * 60 * 1000) {
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 30000);

    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleInstallPrompt);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
    };
  }, []);

  if (!visible || !deferredPrompt) return null;

  return (
    <div className="fixed inset-x-4 bottom-4 z-[70] rounded-2xl border border-[color:var(--border)] bg-white p-4 shadow-[var(--shadow-lg)] sm:left-auto sm:right-6 sm:w-[360px]">
      <p className="text-sm font-semibold text-[var(--ink)]">📱 Install SeedVault on your phone</p>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">Get quick access to orders and catalogue.</p>
      <div className="mt-4 flex gap-2">
        <Button
          className="flex-1 justify-center"
          onClick={async () => {
            await deferredPrompt.prompt();
            await deferredPrompt.userChoice;
            setVisible(false);
          }}
          type="button"
        >
          Install
        </Button>
        <Button
          className="justify-center"
          onClick={() => {
            window.localStorage.setItem(STORAGE_KEY, String(Date.now()));
            setVisible(false);
          }}
          type="button"
          variant="ghost"
        >
          Not now
        </Button>
      </div>
    </div>
  );
}
