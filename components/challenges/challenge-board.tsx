"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { applyRule, iterate } from "@/lib/collatz/sequence";
import { useChallengeProgress } from "@/lib/store/challenges";

type Challenge = {
  id: string;
  title: string;
  prompt: string;
  kind: "input" | "choice";
  options?: { id: string; label: string }[];
};

const CHALLENGES: Challenge[] = [
  {
    id: "next-12",
    kind: "input",
    title: "Predict the next number",
    prompt: "12 is even. What is the next term?",
  },
  {
    id: "stop-7",
    kind: "input",
    title: "Guess the stopping time",
    prompt: "How many steps does 7 take to reach 1?",
  },
  {
    id: "unusual",
    kind: "choice",
    title: "Find the unusual trajectory",
    prompt: "Which of these takes the most steps to reach 1?",
    options: [
      { id: "8", label: "8" },
      { id: "16", label: "16" },
      { id: "27", label: "27" },
      { id: "32", label: "32" },
    ],
  },
  {
    id: "power",
    kind: "input",
    title: "Identify the pattern",
    prompt: "Powers of two fall by halving. 4 takes 2 steps, 8 takes 3, and 16 takes 4. How many steps does 32 take?",
  },
  {
    id: "cycle",
    kind: "input",
    title: "The loop at the end",
    prompt: "If you apply the odd rule to 1 instead of stopping, what number appears?",
  },
  {
    id: "rule",
    kind: "choice",
    title: "Name the odd rule",
    prompt: "Which expression matches the odd step? The check compares your choice with the next term of 7.",
    options: [
      { id: "half", label: "n / 2" },
      { id: "classic", label: "3n + 1" },
      { id: "plus", label: "n + 1" },
      { id: "minus", label: "3n − 1" },
    ],
  },
];

function expected(id: string): string {
  if (id === "next-12") return applyRule(12n).next.toString();
  if (id === "stop-7") return String(iterate(7n).totalStoppingTime);
  if (id === "power") return String(iterate(32n).totalStoppingTime);
  if (id === "cycle") return applyRule(1n).next.toString();
  if (id === "unusual") {
    const options = ["8", "16", "27", "32"].map((start) => ({
      start,
      time: iterate(BigInt(start)).totalStoppingTime ?? -1,
    }));
    return options.reduce((best, item) => (item.time > best.time ? item : best)).start;
  }
  if (id === "rule") {
    const next = applyRule(7n).next;
    return next === 22n ? "classic" : "";
  }
  return "";
}

function explanation(id: string): string {
  if (id === "next-12") return `${expected(id)} is 12 / 2. The even rule does nothing more mysterious than that.`;
  if (id === "stop-7") return `7 reaches 1 in ${expected(id)} steps. The count comes from applying the two rules, not from a guess.`;
  if (id === "unusual") return `27 takes ${iterate(27n).totalStoppingTime} steps. 8, 16, and 32 are powers of two, so each one only halves.`;
  if (id === "power") return `32 is 2^5, so it reaches 1 in ${expected(id)} steps. The pattern is the exponent.`;
  if (id === "cycle") return `1 is odd, so 3 × 1 + 1 = ${expected(id)}. That is the start of the 4 → 2 → 1 loop.`;
  return `7 is odd, and 3 × 7 + 1 = ${applyRule(7n).next.toString()}. The other expressions produce a different next term.`;
}

export function ChallengeBoard() {
  const correct = useChallengeProgress((state) => state.correct);
  const markCorrect = useChallengeProgress((state) => state.markCorrect);
  const reset = useChallengeProgress((state) => state.reset);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  function submit(id: string) {
    const answer = (answers[id] ?? "").trim();
    if (!answer) {
      setFeedback((current) => ({ ...current, [id]: "Enter an answer first." }));
      return;
    }
    const right = answer === expected(id);
    if (right) markCorrect(id);
    setFeedback((current) => ({
      ...current,
      [id]: right ? explanation(id) : "Not this time. The check uses the same two rules as the studio. Try again.",
    }));
  }

  return (
    <div className="space-y-6 px-6 py-8 sm:px-10 md:px-12 lg:px-16 xl:px-20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg text-zinc-200">
          {correct.length} of {CHALLENGES.length} complete. Progress stays in this browser.
        </p>
        <Button type="button" variant="outline" onClick={reset}>
          Reset progress
        </Button>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {CHALLENGES.map((challenge) => {
          const done = correct.includes(challenge.id);
          return (
            <form
              key={challenge.id}
              className="space-y-3 rounded-md border border-line bg-card p-4"
              onSubmit={(event) => {
                event.preventDefault();
                submit(challenge.id);
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">{challenge.title}</h2>
                {done ? <span className="text-xs uppercase tracking-[0.16em] text-accent">Done</span> : null}
              </div>
              <p className="text-sm leading-6 text-zinc-300">{challenge.prompt}</p>
              {challenge.kind === "choice" ? (
                <div className="flex flex-wrap gap-2">
                  {challenge.options?.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={answers[challenge.id] === option.id}
                      onClick={() => setAnswers((current) => ({ ...current, [challenge.id]: option.id }))}
                      className={`rounded-md px-3 py-2 text-sm ${answers[challenge.id] === option.id ? "bg-accent text-white" : "bg-white/5"}`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  value={answers[challenge.id] ?? ""}
                  inputMode="numeric"
                  onChange={(event) =>
                    setAnswers((current) => ({
                      ...current,
                      [challenge.id]: event.target.value.replace(/[^\d]/g, ""),
                    }))
                  }
                  className="w-full rounded-md border border-line bg-black/40 px-3 py-2 font-mono"
                  aria-label={challenge.title}
                />
              )}
              <Button type="submit">Check</Button>
              {feedback[challenge.id] ? <p className="text-sm leading-6 text-zinc-100">{feedback[challenge.id]}</p> : null}
            </form>
          );
        })}
      </div>
    </div>
  );
}
