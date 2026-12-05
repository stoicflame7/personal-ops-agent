import { Chat } from "./components/Chat";
import { Flow } from "./components/Flow";
import { ScrollEffects } from "./components/ScrollEffects";
import { SiteFooter } from "./components/SiteFooter";
import { SiteHeader } from "./components/SiteHeader";
import { Sources } from "./components/Sources";

const CONNECTED = ["Notes", "GitHub", "Expenses"];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="top">
        <section className="hero">
          <div className="hero-light" aria-hidden="true" />
          <div className="hero-inner">
            <h1 className="title">
              Ask in plain English. Get answers from your own data.
            </h1>
            <p className="lede">
              Your notes, GitHub repos and expenses, checked by an AI that can
              read them but can never change them.
            </p>

            <div id="ask" className="panel">
              <div className="panel-bar">
                <span className="panel-label">Connected</span>
                <ul className="panel-sources">
                  {CONNECTED.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
                <span className="panel-mode">Read-only</span>
              </div>
              <div className="panel-body">
                <Chat />
              </div>
            </div>
          </div>
        </section>
        <Sources />
        <Flow />
      </main>
      <SiteFooter />
      <ScrollEffects />
    </>
  );
}