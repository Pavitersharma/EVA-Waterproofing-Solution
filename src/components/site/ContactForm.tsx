"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trackGaLead, trackGaViewService } from "@/lib/ga4";
import { trackLead, trackViewContent } from "@/lib/meta-pixel";
import { SITE } from "@/lib/site";

interface ContactFormProps {
  serviceOptions?: readonly string[];
}

const DEFAULT_SERVICES = [
  "Terrace Waterproofing",
  "Roof Waterproofing",
  "Bathroom Waterproofing",
  "Basement Waterproofing",
  "Water Tank Waterproofing",
  "Water Leakage Repair",
  "Wall Seepage & Dampness Treatment",
  "Crack Filling & Repair",
  "PU Injection Waterproofing",
  "Balcony Waterproofing",
] as const;

function isValidPhoneNumber(rawPhone: string): boolean {
  const digits = rawPhone.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

export function ContactForm({ serviceOptions = DEFAULT_SERVICES }: ContactFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [selectedService, setSelectedService] = useState("");
  const lastTrackedServiceRef = useRef<string>("");

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const serviceParam = params.get("service")?.trim();
      if (serviceParam && serviceOptions.includes(serviceParam)) {
        setSelectedService(serviceParam);
        lastTrackedServiceRef.current = serviceParam;
      }
    } catch {
      // Ignore query parsing issues in restricted environments.
    }
  }, [serviceOptions]);

  const handleServiceChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSelectedService(value);

    if (value && serviceOptions.includes(value) && lastTrackedServiceRef.current !== value) {
      lastTrackedServiceRef.current = value;
      trackViewContent({
        content_name: value,
        content_category: "Waterproofing Service",
        content_type: "service",
      });
      trackGaViewService(value);
    }
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) {
      return;
    }

    const form = e.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();

    if (name.length < 2) {
      toast.error("Please enter your full name", {
        description: "Name must be at least 2 characters long.",
      });
      return;
    }

    if (!isValidPhoneNumber(phone)) {
      toast.error("Please enter a valid phone number", {
        description: "Enter a valid 10-digit mobile number so our team can reach you.",
      });
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      try {
        setSubmitting(false);
        form.reset();
        setSelectedService("");
        lastTrackedServiceRef.current = "";

        trackLead({
          content_name: "Inspection Enquiry Form",
          content_category: "waterproofing_enquiry",
        });
        trackGaLead();

        toast.success("Request received", {
          description: `Thank you! For a faster response you can also call or WhatsApp ${SITE.phone}.`,
        });
      } catch {
        setSubmitting(false);
        toast.error("Unable to submit request", {
          description: `Please try again or call us directly at ${SITE.phone}.`,
        });
      }
    }, 500);
  };

  return (
    <form
      onSubmit={onSubmit}
      className="mt-8 grid gap-4 rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" required placeholder="Your full name" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            required
            inputMode="tel"
            placeholder="10-digit mobile number"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="location">Property Location</Label>
          <Input id="location" name="location" placeholder="Area, Kurukshetra" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="service">Service Required</Label>
          <select
            id="service"
            name="service"
            value={selectedService}
            onChange={handleServiceChange}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="" disabled>
              Select a service
            </option>
            {serviceOptions.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
            <option value="Other">Other / Not sure</option>
          </select>
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="problem">Describe Your Problem</Label>
        <Textarea
          id="problem"
          name="problem"
          rows={4}
          placeholder="Where is the leakage or dampness, and how long has it been there?"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="photos">Upload Photos (optional)</Label>
        <Input id="photos" name="photos" type="file" accept="image/*" multiple className="pt-2" />
      </div>
      <Button type="submit" variant="cta" size="xl" disabled={submitting} className="mt-2">
        {submitting ? "Sending..." : "Request Inspection"}
      </Button>
      <p className="text-xs text-muted-foreground">
        Prefer talking directly? Call or WhatsApp {SITE.phone}.
      </p>
    </form>
  );
}
