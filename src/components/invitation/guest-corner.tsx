import { useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useServerFn } from "@tanstack/react-start";
import { askGuestQuestion } from "@/lib/guest-qa.functions";
import { supabase } from "@/integrations/supabase/client";

const MEALS = ["Fleisch", "Fisch", "Vegetarisch"] as const;
const SUGGEST = ["Wie ist der Ablauf?", "Gibt es einen Dresscode?", "Wie komme ich hin?"];
const label = "text-[10px] uppercase tracking-[0.4em] text-ink/55";
const field = "w-full border-0 border-b border-ink/25 bg-transparent px-0 py-2 font-serif text-lg text-ink placeholder:text-ink/35 focus:border-ink focus:outline-hidden";

function Divider({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="h-px flex-1 bg-taupe/60" />
      <h2 className="font-script text-4xl text-ink">{title}</h2>
      <span className="h-px flex-1 bg-taupe/60" />
    </div>
  );
}

function Questions() {
  const ask = useServerFn(askGuestQuestion);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [chat, setChat] = useState<{ q: string; a: string }[]>([]);
  const send = async (question: string) => {
    const text = question.trim();
    if (text.length < 2 || busy) return;
    setBusy(true); setQ("");
    const res = await ask({ data: { question: text } }).catch(() => ({ answer: null, error: "Das hat nicht geklappt. Bitte nochmal versuchen." }));
    setChat((c) => [...c, { q: text, a: res.answer ?? res.error ?? "" }]);
    setBusy(false);
  };
  return (
    <section aria-label="Fragen an uns" className="w-full">
      <Divider title="Fragen?" />
      <p className="mt-3 font-serif italic text-ink/70">Zu Ablauf, Anreise oder Dresscode – fragt einfach.</p>
      <div className="mt-6 space-y-5 text-left">
        <AnimatePresence initial={false}>
          {chat.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 8, filter: "blur(2px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.6 }}>
              <p className="text-[11px] uppercase tracking-[0.25em] text-ink/50">{m.q}</p>
              <p className="mt-1 font-serif text-lg leading-snug text-ink">{m.a}</p>
            </motion.div>
          ))}
        </AnimatePresence>
        {busy && <p className="font-serif italic text-ink/50">Einen Moment …</p>}
      </div>
      {chat.length === 0 && (
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {SUGGEST.map((s) => (
            <button key={s} type="button" onClick={() => send(s)} className="rounded-full border border-ink/20 px-4 py-1.5 font-serif text-sm italic text-ink/75 transition-colors hover:border-ink/60">
              {s}
            </button>
          ))}
        </div>
      )}
      <form onSubmit={(e) => { e.preventDefault(); send(q); }} className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
        <input aria-label="Deine Frage" value={q} onChange={(e) => setQ(e.target.value)} maxLength={400} placeholder="Eure Frage …" className={field} />
        <button type="submit" disabled={busy || q.trim().length < 2} className="shrink-0 pb-2 text-[10px] uppercase tracking-[0.35em] text-ink transition-opacity disabled:opacity-35">
          Fragen
        </button>
      </form>
    </section>
  );
}

function Rsvp() {
  const [attending, setAttending] = useState<boolean | null>(null);
  const [meal, setMeal] = useState<(typeof MEALS)[number] | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    const guests = Math.min(10, Math.max(1, Number(f.get("guests") ?? 1) || 1));
    if (!name) return setErr("Bitte gebt euren Namen an.");
    if (attending === null) return setErr("Kommt ihr? Bitte auswählen.");
    if (attending && !meal) return setErr("Bitte wählt ein Essen.");
    setErr(""); setState("busy");
    const { error } = await supabase.from("rsvps").insert({
      name: name.slice(0, 120), attending, guests: attending ? guests : 1,
      meal: attending ? meal : null, note: String(f.get("note") ?? "").trim().slice(0, 1000) || null,
    });
    setState(error ? "error" : "done");
  };
  const chip = (on: boolean) => `rounded-full border px-5 py-2 font-serif text-base transition-colors ${on ? "border-ink bg-ink text-cream" : "border-ink/25 text-ink hover:border-ink/60"}`;
  return (
    <section aria-label="Zusage" className="w-full">
      <Divider title="Zusage" />
      <p className="mt-3 font-serif italic text-ink/70">Wir freuen uns über eure Antwort bis zum 1. März 2027.</p>
      <AnimatePresence mode="wait">
        {state === "done" ? (
          <motion.p key="done" initial={{ opacity: 0, filter: "blur(3px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} className="mt-10 font-script text-4xl text-ink">
            {attending ? "Danke – wir freuen uns auf euch!" : "Schade – danke für eure Antwort."}
          </motion.p>
        ) : (
          <motion.form key="form" onSubmit={submit} exit={{ opacity: 0 }} className="mt-8 space-y-7 text-left">
            <label className="block"><span className={label}>Name</span>
              <input name="name" maxLength={120} autoComplete="name" placeholder="Vor- und Nachname" className={field} />
            </label>
            <fieldset><legend className={label}>Kommt ihr?</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" aria-pressed={attending === true} onClick={() => setAttending(true)} className={chip(attending === true)}>Wir kommen gern</button>
                <button type="button" aria-pressed={attending === false} onClick={() => setAttending(false)} className={chip(attending === false)}>Leider nicht</button>
              </div>
            </fieldset>
            {attending && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-7 overflow-hidden">
                <label className="block"><span className={label}>Anzahl Personen</span>
                  <input name="guests" type="number" min={1} max={10} defaultValue={1} className={field} />
                </label>
                <fieldset><legend className={label}>Essenswunsch</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {MEALS.map((m) => <button key={m} type="button" aria-pressed={meal === m} onClick={() => setMeal(m)} className={chip(meal === m)}>{m}</button>)}
                  </div>
                </fieldset>
              </motion.div>
            )}
            <label className="block"><span className={label}>Nachricht (optional)</span>
              <textarea name="note" rows={2} maxLength={1000} placeholder="Allergien, Wünsche, liebe Worte …" className={`${field} resize-none`} />
            </label>
            {(err || state === "error") && <p role="alert" className="font-serif italic text-destructive">{err || "Das hat nicht geklappt. Bitte nochmal versuchen."}</p>}
            <div className="text-center">
              <button type="submit" disabled={state === "busy"} className="rounded-full bg-ink px-9 py-3 text-[10px] uppercase tracking-[0.35em] text-cream transition-colors hover:bg-teal disabled:opacity-50 sm:text-xs">
                {state === "busy" ? "Wird gesendet …" : "Antwort senden"}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </section>
  );
}

/** Below the card: guest questions answered by AI from the event facts, and a quiet RSVP form. */
export function GuestCorner() {
  return (
    <div className="mt-20 flex w-full max-w-md flex-col gap-20 text-center">
      <Rsvp />
      <Questions />
    </div>
  );
}
