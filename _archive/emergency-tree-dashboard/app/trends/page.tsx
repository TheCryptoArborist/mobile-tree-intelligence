import { PageHeader } from "@/components/hazard/PageHeader";
import { Section } from "@/components/hazard/Section";
import { SimpleBarChart } from "@/components/hazard/SimpleBarChart";
import { TrendSparkline } from "@/components/hazard/TrendSparkline";
import { TreeRequestTable } from "@/components/hazard/TreeRequestTable";
import { getTreeDashboardData } from "@/lib/hazard/sourceAdapters";

export const metadata = { title: "Trends" };
export const dynamic = "force-dynamic";

export default async function TrendsPage() {
  const data = await getTreeDashboardData();
  const longestOpen = [...data.requests].sort((a, b) => b.daysOpen - a.daysOpen).slice(0, 4);

  return (
    <>
      <PageHeader
        title="Trends"
        subtitle="Trend and analytics views for tree-related 311 records, outage counts, wind context, and storm response indicators."
      />
      <Section title="Monthly Trend">
        <TrendSparkline data={data.trends.byMonth} />
      </Section>
      <Section title="Breakdowns">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-md border border-civic-line bg-white p-5">
            <h3 className="mb-4 font-semibold text-civic-ink">Open vs closed</h3>
            <SimpleBarChart data={data.trends.openVsClosed} />
          </div>
          <div className="rounded-md border border-civic-line bg-white p-5">
            <h3 className="mb-4 font-semibold text-civic-ink">Reports by type</h3>
            <SimpleBarChart data={data.trends.byType} />
          </div>
          <div className="rounded-md border border-civic-line bg-white p-5">
            <h3 className="mb-4 font-semibold text-civic-ink">Road-blocking over time</h3>
            <SimpleBarChart data={data.trends.roadBlockingOverTime} />
          </div>
        </div>
      </Section>
      <Section title="Longest Open Tree-Related Requests">
        <TreeRequestTable requests={longestOpen} />
      </Section>
    </>
  );
}
