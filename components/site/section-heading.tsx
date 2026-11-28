export function SectionHeading({ eyebrow, title, description }: { eyebrow?: string; title: string; description?: string }) {
  return (
    <div className="section-heading">
      {eyebrow ? <span className="section-eyebrow">{eyebrow}</span> : null}
      <h2>{title.split(" ").map((word, index) => {
        const accent = index === title.split(" ").length - 1;
        return <span className={accent ? "accent-word" : ""} key={`${word}-${index}`}>{word}{index < title.split(" ").length - 1 ? " " : ""}</span>;
      })}</h2>
      {description ? <p>{description}</p> : null}
      <span className="section-heading-rule" aria-hidden="true"><span /></span>
    </div>
  );
}
