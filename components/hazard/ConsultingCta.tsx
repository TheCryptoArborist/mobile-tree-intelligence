import { CheckCircle2 } from "lucide-react";
import {
  consultationMailto,
  reportVerificationPath,
  TreeVerifiedLogo,
  VerifyReportButton
} from "@/components/ConsultBranding";

const services = [
  "Professional tree assessments",
  "Tree risk evaluations",
  "Tree health evaluations",
  "Development and permit consulting",
  "Storm damage assessments",
  "Expert recommendations"
];

export function ConsultingCta() {
  const assessmentRequestHref =
    process.env.NEXT_PUBLIC_TREE_ASSESSMENT_URL ?? consultationMailto;

  return (
    <section className="rounded-md border border-emerald-950/10 bg-white p-4 shadow-[0_18px_42px_rgba(25,50,35,0.08)] sm:p-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,0.42fr)] lg:items-center">
        <div className="min-w-0">
          <TreeVerifiedLogo className="mb-4" />
          <h2 className="text-2xl font-black uppercase leading-tight text-emerald-950 sm:text-3xl">
            Consult Request
          </h2>
          <p className="mt-2 text-lg font-black text-stone-900">Peter Toler</p>
          <p className="text-sm font-bold text-stone-600">
            ISA Certified Consulting Arborist
          </p>
          <div className="mt-4 max-w-4xl space-y-3 text-sm leading-6 text-stone-700 sm:text-base sm:leading-7">
            <p>
              Request a professional tree consultation for risk, health, storm damage,
              development, permit, insurance, HOA, municipal, legal, or commercial property
              decisions.
            </p>
            <p>
              TREE Verified supports secure report verification and timestamped consultation
              records. It is optional, and cryptocurrency knowledge is not required.
            </p>
          </div>
        </div>

        <div className="rounded-md border border-emerald-950/10 bg-[#f7f8f0] p-3 sm:p-4">
          <ul className="grid gap-2 text-sm leading-5 text-stone-700">
            {services.map((service) => (
              <li key={service} className="flex gap-2">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-800" aria-hidden="true" />
                <span>{service}</span>
              </li>
            ))}
          </ul>
          <a
            href={assessmentRequestHref}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-800 px-4 py-2.5 text-sm font-black text-white shadow-[0_14px_30px_rgba(6,78,59,0.18)] transition hover:bg-emerald-900 focus-ring"
          >
            Request Consultation
          </a>
          <VerifyReportButton href={reportVerificationPath} className="mt-3 w-full bg-white" />
        </div>
      </div>
    </section>
  );
}
