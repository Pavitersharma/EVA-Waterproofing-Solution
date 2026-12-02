"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { subscribeToConsentChange } from "@/lib/consent";
import { trackGaViewService } from "@/lib/ga4";
import { META_PIXEL_READY_EVENT, isMetaPixelReady, trackViewContent } from "@/lib/meta-pixel";

const IMPORTANT_SERVICE_IDS = [
  "terrace-waterproofing",
  "roof-waterproofing",
  "bathroom-waterproofing",
  "basement-waterproofing",
  "wall-seepage-treatment",
];

export function ServicesSectionTracker() {
  const sentinelRef = useRef<HTMLSpanElement>(null);
  const hasTrackedRef = useRef(false);
  const isInViewRef = useRef(false);

  useEffect(() => {
    const tryTrack = () => {
      if (hasTrackedRef.current || !isInViewRef.current || !isMetaPixelReady()) {
        return;
      }

      const tracked = trackViewContent({
        content_name: "Waterproofing Services Overview",
        content_category: "Waterproofing Services",
        content_type: "service_group",
        content_ids: IMPORTANT_SERVICE_IDS,
      });

      if (tracked) {
        hasTrackedRef.current = true;
      }
    };

    const target = document.getElementById("services") ?? sentinelRef.current;
    if (!target || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isInViewRef.current = entries.some((entry) => entry.isIntersecting);
        if (isInViewRef.current) {
          tryTrack();
          if (hasTrackedRef.current) {
            observer.disconnect();
          }
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(target);
    const unsubscribeConsent = subscribeToConsentChange(tryTrack);
    window.addEventListener(META_PIXEL_READY_EVENT, tryTrack);

    return () => {
      observer.disconnect();
      unsubscribeConsent();
      window.removeEventListener(META_PIXEL_READY_EVENT, tryTrack);
    };
  }, []);

  return <span ref={sentinelRef} className="sr-only" aria-hidden="true" />;
}

interface TrackedServiceLinkProps {
  href: string;
  serviceName: string;
  className?: string;
  children: ReactNode;
}

export function TrackedServiceLink({
  href,
  serviceName,
  className,
  children,
}: TrackedServiceLinkProps) {
  const handleClick = () => {
    trackViewContent({
      content_name: serviceName,
      content_category: "Waterproofing Service",
      content_type: "service",
    });
    trackGaViewService(serviceName);
  };

  return (
    <Link href={href} onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}
