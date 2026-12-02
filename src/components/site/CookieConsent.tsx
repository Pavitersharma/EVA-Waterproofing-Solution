"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getConsentStatus,
  openConsentPreferences,
  setMarketingConsent,
  subscribeToConsentChange,
  subscribeToOpenConsentPreferences,
} from "@/lib/consent";

export function CookiePreferencesButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openConsentPreferences} className={className}>
      Cookie Settings
    </button>
  );
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(getConsentStatus() === "unset");

    const unsubscribeChange = subscribeToConsentChange(() => {
      setVisible(getConsentStatus() === "unset");
    });

    const unsubscribeOpen = subscribeToOpenConsentPreferences(() => {
      setVisible(true);
    });

    return () => {
      unsubscribeChange();
      unsubscribeOpen();
    };
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <aside
      role="region"
      aria-label="Cookie preferences"
      className="fixed inset-x-3 bottom-17 z-40 rounded-2xl border border-border bg-card/95 p-4 shadow-lift backdrop-blur sm:inset-x-auto sm:right-5 sm:max-w-md lg:bottom-5"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
          <ShieldCheck className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-primary">Cookie &amp; Privacy Preferences</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            We use marketing cookies (Meta Pixel) to measure ad performance and service enquiries.
            Essential site features work either way.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="cta"
              size="sm"
              onClick={() => {
                setMarketingConsent(true);
                setVisible(false);
              }}
            >
              Accept
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setMarketingConsent(false);
                setVisible(false);
              }}
            >
              Essential Only
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
