"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { isMetaPixelConfigured, trackPageView } from "@/lib/meta-pixel";

function MetaPixelNavigationTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams?.toString() ?? "";
  const currentUrl = search ? `${pathname}?${search}` : pathname;

  useEffect(() => {
    if (!isMetaPixelConfigured()) {
      return;
    }

    trackPageView(currentUrl);
  }, [currentUrl]);

  return null;
}

export function MetaPixel() {
  return (
    <Suspense fallback={null}>
      <MetaPixelNavigationTracker />
    </Suspense>
  );
}
