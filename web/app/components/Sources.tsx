const SOURCES = [
  {
    name: "Your notes",
    detail:
      "Markdown files in the notes folder. It finds the passages that match your words.",
    example: "What did I write about normalization?",
    tool: "search_notes",
  },
  {
    name: "GitHub",
    detail: "Your public repositories: language, stars and last update.",
    example: "Which of my repos has no description?",
    tool: "github_repos",
  },
  {
    name: "Expenses",
    detail: "A Postgres table of what you spent, by category and date.",
    example: "What did I spend on transport in November?",
    tool: "query_expenses",
  },
];

export function Sources() {
  return (
    <section id="sources" className="section">
      <div className="section-inner reveal">
        <h2 className="section-title">What it checks</h2>
        <p className="section-lede">
          Three tools, each with one job. The AI can read your data through
          them, but it cannot change anything.
        </p>
        <dl className="ledger">
          {SOURCES.map((s) => (
            <div className="ledger-row" key={s.tool}>
              <dt>{s.name}</dt>
              <dd>
                <span className="ledger-detail">{s.detail}</span>
                <span className="ledger-example">Try: “{s.example}”</span>
                <code className="ledger-tool">{s.tool}</code>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}