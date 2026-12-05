const STEPS = [
  {
    title: "You ask",
    text: "Type a question in plain English.",
  },
  {
    title: "The AI picks a tool",
    text: "It asks the MCP server to run the tool that fits the question.",
  },
  {
    title: "The tool reads your data",
    text: "Notes, GitHub or the expenses database. Nothing is changed.",
  },
  {
    title: "A checked answer comes back",
    text: "The reply must match a fixed JSON shape. If the AI is slow or unavailable, you get a clear message instead of a crash.",
  },
];

const SAMPLE = `{
  "answer": "You spent ₹490 on food this month across 3 transactions.",
  "tools_used": ["query_expenses"],
  "sources": ["expenses database"]
}`;

export function Flow() {
  return (
    <section id="how" className="section">
      <div className="section-inner reveal">
        <h2 className="section-title">How an answer is made</h2>
        <div className="flow">
          <ol className="flow-steps">
            {STEPS.map((s) => (
              <li key={s.title}>
                <strong>{s.title}</strong>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
          <figure className="flow-sample">
            <figcaption>Example response from the API</figcaption>
            <pre>
              <code>{SAMPLE}</code>
            </pre>
          </figure>
        </div>
      </div>
    </section>
  );
}