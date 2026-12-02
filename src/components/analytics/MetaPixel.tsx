"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Script from "next/script";
import { hasMarketingConsent, subscribeToConsentChange } from "@/lib/consent";
import {
  META_PIXEL_ID,
  META_PIXEL_READY_EVENT,
  isMetaPixelConfigured,
  resetPageViewTracking,
  trackPageView,
} from "@/lib/meta-pixel";

function MetaPixelTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [hasConsent, setHasConsent] = useState(false);

  useEffect(() => {
    setHasConsent(hasMarketingConsent());

    return subscribeToConsentChange(() => {
      const consented = hasMarketingConsent();
      setHasConsent(consented);
      if (!consented) {
        resetPageViewTracking();
      }
    });
  }, []);

  const shouldLoadPixel = isMetaPixelConfigured() && hasConsent;
  const search = searchParams?.toString() ?? "";
  const currentUrl = search ? `${pathname}?${search}` : pathname;

  useEffect(() => {
    if (!shouldLoadPixel) {
      return;
    }

    if (trackPageView(currentUrl)) {
      return;
    }

    const handleReady = () => {
      trackPageView(currentUrl);
    };

    window.addEventListener(META_PIXEL_READY_EVENT, handleReady, { once: true });
    return () => {
      window.removeEventListener(META_PIXEL_READY_EVENT, handleReady);
    };
  }, [shouldLoadPixel, currentUrl]);

  if (!shouldLoadPixel) {
    return null;
  }

  return (
    <Script id="meta-pixel" strategy="afterInteractive">
      {`
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        if (!window.__evaMetaPixelInitialized) {
          window.__evaMetaPixelInitialized = true;
          fbq('init', '${META_PIXEL_ID}');
        }
        window.dispatchEvent(new Event('${META_PIXEL_READY_EVENT}'));
      `}
    </Script>
  );
}

export function MetaPixel() {
  return (
    <Suspense fallback={null}>
      <MetaPixelTracker />
    </Suspense>
  );
}
