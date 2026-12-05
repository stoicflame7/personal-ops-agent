const REPO_URL = "https://github.com/stoicflame7/personal-ops-agent";

export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="skip-link" href="#ask">
        Skip to the chat
      </a>
      <div className="site-header-inner">
        <a className="brand" href="#top">
          Personal Ops Agent
        </a>
        <nav aria-label="Main">
          <ul className="nav-list">
            <li>
              <a href="#ask">Ask</a>
            </li>
            <li>
              <a href="#sources">What it checks</a>
            </li>
            <li>
              <a href="#how">How it works</a>
            </li>
            <li>
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}