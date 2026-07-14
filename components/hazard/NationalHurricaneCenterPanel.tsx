import {
  AlertTriangle,
  CloudSun,
  ExternalLink,
  Map,
  ShieldCheck,
  Waves,
  Wind
} from "lucide-react";
import { sourceUrls } from "@/lib/hazard/sourceUrls";
import type { TropicalSystem } from "@/lib/hazard/types";

type OfficialLink = {
  label: string;
  href: string;
};

type OfficialCategory = {
  title: string;
  description: string;
  icon: typeof CloudSun;
  links: OfficialLink[];
};

const officialCategories: OfficialCategory[] = [
  {
    title: "Atlantic and Gulf tropical outlook",
    description:
      "Use this for the basin-wide map that shows whether tropical development areas are present over the Atlantic, Caribbean, and Gulf.",
    icon: Map,
    links: [
      { label: "Interactive NHC outlook", href: sourceUrls.nhcGraphicalOutlook },
      { label: "Atlantic 7-day outlook image", href: sourceUrls.nhcAtlantic7DayOutlookImage },
      { label: "Atlantic outlook text", href: sourceUrls.nhcAtlanticOutlookText }
    ]
  },
  {
    title: "Active storm tracks, cones, and watches",
    description:
      "Use this when a named storm or depression exists and people need cones, track advisories, wind fields, or watches and warnings.",
    icon: AlertTriangle,
    links: [
      { label: "NHC active tropical cyclones", href: sourceUrls.nhcTropicalCycloneProducts },
      { label: "NHC GIS products", href: sourceUrls.nhcGis },
      { label: "NHC RSS feed", href: sourceUrls.nhcAtlanticRss }
    ]
  },
  {
    title: "Mobile area local impacts",
    description:
      "Use this for local wind, rain, surge, and impact language from the National Weather Service office serving Mobile.",
    icon: Wind,
    links: [
      { label: "NWS Mobile/Pensacola office", href: sourceUrls.nwsMobileOffice },
      { label: "NWS Mobile HTI graphics", href: sourceUrls.nwsMobileHti },
      { label: "Mobile County active alerts API", href: sourceUrls.nwsAlerts }
    ]
  },
  {
    title: "Marine and Gulf conditions",
    description:
      "Use this for the broader Atlantic, Caribbean, and Gulf marine discussion when conditions are developing offshore.",
    icon: Waves,
    links: [
      { label: "Atlantic tropical weather discussion", href: sourceUrls.nhcAtlanticDiscussion },
      { label: "NHC marine products", href: sourceUrls.nhcMarineProducts }
    ]
  },
  {
    title: "Preparedness and hurricane safety",
    description:
      "Use this for public safety preparation, hazard explanations, and official readiness material.",
    icon: ShieldCheck,
    links: [
      { label: "NHC preparedness", href: sourceUrls.nhcPreparedness },
      { label: "NWS hurricane safety", href: sourceUrls.nwsHurricaneSafety }
    ]
  }
];

