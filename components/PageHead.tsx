export default function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <section className="band band-dark page-head">
      <div className="container">
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
    </section>
  );
}
