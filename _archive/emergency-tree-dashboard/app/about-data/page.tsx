import { DisclaimerPanel } from "@/components/hazard/DisclaimerPanel";
import { PageHeader } from "@/components/hazard/PageHeader";
import { Section } from "@/components/hazard/Section";
import { sourceUrls } from "@/lib/hazard/sourceUrls";

export const metadata = { title: "About The Data" };

const bullets = [
  "This is not an official City of Mobile website.",
  "This is not an official Alabama Power website.",
  "This is not an official NOAA, NWS, or NHC website.",
  "Data comes from publicly visible Mobile 311 records or uploaded public exports.",
  "Weather and hurricane information comes from official NOAA/NWS/NHC sources.",
  "Power outage data comes from Alabama Power if available, or fallback public outage data if Alabama Power map data cannot be reliably accessed.",
  "The site does not intentionally display citizen names, phone numbers, emails, complainant information, account numbers, or private customer data.",
  "Data may lag behind the official source systems and may be incomplete, duplicated, misclassified, or corrected later.",
  "311 is for non-emergency service requests. Emergencies should be reported to 911."
];

export default function AboutDataPage() {
  return (
    <>
      <PageHeader title="About the Data" subtitle="Source notes, privacy rules, limitations, and official links for the Mobile Tree Hazard Dashboard.">
        <DisclaimerPanel />
      </PageHeader>
      <Section title="Important Limits">
        <div className="grid gap-3">
          {bullets.map((bullet) => (
            <p key={bullet} className="rounded-md border border-civic-line bg-white p-4 text-sm leading-6 text-civic-muted">
              {bullet}
            </p>
          ))}
        </div>
      </Section>
      <Section title="Investigated Public Sources">
        <div className="grid gap-4 md:grid-cols-2">
          {[
            ["Mobile 311 public portal", sourceUrls.mobile311],
            ["NWS API documentation", "https://www.weather.gov/documentation/services-web-api"],
            ["NHC RSS feeds", "https://www.nhc.noaa.gov/aboutrss.shtml"],
            ["NHC Atlantic graphical outlook", sourceUrls.nhcGraphicalOutlook],
            ["NHC Atlantic outlook text", sourceUrls.nhcAtlanticOutlookText],
            ["NHC Atlantic tropical weather discussion", sourceUrls.nhcAtlanticDiscussion],
            ["NHC GIS products", sourceUrls.nhcGis],
            ["NWS Mobile/Pensacola HTI", sourceUrls.nwsMobileHti],
            ["Alabama Power outage map", sourceUrls.alabamaPowerMap],
            ["Alabama Power outage reporting", "https://customerservice2.southerncompany.com/Outages/Overview?mnuOpco=APC"],
            ["PowerOutage.us Alabama fallback", sourceUrls.powerOutageUsAlabama]
          ].map(([label, href]) => (
            <a key={href} href={href} className="rounded-md border border-civic-line bg-white p-4 text-sm font-medium text-canopy-800 hover:border-canopy-300 hover:bg-canopy-50">
              {label}
            </a>
          ))}
        </div>
      </Section>
      <Section title="Dispatch Audio Idea">
        <article className="rounded-md border border-civic-line bg-white p-5 text-sm leading-6 text-civic-muted">
          Public dispatch-audio AI summaries could be a future signal for tree-down incidents, but
          they should be clearly labeled as unofficial AI-derived text, stored only when legally and
          technically permitted, filtered for tree/downed-line keywords, and stripped of names,
          addresses, medical details, vehicle/person descriptions, and other sensitive incident
          details. They should never be merged into confirmed 311 counts without verification.
        </article>
      </Section>
    </>
  );
}
