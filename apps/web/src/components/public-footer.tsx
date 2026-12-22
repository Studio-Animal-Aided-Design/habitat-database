import { studioLegalLinks } from "@/lib/studio-legal-links";
import Link from "next/link";
import { BrandMark } from "./brand-mark";

export function PublicFooter() {
  return (
    <footer className="public-footer">
      <Link className="footer-brand" href="/" aria-label="Studio Animal-Aided Design – Startseite">
        <BrandMark variant="white" />
      </Link>
      <p>Artenwissen für lebenswerte Nachbarschaften.</p>
      <div>
        <a href={studioLegalLinks.imprint}>Impressum</a>
        <a href={studioLegalLinks.privacy}>Datenschutzerklärung</a>
      </div>
    </footer>
  );
}
