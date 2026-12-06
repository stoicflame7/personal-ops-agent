const REPO_URL = "https://github.com/stoicflame7/personal-ops-agent";
const NOTES_URL = `${REPO_URL}/blob/main/AI_NOTES.md`;

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <p>Built by Rohan with Next.js, an MCP server, Postgres and Gemini.</p>
        <div style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap" }}>
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            Source code on GitHub
          </a>
          <a href={NOTES_URL} target="_blank" rel="noopener noreferrer">
            What the AI wrote and what I fixed
          </a>
        </div>
      </div>
    </footer>
  );
}