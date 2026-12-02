"use client";

import * as React from "react";
import { trackGaContact } from "@/lib/ga4";
import { trackContact } from "@/lib/meta-pixel";

export interface TrackedContactLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  method: "whatsapp" | "phone";
  placement: string;
}

export const TrackedContactLink = React.forwardRef<HTMLAnchorElement, TrackedContactLinkProps>(
  ({ method, placement, onClick, children, ...props }, ref) => {
    const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
      trackContact({
        content_name: method === "whatsapp" ? "WhatsApp Button Click" : "Phone Call Click",
        content_category: method,
        contact_method: `${method}_click`,
        placement,
      });
      trackGaContact(method, placement);
      onClick?.(event);
    };

    return (
      <a ref={ref} onClick={handleClick} {...props}>
        {children}
      </a>
    );
  },
);
TrackedContactLink.displayName = "TrackedContactLink";
