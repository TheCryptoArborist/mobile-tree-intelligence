export function Section({
  title,
  description,
  children
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-5 max-w-3xl">
        <h2 className="text-xl font-black uppercase tracking-normal text-civic-ink">
          {title}
        </h2>
        {description ? <p className="mt-2 text-sm leading-6 text-civic-muted">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}
