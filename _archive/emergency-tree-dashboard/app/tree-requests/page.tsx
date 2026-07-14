import { PageHeader } from "@/components/hazard/PageHeader";
import { Section } from "@/components/hazard/Section";
import { TreeRequestTable } from "@/components/hazard/TreeRequestTable";
import { getTreeDashboardData } from "@/lib/hazard/sourceAdapters";

export const metadata = { title: "Tree Request Table" };
export const dynamic = "force-dynamic";

export default async function TreeRequestsPage() {
  const data = await getTreeDashboardData();

  return (
    <>
      <PageHeader
        title="Tree Request Table"
        subtitle="Public Mobile 311 tree-hazard rows fetched server-side. Reporter names and contact details are not displayed."
      />
      <Section title="Tree-Related 311 Records">
        <TreeRequestTable requests={data.requests} />
      </Section>
    </>
  );
}
