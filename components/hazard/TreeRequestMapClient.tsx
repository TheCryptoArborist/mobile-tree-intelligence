"use client";

import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import { isEmergencyTreeRequest } from "@/lib/hazard/emergency";
import type { Mobile311TreeRequest } from "@/lib/hazard/types";

const center: [number, number] = [30.6954, -88.0399];

const statusColor = {
  EMERGENCY: "#b91c1c",
  NON_EMERGENCY: "#315f74",
  NEW: "#1B3B6A",
  OPEN: "#59802D",
  CLOSED: "#757575",
  PENDING: "#a06118",
  ASSIGNED: "#315f74",
  UNKNOWN: "#5f6f65"
};

export function TreeRequestMapClient({
  requests,
  heightClassName = "h-[520px]"
}: {
  requests: Mobile311TreeRequest[];
  heightClassName?: string;
}) {
  const mapped = requests.filter(
    (request) => typeof request.latitude === "number" && typeof request.longitude === "number"
  );

  return (
    <div className={`relative ${heightClassName} overflow-hidden rounded-md border border-civic-line bg-civic-field`}>
      <MapContainer center={center} zoom={11} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {mapped.map((request) => {
          const emergency = isEmergencyTreeRequest(request);
          const markerColor = emergency ? statusColor.EMERGENCY : statusColor.NON_EMERGENCY;

          return (
            <CircleMarker
              key={request.id}
              center={[request.latitude!, request.longitude!]}
              radius={emergency ? 11 : 8}
              pathOptions={{
                color: markerColor,
                fillColor: markerColor,
                fillOpacity: emergency ? 0.86 : 0.72,
                weight: emergency ? 3 : 2
              }}
            >
              <Popup>
                <div className="space-y-1 text-sm">
                  <p className="font-semibold">{request.sourceRequestId}</p>
                  <p className={emergency ? "font-semibold text-red-800" : "font-semibold text-civic-blue"}>
                    {request.requestType}
                  </p>
                  <p>{request.treeClassification}</p>
                  <p>Status: {request.status}</p>
                  <p>Submitted: {new Date(request.createdAt).toLocaleDateString("en-US")}</p>
                  <p>Days open: {request.daysOpen}</p>
                  <p>{request.publicLocation}</p>
                  {request.publicDescription ? <p>{request.publicDescription}</p> : null}
                  {request.sourceUrl ? (
                    <a href={request.sourceUrl} target="_blank" rel="noreferrer">
                      Open public 311 item
                    </a>
                  ) : null}
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
      <div className="pointer-events-none absolute left-3 top-3 z-[1000] max-w-[calc(100%-1.5rem)] rounded-md border border-civic-line bg-[#030712]/90 px-3 py-2 text-xs font-semibold text-civic-ink shadow-sm backdrop-blur sm:left-4 sm:top-4">
        <span className="text-canopy-500">{mapped.length}</span> mapped of{" "}
        <span className="text-civic-blue">{requests.length}</span> public tree requests
      </div>
      <div className="pointer-events-none absolute bottom-3 left-3 z-[1000] flex flex-wrap gap-2 rounded-md border border-civic-line bg-[#030712]/90 px-3 py-2 text-xs font-semibold text-civic-muted shadow-sm backdrop-blur sm:bottom-4 sm:left-4">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#b91c1c]" />
          Emergency
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#315f74]" />
          Other tree request
        </span>
      </div>
      {!mapped.length ? (
        <div className="pointer-events-none absolute left-4 top-4 z-[1000] max-w-sm rounded-md border border-civic-line bg-white/95 p-3 text-sm leading-5 text-civic-muted shadow-sm">
          No mappable coordinates are available yet for these live 311 rows. The table below still
          shows the public addresses.
        </div>
      ) : null}
    </div>
  );
}
