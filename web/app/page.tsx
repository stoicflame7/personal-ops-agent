"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

type Data = { answer: string; tools_used: string[]; sources: string[] };
type Item =
  | { kind: "q"; text: string }
  | { kind: "a"; data: Data }
  | { kind: "err"; text: string; question: string };

const STARTERS = [
  "How much did I spend on food this month?",
  "What did I write about indexing?",
  "Which of my GitHub repos was updated last?",
];

export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (items.length > 0 || loading) {
      endRef.current?.scrollIntoView({ block: "end" });
    }
  }, [items, loading]);

  async function ask(question: string) {
    const q = question.trim();
    if (!q || loading) return;
    setItems((prev) => [...prev, { kind: "q", text: q }]);
    setText("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const json = await res.json();
      if (json.ok) {
        setItems((prev) => [...prev, { kind: "a", data: json.data }]);
      } else {
        setItems((prev) => [
          ...prev,
          {
            kind: "err",
            text: json.error ?? "Something went wrong. Try again.",
            question: q,
          },
        ]);
      }
    } catch {
      setItems((prev) => [
        ...prev,
        {
          kind: "err",
          text: "Can't reach the server. Check your connection and try again.",
          question: q,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    ask(text);
  }

  return (
    <>
      <main className="shell">
        <h1 className="title">Personal Ops Agent</h1>
        <p className="lede">
          Ask in plain English. It looks through your notes, your GitHub repos
          and your expenses before it answers.
        </p>

        {items.length === 0 && (
          <ul className="starters">
            {STARTERS.map((s) => (
              <li key={s}>
                <button className="starter" onClick={() => ask(s)}>
                  {s}
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="thread" aria-live="polite">
          {items.map((item, i) => {
            if (item.kind === "q") {
              return (
                <p className="q" key={i}>
                  {item.text}
                </p>
              );
            }
            if (item.kind === "a") {
              return (
                <div className="a" key={i}>
                  <p>{item.data.answer}</p>
                  <p className="trace">
                    {item.data.sources.length > 0
                      ? `Checked: ${item.data.sources.join(", ")}`
                      : "Answered without looking anything up."}
                  </p>
                </div>
              );
            }
            return (
              <div className="err" key={i}>
                <p>{item.text}</p>
                <button
                  className="retry"
                  onClick={() => ask(item.question)}
                  disabled={loading}
                >
                  Try again
                </button>
              </div>
            );
          })}
          {loading && <div className="pending">Looking through your data…</div>}
          <div ref={endRef} />
        </div>
      </main>

      <div className="composer">
        <form onSubmit={onSubmit}>
          <input
            aria-label="Your question"
            placeholder="e.g. How much did I spend on food this month?"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={500}
          />
          <button className="ask" type="submit" disabled={loading || !text.trim()}>
            Ask
          </button>
        </form>
      </div>
    </>
  );
}