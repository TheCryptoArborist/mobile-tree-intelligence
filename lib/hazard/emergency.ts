import type { Mobile311TreeRequest } from "@/lib/hazard/types";

const emergencyRequestTypes = new Set([
  "tree/limb down in street",
  "broken/hanging limb in right-of-way"
]);

export function isEmergencyTreeRequest(
  request: Pick<Mobile311TreeRequest, "requestType">
) {
  return emergencyRequestTypes.has(request.requestType.trim().toLowerCase());
}
