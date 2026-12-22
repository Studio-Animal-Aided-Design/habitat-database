import type { Metadata } from "next";
import { isPreviewEnvironment } from "@/lib/runtime-environment";
import { designVariant } from "@/lib/design-variant";
import "@aad/design-styles.css";
import "../styles/catalog-media.css";

const baseUrl = process.env.APP_BASE_URL ?? process.env.RENDER_EXTERNAL_URL ?? "https://habitat-database.example";

// Catalogue data belongs to the runtime environment. Do not prerender a build-time
// snapshot that could accidentally promote preview fixtures into production.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Animal-Aided Design Datenbank",
    template: "%s | Animal-Aided Design"
  },
  description:
    "Artenportraits, Pflanzen und Habitatelemente für eine tiergerechte Stadt- und Freiraumplanung.",
  openGraph: {
    type: "website",
    locale: "de_DE",
    siteName: "Animal-Aided Design Datenbank",
    title: "Planen für Artenvielfalt.",
    description: "Ökologisches Artenwissen wird zu konkretem Entwurfswissen.",
    images: [{ url: "/og.png", width: 1729, height: 910, alt: "Planen für Artenvielfalt – Studio Animal-Aided Design" }]
  },
  twitter: {
    card: "summary_large_image",
    title: "Planen für Artenvielfalt.",
    description: "Ökologisches Artenwissen wird zu konkretem Entwurfswissen.",
    images: ["/og.png"]
  },
  robots: isPreviewEnvironment ? { index: false, follow: false, noarchive: true } : undefined
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de" data-design={designVariant}>
      <body>{children}</body>
    </html>
  );
}
