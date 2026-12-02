declare global {
  interface Window {
    gtag?: (
      command: "config" | "event" | "js" | "set" | "consent",
      targetOrName: string | Date,
      params?: Record<string, unknown>,
    ) => void;
    dataLayer?: unknown[];
  }
}

export function trackGaEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>,
): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }

  try {
    window.gtag("event", eventName, params);
  } catch {
    // Ignore analytics errors if gtag is blocked or unavailable.
  }
}

export function trackGaContact(method: "whatsapp" | "phone", placement: string): void {
  trackGaEvent("contact_click", {
    contact_method: `${method}_click`,
    placement,
  });
}

export function trackGaViewService(serviceName: string): void {
  trackGaEvent("view_service", {
    service_name: serviceName,
  });
}

export function trackGaLead(): void {
  trackGaEvent("generate_lead", {
    form_name: "inspection_enquiry",
  });
}
