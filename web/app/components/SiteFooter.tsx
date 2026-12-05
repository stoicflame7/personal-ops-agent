const REPO_URL = "https://github.com/stoicflame7/personal-ops-agent";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <p>Built by Rohan with Next.js, an MCP server, Postgres and Gemini.</p>
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
          Source code on GitHub
        </a>
      </div>
    </footer>
  );
}