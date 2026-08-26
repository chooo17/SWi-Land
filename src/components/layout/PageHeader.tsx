export default function PageHeader({
  label,
  title,
  intro,
}: {
  label: string;
  title: string;
  intro?: string;
}) {
  return (
    <section className="shell pt-[max(7rem,18svh)] pb-[clamp(2.5rem,7svh,6rem)]">
      <p data-reveal="div" className="t-meta text-muted">
        {label}
      </p>
      <h1 data-reveal="text" className="t-display mt-6">
        {title}
      </h1>
      {intro ? (
        <p data-reveal="text" className="t-body mt-10 max-w-prose text-muted-strong">
          {intro}
        </p>
      ) : null}
    </section>
  );
}
