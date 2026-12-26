/** Text whose letters puff up like dough once their scene has begun. */
export function Risen({ children }: { children: string }) {
  let n = 0;
  return (
    <>
      <span className="sr-only">{children}</span>
      <span className="risen" aria-hidden>
        {children.split(" ").map((word, w) => (
          <span key={w} style={{ marginRight: w < children.split(" ").length - 1 ? "0.24em" : 0 }}>
            {[...word].map((ch, i) => (
              <i key={i} style={{ "--i": n++ } as React.CSSProperties}>
                {ch}
              </i>
            ))}
          </span>
        ))}
      </span>
    </>
  );
}
