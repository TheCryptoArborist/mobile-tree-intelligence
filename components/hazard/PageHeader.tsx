import { TreeVerifiedLogo } from "@/components/ConsultBranding";

export function PageHeader({
  title,
  subtitle,
  children
}: {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="border-b border-emerald-950/10 bg-[#f9fbf4]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-2xl font-black uppercase leading-none tracking-[0.08em] text-emerald-950">
              Consult Request
            </p>
            <p className="mt-2 text-base font-black text-stone-900">Peter Toler</p>
            <p className="text-sm font-bold text-stone-600">
              ISA Certified Consulting Arborist
            </p>
          </div>
          <TreeVerifiedLogo />
        </div>
        <div className="max-w-4xl">
          <h1 className="text-3xl font-black tracking-normal text-emerald-950 sm:text-4xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-3 max-w-3xl text-base leading-7 text-stone-700">{subtitle}</p>
          ) : null}
        </div>
        {children ? <div className="mt-5">{children}</div> : null}
      </div>
    </header>
  );
}
