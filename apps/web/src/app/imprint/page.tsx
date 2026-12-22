import { permanentRedirect } from "next/navigation";
import { studioLegalLinks } from "@/lib/studio-legal-links";

export default function LegalRedirect() {
  permanentRedirect(studioLegalLinks.imprint);
}
