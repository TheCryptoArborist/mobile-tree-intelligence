const currentStateUrl =
  "https://kubra.io/stormcenter/api/v1/stormcenters/7636a60f-7b81-4fb0-a30d-ed79a8e271e7/views/c3471c92-6e1b-494b-a884-391139a2cc18/currentState";
const USER_AGENT =
  process.env.PUBLIC_DATA_USER_AGENT ??
  "MobileTreeHazardDashboard/0.1 (public outage investigation)";

async function getJson(url) {
  const response = await fetch(url, {
    headers: { accept: "application/json", "user-agent": USER_AGENT }
  });
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return response.json();
}

const state = await getJson(currentStateUrl);
const root = state.data?.interval_generation_data;
if (!root) throw new Error("Kubra currentState did not include interval_generation_data");

const summary = await getJson(`https://kubra.io/${root}/public/summary-1/data.json`);
const countyReport = await getJson(
  `https://kubra.io/${root}/public/reports/906492be-264f-4219-ad31-51e969248437_report.json`
);
const mobile = countyReport.file_data?.areas?.find((area) => area.name === "Mobile");

console.log(
  JSON.stringify(
    {
      currentStateUrl,
      dataRoot: root,
      summarySource: `https://kubra.io/${root}/public/summary-1/data.json`,
      countyReportSource: `https://kubra.io/${root}/public/reports/906492be-264f-4219-ad31-51e969248437_report.json`,
      statewideSummary: summary.summaryFileData,
      mobileCounty: mobile,
      privacy: "County reports are aggregate; no customer names, addresses, accounts, or phone numbers observed."
    },
    null,
    2
  )
);

