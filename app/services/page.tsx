import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { services, serviceBlurbs, fullTagline } from "@/lib/content";
import { breadcrumbSchema, buildMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { photos, projectPhotos, photosByService } from "@/lib/media";
import PageHero from "@/components/ui/PageHero";
import { TextLink } from "@/components/ui/Button";

export const metadata: Metadata = buildMetadata({
  title: "Exterior Design Services in Greenville, NC — Yardie",
  description:
    "Yardie's exterior design disciplines — landscapes, hardscapes, masonry, lighting, and irrigation — under one studio in Greenville, NC.",
  path: "/services",
  keywords: [
    "exterior design services Greenville NC",
    "landscape design Eastern NC",
    "hardscape Greenville NC",
    "masonry contractor Greenville NC",
    "outdoor lighting Pitt County",
  ],
});

// Featured = the marquee disciplines that lead the page.
const featuredSlugs = ["landscapes", "patios-pavers", "fire-features"];

export default function ServicesPage() {
  const featured = featuredSlugs
    .map((slug) => services.find((s) => s.slug === slug))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const supporting = services.filter((s) => !featuredSlugs.includes(s.slug));

  const photoFor = (slug: string) =>
    photosByService[slug]?.[0] ?? photos.heroAman;

  return (
    <>
      <JsonLd
        id="breadcrumb"
        data={breadcrumbSchema([
          { name: "Home", href: "/" },
          { name: "Services", href: "/services" },
        ])}
      />
      <PageHero
        headline="Exterior design for"
        italicTail="Eastern North Carolina homes."
        intro="Most projects we draw involve some mix of these disciplines. We keep them under one roof so the lighting plan and the masonry plan and the planting plan answer to each other."
        image={photos.heroFlagstone}
      />

      {/* ── Quick index rail ── */}
      <section className="bg-cream border-b border-border sticky top-14 lg:top-[68px] z-30">
        <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <ul className="flex lg:flex-wrap lg:overflow-visible gap-x-1.5 gap-y-1 overflow-x-auto py-3 scrollbar-hide -mx-5 px-5 sm:mx-0 sm:px-0">
            {services.map((s, i) => (
              <li key={s.slug} className="flex-shrink-0">
                <a
                  href={`#${s.slug}`}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] text-clay hover:text-moss transition-colors whitespace-nowrap"
                >
                  <span className="font-mono text-[10px] text-clay/65">{String(i + 1).padStart(2, "0")}</span>
                  {s.shortName}
                </a>
              </li>
            ))}
          </ul>
          {/* Subtle scroll-fade cue on mobile/tablet where the rail scrolls horizontally */}
          <div
            aria-hidden
            className="lg:hidden pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-cream to-transparent"
          />
        </div>
      </section>

      {/* ── Featured: alternating editorial rows ── */}
      <section className="py-16 sm:py-24 lg:py-32 bg-cream">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <div className="mb-12 sm:mb-16 lg:mb-20 text-center lg:text-left">
            <h2 className="font-display text-[34px] sm:text-[44px] lg:text-[64px] text-bark leading-[1.04] tracking-tight font-light max-w-[20ch] mx-auto lg:mx-0">
              The three disciplines{" "}
              <span className="italic text-moss">we lead with.</span>
            </h2>
            <p className="mt-5 max-w-xl mx-auto lg:mx-0 text-[14.5px] sm:text-[15px] text-clay leading-relaxed">
              Landscape design, patios &amp; pavers, and fire features — the anchors that decide how a property lives. Every other discipline we draw builds out from there.
            </p>
          </div>

          <div className="space-y-14 sm:space-y-24 lg:space-y-40">
            {featured.map((service, i) => {
              const photo = photoFor(service.slug);
              const reversed = i % 2 === 1;
              return (
                <article
                  key={service.slug}
                  id={service.slug}
                  className="grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-16 items-center scroll-mt-36"
                >
                  <div className={`lg:col-span-7 relative aspect-[4/3] lg:aspect-[5/4] overflow-hidden bg-stone ${reversed ? "lg:col-start-6" : ""}`}>
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(min-width: 1024px) 58vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                  <div className={`lg:col-span-5 ${reversed ? "lg:col-start-1 lg:row-start-1" : ""}`}>
                    <h3 className="font-display text-[28px] sm:text-[36px] lg:text-[56px] text-bark leading-[1.04] tracking-tight font-light">
                      {service.name}
                    </h3>
                    <p className="mt-4 sm:mt-6 text-[15px] sm:text-[16px] lg:text-[17px] text-earth leading-relaxed max-w-md">
                      {serviceBlurbs[service.slug] ?? fullTagline(service)}
                    </p>
                    <div className="mt-6 sm:mt-9">
                      <TextLink href={`/services/${service.slug}`}>
                        Explore {service.shortName}
                      </TextLink>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Supporting services: editorial directory ── */}
      <section className="py-16 sm:py-24 lg:py-32 bg-cream-alt border-y border-border">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <div className="grid lg:grid-cols-12 gap-6 lg:gap-16 mb-10 sm:mb-14 lg:mb-16 text-center lg:text-left">
            <div className="lg:col-span-6">
              <h2 className="font-display text-[32px] sm:text-[40px] lg:text-[56px] text-bark leading-[1.06] tracking-tight font-light max-w-[18ch] mx-auto lg:mx-0">
                Everything else that{" "}
                <span className="italic text-moss">completes the property.</span>
              </h2>
            </div>
            <p className="lg:col-span-5 lg:col-start-8 text-[14.5px] sm:text-[16px] text-earth leading-relaxed self-end max-w-md mx-auto lg:mx-0">
              From outdoor kitchens, masonry, and pool surrounds to pergolas, lighting, and irrigation — every supporting discipline is designed and coordinated under one studio.
            </p>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 lg:gap-x-14 border-t border-border">
            {supporting.map((service) => {
              const photo = photoFor(service.slug);
              return (
                <li
                  key={service.slug}
                  id={service.slug}
                  className="border-b border-border scroll-mt-36"
                >
                  <Link
                    href={`/services/${service.slug}`}
                    className="group flex items-center gap-4 sm:gap-6 py-6 lg:py-7"
                  >
                    <div className="relative shrink-0 h-16 w-16 sm:h-20 sm:w-20 overflow-hidden bg-stone">
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        sizes="80px"
                        className="object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.06]"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-[22px] sm:text-[24px] lg:text-[28px] text-bark leading-[1.18] tracking-tight font-light group-hover:text-moss transition-colors">
                        {service.name}
                      </h3>
                      <p className="mt-1.5 text-[13.5px] sm:text-[14.5px] text-clay leading-relaxed line-clamp-2 max-w-prose">
                        {serviceBlurbs[service.slug] ?? fullTagline(service)}
                      </p>
                    </div>

                    <svg
                      className="shrink-0 h-3 w-3 ml-2 text-clay group-hover:text-moss group-hover:translate-x-1 transition-all"
                      fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                    </svg>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ── Closing photo + pull quote ── */}
      <section className="relative bg-cream">
        <div className="relative aspect-[4/3] sm:aspect-[16/7] lg:aspect-[21/9] overflow-hidden bg-stone">
          <Image
            src={projectPhotos.holton.elevation.src}
            alt={projectPhotos.holton.elevation.alt}
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bark/55 via-bark/15 to-transparent" />
          <div className="absolute inset-0 flex items-end">
            <div className="mx-auto max-w-[1400px] w-full px-5 sm:px-8 lg:px-12 py-10 lg:py-14">
              <p className="font-display italic text-[28px] sm:text-[36px] lg:text-[44px] text-cream leading-[1.15] tracking-tight max-w-[28ch]">
                Drawn before it&rsquo;s built. Built once. Looked after through every season after.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
