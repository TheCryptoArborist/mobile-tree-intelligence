# Source Investigation

Last checked: June 19, 2026.

## Mobile 311

The public portal at `https://cityofmobile.public.311service.com/` is a Nexgen 311 JavaScript app.

Usable public endpoints found:

- `GET /api/lookups/validate-host/cityofmobile.public.311service.com`
- `GET /api/lookups/sr-statuses`
- `GET /api/lookups/sr-types`
- `GET /api/lookups/sr-types/{parentId}/hierarchy`
- `POST /api/service-requests/list?searchTerm=`
- `POST /api/service-requests/map-pins?searchTerm=`
- `GET /api/service-requests/{id}`
- `GET /api/service-requests/{id}/marker-detail`

Tree-related subtype IDs under `Trees/Grass/Yards`:

- `532` Tree Blocking Sign
- `537` Lack of Tree Permit Suspect
- `538` Other Tree Issue
- `539` Stump on Private Property
- `540` Stump Present
- `541` Tree Down on Private Property
- `542` Tree/Limb Down in Street
- `543` Broken/Hanging Limb in Right-of-Way
- `544` Tree Issue Near Street
- `545` Tree or Root Damaged by Construction
- `546` Planting Near Street

Authentication was not required for the public lookup, list, map-pin, detail, or marker-detail checks.

Privacy concerns:

- The list and detail endpoints can return `ReportedBy`, including names when the source record is not anonymous.
- The detail endpoint can return free-text descriptions and custom attribute values.
- Exact street addresses and coordinates can be available.

Implementation rule:

- Do not store or display `ReportedBy`.
- Do not publish private contact fields.
- Treat descriptions and custom attributes as sensitive unless reviewed or redacted.
- Prefer generalized locations and rounded coordinates in public UI.

Scheduled refresh feasibility:

- Feasible from a server-side job with small page sizes, subtype filters, public-only `HideFromPublic = false` filter, backoff, and cache/Supabase persistence.
- Do not make every visitor browser call the 311 portal.

## Alabama Power

The outage map at `https://outagemap.alabamapower.com/` is a Kubra Storm Center app.

Public bootstrap config found:

- Host: `https://kubra.io`
- Instance ID: `7636a60f-7b81-4fb0-a30d-ed79a8e271e7`
- View ID: `c3471c92-6e1b-494b-a884-391139a2cc18`

Usable public endpoints found:

- `GET https://kubra.io/stormcenter/api/v1/stormcenters/7636a60f-7b81-4fb0-a30d-ed79a8e271e7/views/c3471c92-6e1b-494b-a884-391139a2cc18/currentState`
- `GET https://kubra.io/stormcenter/api/v1/stormcenters/{instanceId}/views/{viewId}/configuration/{deploymentId}?preview=false`
- `GET https://kubra.io/{dataRoot}/public/summary-1/data.json`
- `GET https://kubra.io/{dataRoot}/public/reports/906492be-264f-4219-ad31-51e969248437_report.json`

The county report can be filtered to the `Mobile` county row. The row observed in the investigation included aggregate customers out, customers served/tracked, outage percentage, ETR, outage count, and map bounds.

Authentication was not required for the public current-state, configuration, summary, or county-report checks.

Privacy concerns:

- County-level report data is aggregate.
- No customer names, addresses, account numbers, phone numbers, or account-level outage reports were observed in the county report.

Scheduled refresh feasibility:

- Feasible from a server-side scheduled job that resolves `currentState`, then reads the current data root and county report.
- A 15-minute refresh during hurricane season is technically reasonable only if usage remains permitted and light.

Fallbacks:

- If the public Kubra endpoints fail or terms change, show official Alabama Power links and optionally use permitted PowerOutage.us API/CSV data.

## NOAA / NWS / NHC

Official public sources:

- NWS API documentation: `https://www.weather.gov/documentation/services-web-api`
- Active Mobile County alerts: `https://api.weather.gov/alerts/active?zone=ALC097`
- Mobile point lookup: `https://api.weather.gov/points/30.6954,-88.0399`
- NHC Atlantic RSS: `https://www.nhc.noaa.gov/index-at.xml`
- NHC GIS products: `https://www.nhc.noaa.gov/gis/`
- NWS Mobile/Pensacola HTI: `https://www.weather.gov/mob/hti`

NWS requires a User-Agent header. No API key was required during the investigation.

## Dispatch Audio Idea

Public dispatch-audio AI summaries could be useful for tree-down detection, but they should remain a separate future source. They should be labeled as unofficial AI-generated text, not official reports, and should never publish private incident details. A safe implementation would store only coarse time, generalized area, confidence, and tree/downed-line category after privacy filtering.