function formatAdvisoryTime(value?: string) {
  if (!value) return "Time not listed";
  const timestamp = new Date(value);
  if (Number.isNaN(timestamp.getTime())) return "Time not listed";
  return timestamp.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

function OfficialSourceLink({ link }: { link: OfficialLink }) {
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 rounded-md border border-cyan-300/30 bg-[#061827] px-3 py-2 text-sm font-semibold text-cyan-200 transition hover:border-cyan-200 hover:bg-[#09243a]"
    >
      {link.label}
      <ExternalLink size={14} aria-hidden="true" />
    </a>
  );
}

export function NationalHurricaneCenterPanel({
  systems,
  heightClassName = "h-[420px] sm:h-[500px]"
}: {
  systems: TropicalSystem[];
  heightClassName?: string;
}) {
  const visibleSystems = systems.slice(0, 4);

  return (
    <section className="overflow-hidden rounded-md border border-purple-400/35 bg-[#071021]/90 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-civic-line bg-[#061827] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-md border border-cyan-300/30 bg-[#071021] text-cyan-200">
            <CloudSun size={16} aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-white">
              National Hurricane Center Atlantic outlook
            </h3>
            <p className="text-xs leading-5 text-civic-muted">
              Official NHC Atlantic, Caribbean, and Gulf tropical development map.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <OfficialSourceLink
            link={{ label: "Open NHC outlook", href: sourceUrls.nhcGraphicalOutlook }}
          />
          <OfficialSourceLink
            link={{ label: "NHC GIS", href: sourceUrls.nhcGis }}
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.65fr)]">
        <div className="border-b border-civic-line lg:border-b-0 lg:border-r">
          <div className={`${heightClassName} bg-[#030611]`}>
            <img
              src={sourceUrls.nhcAtlantic7DayOutlookImage}
              alt="National Hurricane Center seven-day graphical tropical weather outlook map for the Atlantic, Caribbean Sea, and Gulf of Mexico"
              className="h-full w-full object-contain"
              loading="lazy"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-civic-line px-4 py-3 text-xs leading-5 text-civic-muted">
            <span>Showing the official NHC 7-day Atlantic graphical tropical weather outlook.</span>
            <a
              href={sourceUrls.nhcAtlantic2DayOutlookImage}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-canopy-500 hover:underline"
            >
              View 2-day image
            </a>
          </div>
        </div>

        <aside className="space-y-3 bg-[#071021] p-4">
          <div>
            <p className="text-sm font-semibold text-white">Latest NHC feed data</p>
            <p className="mt-1 text-xs leading-5 text-civic-muted">
              Pulled from the official Atlantic RSS feed when reachable.
            </p>
          </div>
          <div className="max-h-[360px] space-y-3 overflow-y-auto pr-1">
            {visibleSystems.length ? (
              visibleSystems.map((system) => (
                <article
                  key={system.id}
                  className="rounded-md border border-cyan-300/20 bg-[#061827] p-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h4 className="text-sm font-semibold text-white">
                      {system.stormName}
                    </h4>
                    <span className="rounded-md border border-cyan-300/30 bg-[#071021] px-2 py-1 text-[11px] font-semibold uppercase text-cyan-200">
                      {system.classification ?? "NHC"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-medium uppercase text-civic-muted">
                    {formatAdvisoryTime(system.advisoryTime)}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-civic-muted">
                    {system.summary ?? "No summary available from the feed item."}
                  </p>
                  <a
                    href={system.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-canopy-500 hover:underline"
                  >
                    Official NHC item
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </article>
              ))
            ) : (
              <p className="rounded-md border border-civic-line bg-[#061827] p-3 text-sm leading-6 text-civic-muted">
                No active NHC Atlantic feed items returned. Use the official outlook and active
                cyclone links for the latest source view.
              </p>
            )}
          </div>
        </aside>
      </div>

      <div className="border-t border-civic-line bg-[#071021] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-semibold text-white">
              Official tropical information categories
            </h4>
            <p className="mt-1 text-xs leading-5 text-civic-muted">
              Expand the category that matches what people need to know.
            </p>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {officialCategories.map((category, index) => {
            const Icon = category.icon;

            return (
              <details
                key={category.title}
                className="rounded-md border border-cyan-300/20 bg-[#061827]"
                open={index === 0}
              >
                <summary className="cursor-pointer list-none px-4 py-3 marker:hidden">
                  <span className="flex items-center gap-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-md border border-canopy-400/25 bg-canopy-50/50 text-canopy-500">
                      <Icon size={16} aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-white">
                        {category.title}
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-civic-muted">
                        {category.description}
                      </span>
                    </span>
                  </span>
                </summary>
                <div className="flex flex-wrap gap-2 border-t border-civic-line bg-[#071021] px-4 py-3">
                  {category.links.map((link) => (
                    <OfficialSourceLink key={link.href} link={link} />
                  ))}
                </div>
              </details>
            );
          })}
        </div>
      </div>
    </section>
  );
}
