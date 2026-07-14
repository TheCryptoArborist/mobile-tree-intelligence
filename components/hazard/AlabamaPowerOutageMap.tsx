import { ExternalLink, Power } from "lucide-react";
import { sourceUrls } from "@/lib/hazard/sourceUrls";

export function AlabamaPowerOutageMap({
  heightClassName = "h-[420px] sm:h-[500px]"
}: {
  heightClassName?: string;
}) {
  return (
    <section className="overflow-hidden rounded-md border border-purple-400/35 bg-[#071021]/90 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-civic-line bg-[#061827] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-md border border-amber-300/40 bg-amber-400/10 text-civic-warning">
            <Power size={16} aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-white">
              Alabama Power outage map
            </h3>
            <p className="text-xs leading-5 text-civic-muted">
              Official Alabama Power map embedded when the utility site allows it.
            </p>
          </div>
        </div>
        <a
          href={sourceUrls.alabamaPowerMap}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md border border-cyan-300/30 bg-[#071021] px-3 py-2 text-sm font-semibold text-cyan-200 transition hover:border-cyan-200 hover:bg-[#09243a]"
        >
          Open official map
          <ExternalLink size={15} aria-hidden="true" />
        </a>
      </div>
      <div className={`relative ${heightClassName} bg-[#030611]`}>
        <iframe
          title="Alabama Power outage map"
          src={sourceUrls.alabamaPowerMap}
          className="h-full w-full border-0"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <p className="border-t border-civic-line px-4 py-3 text-xs leading-5 text-civic-muted">
        If the embedded map asks for access or stays blank, use the official-map button above.
        This dashboard does not report outages to Alabama Power.
      </p>
    </section>
  );
}
