import { hasMarketingConsent } from "@/lib/consent";

const DEFAULT_META_PIXEL_ID = "1128244446877495";
const RAW_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || DEFAULT_META_PIXEL_ID;
export const META_PIXEL_ID = /^\d+$/.test(RAW_PIXEL_ID) ? RAW_PIXEL_ID : "";

export type MetaPixelStandardEvent = "PageView" | "ViewContent" | "Contact" | "Lead";

export interface ViewContentParams {
  content_name: string;
  content_category?: string;
  content_type?: "service" | "service_group" | "product";
  content_ids?: string[];
}

export interface ContactParams {
  content_name: string;
  content_category: "whatsapp" | "phone";
  contact_method: "whatsapp_click" | "phone_click";
  placement: string;
}

export interface LeadParams {
  content_name: string;
  content_category: string;
}

type FbqCommand = "init" | "track" | "trackCustom";

type FbqFunction = {
  (command: "init", pixelId: string): void;
  (command: "track", event: MetaPixelStandardEvent, params?: Record<string, unknown>): void;
  (command: "trackCustom", event: string, params?: Record<string, unknown>): void;
  (command: FbqCommand, ...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[];
  push?: FbqFunction;
  loaded?: boolean;
  version?: string;
};

declare global {
  interface Window {
    fbq?: FbqFunction;
    _fbq?: FbqFunction;
    __evaMetaPixelInitialized?: boolean;
    __evaMetaLastPageUrl?: string;
  }
}

export const META_PIXEL_READY_EVENT = "eva:meta-pixel-ready";

const DEDUPE_WINDOW_MS = 800;
const recentEventTimestamps = new Map<string, number>();

export function isMetaPixelConfigured(): boolean {
  return META_PIXEL_ID.length > 0;
}

export function isMetaPixelReady(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return (
    isMetaPixelConfigured() &&
    hasMarketingConsent() &&
    Boolean(window.__evaMetaPixelInitialized) &&
    typeof window.fbq === "function"
  );
}

export function resetPageViewTracking(): void {
  if (typeof window !== "undefined") {
    window.__evaMetaLastPageUrl = undefined;
  }
}

function isDuplicateRecentEvent(signature: string): boolean {
  const now = Date.now();
  const previous = recentEventTimestamps.get(signature);
  if (previous !== undefined && now - previous < DEDUPE_WINDOW_MS) {
    return true;
  }
  recentEventTimestamps.set(signature, now);
  return false;
}

function safeTrack(event: MetaPixelStandardEvent, params?: Record<string, unknown>): boolean {
  if (!isMetaPixelReady()) {
    return false;
  }

  try {
    if (params) {
      window.fbq?.("track", event, params);
    } else {
      window.fbq?.("track", event);
    }
    return true;
  } catch {
    return false;
  }
}

export function trackPageView(pageUrl?: string): boolean {
  if (!isMetaPixelReady()) {
    return false;
  }

  const currentUrl =
    pageUrl ?? `${window.location.pathname}${window.location.search ? window.location.search : ""}`;

  if (window.__evaMetaLastPageUrl === currentUrl) {
    return false;
  }

  const tracked = safeTrack("PageView");
  if (tracked) {
    window.__evaMetaLastPageUrl = currentUrl;
  }
  return tracked;
}

export function trackViewContent(params: ViewContentParams): boolean {
  const signature = `ViewContent:${params.content_name}:${params.content_type ?? ""}`;
  if (isDuplicateRecentEvent(signature)) {
    return false;
  }

  const payload: Record<string, unknown> = {
    content_name: params.content_name,
  };
  if (params.content_category) {
    payload.content_category = params.content_category;
  }
  if (params.content_type) {
    payload.content_type = params.content_type;
  }
  if (params.content_ids && params.content_ids.length > 0) {
    payload.content_ids = params.content_ids;
  }

  return safeTrack("ViewContent", payload);
}

export function trackContact(params: ContactParams): boolean {
  const signature = `Contact:${params.contact_method}:${params.placement}`;
  if (isDuplicateRecentEvent(signature)) {
    return false;
  }

  return safeTrack("Contact", {
    content_name: params.content_name,
    content_category: params.content_category,
    contact_method: params.contact_method,
    placement: params.placement,
  });
}

export function trackLead(
  params: LeadParams = {
    content_name: "Inspection Enquiry Form",
    content_category: "waterproofing_enquiry",
  },
): boolean {
  const signature = `Lead:${params.content_name}:${params.content_category}`;
  if (isDuplicateRecentEvent(signature)) {
    return false;
  }

  return safeTrack("Lead", {
    content_name: params.content_name,
    content_category: params.content_category,
  });
}
