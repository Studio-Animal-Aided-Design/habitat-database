import Image from "next/image";
import { speciesPortraitFocus } from "@/lib/catalog/species-portrait-focus";
import Link from "next/link";
import { EditorialActionLink, EditorialEyebrow } from "@/components/editorial-primitives";
import type { SpeciesSummary } from "@/lib/catalog/types";

export function SpeciesCard({
  species,
  priority = false,
  headingLevel = 3
}: {
  species: SpeciesSummary;
  priority?: boolean;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const href = `/species/${species.slug}`;

  return (
    <article className="species-card">
      <Link className="species-image" href={href} aria-label={`${species.commonName} öffnen`}>
        <Image src={species.image.url} alt={species.image.alt} fill
          style={{ objectPosition: speciesPortraitFocus(species.slug, "card") }}
          unoptimized={species.image.url.startsWith("/catalog/species-portraits/")}
          priority={priority} sizes="(max-width: 760px) 90vw, 31vw" />
        <span className="species-image-category">{species.className}</span>
      </Link>
      <div className="species-card-content">
        <EditorialEyebrow>{species.familyName}</EditorialEyebrow>
        <Heading>
          <Link href={href}>{species.commonName}</Link>
        </Heading>
        <p className="scientific">{species.scientificName}</p>
        <p>{species.teaser}</p>
        <EditorialActionLink variant="text" href={href}>
          Artenportrait öffnen
        </EditorialActionLink>
      </div>
    </article>
  );
}
