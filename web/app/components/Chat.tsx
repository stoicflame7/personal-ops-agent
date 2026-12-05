"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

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

// Turns the AI's plain text into paragraphs and real bullet lists
function AnswerText({ text }: { text: string }) {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const blocks: ReactNode[] = [];
  let bullets: string[] = [];

  const flush = () => {
    if (bullets.length === 0) return;
    blocks.push(
      <ul className="answer-list" key={`list-${blocks.length}`}>
        {bullets.map((b, i) => (
          <li key={i}>{b}</li>
        ))}
      </ul>
    );
    bullets = [];
  };

  for (const line of lines) {
    const match = /^[*-]\s+(.*)$/.exec(line);
    if (match) {
      bullets.push(match[1].replace(/\*\*/g, ""));
    } else {
      flush();
      blocks.push(<p key={`p-${blocks.length}`}>{line.replace(/\*\*/g, "")}</p>);
    }
  }
  flush();

  return <>{blocks}</>;
}

export function Chat() {
  const [items, setItems] = useState<Item[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (items.length > 0 || loading) {
      endRef.current?.scrollIntoView({ block: "nearest" });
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
    <div className="chat">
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
                <AnswerText text={item.data.answer} />
                {item.data.sources.length > 0 ? (
                  <ul className="tags" aria-label="Sources checked">
                    <li className="tags-label">Checked</li>
                    {item.data.sources.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="trace">Answered without looking anything up.</p>
                )}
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
        {loading && (
          <div className="pending">
            <span className="orb" aria-hidden="true" />
            Looking through your data…
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form className="chat-form" onSubmit={onSubmit}>
        <input
          aria-label="Your question"
          placeholder="Ask about your notes, repos or expenses"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
        />
        <button className="ask" type="submit" disabled={loading || !text.trim()}>
          Ask
        </button>
      </form>
    </div>
  );
}