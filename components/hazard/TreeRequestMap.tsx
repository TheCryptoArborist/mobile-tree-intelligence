"use client";

import dynamic from "next/dynamic";
import type { Mobile311TreeRequest } from "@/lib/hazard/types";

const TreeRequestMapClient = dynamic(
  () => import("@/components/hazard/TreeRequestMapClient").then((mod) => mod.TreeRequestMapClient),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-[520px] place-items-center rounded-md border border-civic-line bg-civic-field text-sm text-civic-muted">
        Loading map
      </div>
    )
  }
);

export function TreeRequestMap({
  requests,
  heightClassName
}: {
  requests: Mobile311TreeRequest[];
  heightClassName?: string;
}) {
  return <TreeRequestMapClient requests={requests} heightClassName={heightClassName} />;
}
