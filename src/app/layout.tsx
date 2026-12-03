import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { MetaPixel } from "@/components/analytics/MetaPixel";
import { META_PIXEL_ID, isMetaPixelConfigured } from "@/lib/meta-pixel";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const GA_MEASUREMENT_ID = "G-M5FZ5V56DL";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://evawaterproofing.in"),
  title: "EVA Waterproofing & Solution | Waterproofing Services in Kurukshetra",
  description:
    "Waterproofing, leakage repair, seepage and dampness treatment for homes and commercial properties in Kurukshetra, Haryana. Call +91 7497090944.",
  openGraph: {
    siteName: "EVA Waterproofing & Solution",
    type: "website",
    title: "EVA Waterproofing & Solution | Waterproofing Services in Kurukshetra",
    description:
      "Waterproofing, leakage repair, seepage and dampness treatment for homes and commercial properties in Kurukshetra, Haryana.",
  },
  twitter: {
    card: "summary_large_image",
  },
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
      { url: "/favicon.ico", type: "image/x-icon" },
    ],
    apple: "/icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <head>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
        {isMetaPixelConfigured() && (
          <>
            {/* Meta Pixel Code */}
            <script
              id="meta-pixel"
              dangerouslySetInnerHTML={{
                __html: `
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
                    fbq('track', 'PageView');
                    window.__evaMetaLastPageUrl = window.location.pathname + (window.location.search || '');
                  }
                `,
              }}
            />
            <noscript
              dangerouslySetInnerHTML={{
                __html: `<img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1" alt="" />`,
              }}
            />
            {/* End Meta Pixel Code */}
          </>
        )}
      </head>
      <body className="antialiased">
        {children}
        <MetaPixel />
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
