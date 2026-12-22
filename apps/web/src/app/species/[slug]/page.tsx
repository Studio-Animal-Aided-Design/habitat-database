import type { Metadata } from "next";
import { ZoomableImage } from "@/components/media-lightbox";
import { ImageCredit } from "@/components/image-credit";
import { speciesPortraitFocus } from "@/lib/catalog/species-portrait-focus";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { PublicFooter } from "@/components/public-footer";
import { EditorialEyebrow, EditorialFactList } from "@/components/editorial-primitives";
import { SpeciesAttributeBrowser } from "@/components/species-attribute-browser";
import { SpeciesPlanningBrowser } from "@/components/species-planning-browser";
import { SpeciesPortraitNav } from "@/components/species-portrait-nav";
import { LifecycleDiagram, type LifecyclePhaseDetail } from "@/components/lifecycle-diagram";
import { catalogApi } from "@/lib/catalog/catalog-api";
import type { LifecyclePhase, SpeciesAttribute } from "@/lib/catalog/types";

type PageProps = { params: Promise<{ slug: string }>; searchParams: Promise<{ portrait?: string }> };

const lifecycleAttributeLabels: Record<string, string> = {
  courtship: "Balz und Paarung",
  breeding: "Brut und Aufzucht",
  adult: "Adulte",
  adult_generations: "Adulte",
  overwintering: "Überwinterung",
  overwintering_pupa: "Überwinterung",
  overwintering_larva: "Überwinterung",
  egg: "Jungtiere",
  caterpillar: "Jungtiere",
  pupa: "Jungtiere",
  larva: "Jungtiere",
  larva_pupa: "Jungtiere"
};

function lifecyclePhaseDetails(phases: LifecyclePhase[], attributes: SpeciesAttribute[]): LifecyclePhaseDetail[] {
  const lifecycleAttributes = attributes.filter((attribute) =>
    attribute.category === "Kurzcharakteristik" && attribute.subcategory === "Lebenszyklus"
  );

  return phases.map((phase) => {
    const expectedLabel = lifecycleAttributeLabels[phase.key];
    const attribute = lifecycleAttributes.find((item) => item.label === expectedLabel);
    return {
      phaseKey: phase.key,
      title: attribute?.label ?? phase.label,
      text: attribute?.value || undefined,
      sources: attribute?.sources || undefined
    };
  });
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const species = await catalogApi.getSpeciesBySlug(slug);
  if (!species || species.status !== "published") return {};
  return {
    title: species.commonName,
    description: species.teaser,
    openGraph: { images: [{ url: species.image.url, alt: species.image.alt }] }
  };
}

