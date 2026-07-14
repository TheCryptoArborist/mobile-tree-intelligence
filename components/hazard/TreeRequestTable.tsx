import type { Mobile311TreeRequest } from "@/lib/hazard/types";
import { isEmergencyTreeRequest } from "@/lib/hazard/emergency";

export function TreeRequestTable({
  requests,
  compact = false
}: {
  requests: Mobile311TreeRequest[];
  compact?: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-md border border-civic-line bg-[#071021]">
      <div className="grid gap-3 p-3 md:hidden">
        {requests.map((request) => {
          const emergency = isEmergencyTreeRequest(request);

          return (
            <article
              key={request.id}
              className={`rounded-md border p-3 ${
                emergency
                  ? "border-red-400/45 bg-red-500/12"
                  : "border-cyan-300/20 bg-[#061827]"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase text-civic-muted">
                    {request.sourceRequestId}
                  </p>
                  <h4
                    className={`mt-1 text-sm font-semibold leading-5 ${
                      emergency ? "text-red-200" : "text-white"
                    }`}
                  >
                    {request.requestType}
                  </h4>
                </div>
                <span
                  className={
                    emergency
                      ? "rounded-md border border-red-400/45 bg-red-500/12 px-2 py-1 text-xs font-semibold text-red-200"
                      : "rounded-md border border-cyan-300/20 bg-[#061827] px-2 py-1 text-xs font-semibold text-cyan-200"
                  }
                >
                  {request.status}
                </span>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-2 text-xs leading-5 text-civic-muted">
                <div>
                  <dt className="font-semibold text-white">Submitted</dt>
                  <dd>
                    {new Date(request.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric"
                    })}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-white">Days open</dt>
                  <dd>{request.daysOpen}</dd>
                </div>
              </dl>

              <p className="mt-3 text-sm leading-6 text-civic-muted">
                <span className="font-semibold text-white">
                  {compact ? "Address / location: " : "General location: "}
                </span>
                {request.publicLocation}
              </p>
              <p className="mt-2 text-sm leading-6 text-civic-muted">
                <span className="font-semibold text-white">Classification: </span>
                {request.treeClassification}
              </p>
              {request.publicDescription ? (
                <p className="mt-2 text-sm leading-6 text-civic-muted">
                  <span className="font-semibold text-white">Description: </span>
                  {request.publicDescription}
                </p>
              ) : null}
            </article>
          );
        })}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-civic-line text-left text-sm">
          <thead className="bg-[#061827] text-xs uppercase text-civic-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Request ID</th>
              <th className="px-4 py-3 font-semibold">Type</th>
              <th className="px-4 py-3 font-semibold">Classification</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Submitted</th>
              <th className="px-4 py-3 font-semibold">Days open</th>
              <th className="px-4 py-3 font-semibold">
                {compact ? "Address / location" : "General location"}
              </th>
              <th className="px-4 py-3 font-semibold">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-civic-line">
            {requests.map((request) => {
              const emergency = isEmergencyTreeRequest(request);

              return (
                <tr
                  key={request.id}
                  className={emergency ? "align-top bg-red-500/10" : "align-top"}
                >
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-white">
                    {request.sourceRequestId}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        emergency
                          ? "rounded-md border border-red-400/45 bg-red-500/12 px-2 py-1 text-xs font-semibold text-red-200"
                          : "text-white"
                      }
                    >
                      {request.requestType}
                    </span>
                  </td>
                  <td className={emergency ? "px-4 py-3 font-medium text-red-200" : "px-4 py-3 text-civic-muted"}>
                    {request.treeClassification}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        emergency
                          ? "rounded-md border border-red-400/45 bg-red-500/12 px-2 py-1 text-xs font-semibold text-red-200"
                          : "rounded-md border border-cyan-300/20 bg-[#061827] px-2 py-1 text-xs font-semibold text-cyan-200"
                      }
                    >
                      {request.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-civic-muted">
                    {new Date(request.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric"
                    })}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-civic-muted">{request.daysOpen}</td>
                  <td className="px-4 py-3 text-civic-muted">{request.publicLocation}</td>
                  <td className="max-w-sm px-4 py-3 text-civic-muted">
                    {request.publicDescription ?? "Not provided in public row"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