export default async function SpeciesDetailPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const species = await catalogApi.getSpeciesBySlug(slug);
  if (!species || species.status !== "published") notFound();
  const requestedLayout = process.env.NODE_ENV === "development" ? (await searchParams).portrait : undefined;
  const layout = requestedLayout === "compact" || requestedLayout === "cover" ? requestedLayout : "fullbleed";
  const taxonomy = [
    { label: "Klasse", common: species.taxonomy.classCommon, scientific: species.taxonomy.classScientific },
    { label: "Ordnung", common: species.taxonomy.orderCommon, scientific: species.taxonomy.orderScientific },
    { label: "Familie", common: species.taxonomy.familyCommon, scientific: species.taxonomy.familyScientific }
  ].filter(({ common, scientific }) => common?.trim() || scientific?.trim());
  const attributes = species.attributes.filter((attribute) => attribute.value?.trim());
  const hasLifecycle = Boolean(species.lifecyclePhases.length || species.lifecycleImage);
  const hasPlanning = Boolean(species.plants.length || species.habitats.length);
  const sectionIds = [
    ...(attributes.length ? ["characteristics"] : []),
    ...(hasLifecycle ? ["lifecycle"] : []),
    ...(hasPlanning ? ["planning"] : [])
  ];


  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: species.commonName,
            alternateName: species.alternativeName,
            description: species.teaser,
            image: species.image.url,
            about: { "@type": "Taxon", name: species.scientificName }
          })
        }}
      />
      <div className="page-shell" data-species-layout={layout}>
        <SiteHeader />
        <article className="species-portrait">
          <div className="breadcrumb">
            <Link href="/species"><ArrowLeft size={16} /> Alle Arten</Link>
            <span>Artenportrait</span>
          </div>

          <section className="portrait-hero" data-portrait-layout={layout}>
            <figure className="portrait-image">
              <ZoomableImage src={species.image.url} alt={species.image.alt} attribution={species.image.attribution}
                label={`Foto von ${species.commonName} vergrößern`}
                focalPoint={speciesPortraitFocus(species.slug, "detail")}
                mobileFocalPoint={layout === "fullbleed" ? speciesPortraitFocus(species.slug, "fullbleed") : undefined}
                unoptimized={species.image.url.startsWith("/catalog/species-portraits/")}
                priority sizes="(max-width: 760px) 100vw, 46vw" />
              <ImageCredit attribution={species.image.attribution} />
            </figure>
            <div className="portrait-heading">
              {taxonomy.some(({ common }) => common?.trim()) && <div className="taxonomy-pills">
                {taxonomy.filter(({ common }) => common?.trim()).map(({ label, common }) => <span key={label}>{common}</span>)}
              </div>}
              <div className="portrait-identity">
                <EditorialEyebrow>Artenportrait</EditorialEyebrow>
                <h1>{species.commonName}</h1>
                <p className="portrait-scientific">{species.scientificName}</p>
              </div>
              <div className="portrait-description">
                {species.alternativeName?.trim() && <p className="alternative">Auch bekannt als {species.alternativeName}</p>}
                {species.teaser?.trim() && <p className="portrait-teaser">{species.teaser}</p>}
                <EditorialFactList className="taxonomy-list" items={taxonomy.map(({ label, common, scientific }) => ({
                  label, value: <>{common} <i>{scientific}</i></>
                }))} />
              </div>
            </div>
          </section>

          {sectionIds.length > 0 && <SpeciesPortraitNav
            sectionIds={sectionIds}
            commonName={species.commonName}
            scientificName={species.scientificName}
            image={species.image}
          />}

          {attributes.length > 0 && <section className="portrait-section" id="characteristics">
            <div className="portrait-section-title">
              <p className="eyebrow">01 · Art verstehen</p>
              <h2 className="portrait-compound-title">Kurz&shy;charakteristik</h2>
            </div>
            <SpeciesAttributeBrowser attributes={attributes} />
          </section>}

          {hasLifecycle && <section className="lifecycle-section" id="lifecycle">
            <div className="portrait-section-title">
              <p className="eyebrow">02 · Im Jahresverlauf</p>
              <h2>Lebenszyklus</h2>
              <p>
                Zeitliche Anforderungen zeigen, wann eine Maßnahme wirksam sein muss – und wann Pflege
                besonders sensibel geplant wird.
              </p>
            </div>
            {species.lifecyclePhases.length ? <LifecycleDiagram phases={species.lifecyclePhases} phaseDetails={lifecyclePhaseDetails(species.lifecyclePhases, attributes)} fallbackAlt="Lebenszyklus" /> :
              species.lifecycleImage && <figure className="lifecycle-image">
                <ZoomableImage src={species.lifecycleImage.url} alt={species.lifecycleImage.alt} attribution={species.lifecycleImage.attribution}
                  label="Lebenszyklusgrafik vergrößern" sizes="(max-width: 820px) 90vw, 44vw" />
                <ImageCredit attribution={species.lifecycleImage.attribution} />
              </figure>}
          </section>}

          {hasPlanning && <section className="planning-section" id="planning">
            <div className="portrait-section-title">
              <p className="eyebrow">03 · In den Entwurf übersetzen</p>
              <h2 className="portrait-compound-title">Planungs&shy;bausteine</h2>
            </div>
            <SpeciesPlanningBrowser plants={species.plants} habitats={species.habitats} />
          </section>}

          <section className="portrait-cta">
            <div>
              <p className="eyebrow">Weiter entdecken</p>
              <h2>Welche Arten teilen diesen Lebensraum?</h2>
            </div>
            <Link href="/species">Alle Arten ansehen <ArrowRight size={18} /></Link>
          </section>
        </article>
        <PublicFooter />
      </div>
    </main>
  );
}
