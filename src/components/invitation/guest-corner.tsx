import { useEffect, useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useServerFn } from "@tanstack/react-start";
import { askGuestQuestion } from "@/lib/guest-qa.functions";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

const MEALS = ["Fleisch", "Fisch", "Vegetarisch"] as const;
const SUGGEST = ["Wie ist der Ablauf?", "Gibt es einen Dresscode?", "Wie kommen wir hin?"];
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
            <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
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
            <Button variant="ghost" key={s} type="button" onClick={() => send(s)} className="h-auto rounded-full border border-taupe/70 bg-[#fbf8f2]/70 px-4 py-1.5 font-serif text-[14.5px] font-normal italic text-ink/80 transition-all hover:border-ink/40 hover:bg-[#fdfbf7] cursor-pointer">
              {s}
            </Button>
          ))}
        </div>
      )}
      <form onSubmit={(e) => { e.preventDefault(); send(q); }} className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
        <input aria-label="Deine Frage" value={q} onChange={(e) => setQ(e.target.value)} maxLength={400} placeholder="Eure Frage …" className={field} />
        <Button variant="link" type="submit" disabled={busy || q.trim().length < 2} className="h-auto shrink-0 rounded-full border border-ink/25 bg-[#fbf8f2]/85 px-4 py-1.5 font-sans text-[9.5px] uppercase tracking-[0.24em] text-ink no-underline transition-all hover:border-ink hover:bg-ink hover:text-cream hover:no-underline disabled:opacity-35 cursor-pointer">
          Fragen
        </Button>
      </form>
    </section>
  );
}

const STORE = "am_rsvp_v1";
const centered = "w-full border-0 border-b border-taupe/75 bg-transparent px-2 py-2 text-center font-serif text-[18px] text-ink placeholder:italic placeholder:text-ink/35 transition-colors focus:border-ink focus:outline-hidden";
const roundBtn = "inline-flex h-[30px] w-[30px] items-center justify-center rounded-full border border-taupe/75 bg-[#fbf8f2]/75 font-serif text-[18px] leading-none text-ink/85 shadow-[inset_0_1px_0_rgb(255_255_255/0.85)] transition-all hover:border-ink/40 hover:bg-[#fdfbf7] disabled:opacity-35 cursor-pointer";
type Meal = (typeof MEALS)[number];

function Rsvp() {
  const [attending, setAttending] = useState<boolean | null>(null);
  const [guests, setGuests] = useState(1);
  const [selectedMeals, setSelectedMeals] = useState<Meal[]>([]);
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? "null") as { name?: string; attending?: boolean } | null;
      if (saved && typeof saved.attending === "boolean") { setAttending(saved.attending); setState("done"); }
    } catch { /* ignore broken storage */ }
  }, []);
  const changeGuests = (n: number) => {
    const next = Math.min(10, Math.max(1, n));
    setGuests(next);
    if (next === 1) setSelectedMeals((m) => m.slice(0, 1));
  };
  const toggleMeal = (m: Meal) => setSelectedMeals((cur) =>
    guests === 1 ? [m] : cur.includes(m) ? cur.filter((x) => x !== m) : [...cur, m]);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    if (!name) return setErr("Bitte gebt euren Namen an.");
    if (attending === null) return setErr("Kommt ihr? Bitte auswählen.");
    const firstMeal = selectedMeals[0];
    if (attending && !firstMeal) return setErr("Bitte wählt ein Essen.");
    setErr(""); setState("busy");
    const typed = String(f.get("note") ?? "").trim();
    const prefix = attending && selectedMeals.length > 1 ? `Essenswünsche: ${selectedMeals.join(" & ")}` : "";
    const note = [prefix, typed].filter(Boolean).join("\n").slice(0, 1000) || null;
    const { error } = await supabase.from("rsvps").insert({
      name: name.slice(0, 120), attending, guests: attending ? guests : 1,
      meal: attending ? firstMeal ?? null : null, note,
    });
    if (error) return setState("error");
    try { localStorage.setItem(STORE, JSON.stringify({ name, attending })); } catch { /* private mode */ }
    setState("done");
  };
  const reopen = () => {
    try { localStorage.removeItem(STORE); } catch { /* ignore */ }
    setAttending(null); setGuests(1); setSelectedMeals([]); setState("idle");
  };
  const chip = (on: boolean) => `h-auto rounded-full border px-5 py-2 font-serif text-[16px] font-normal transition-all duration-300 cursor-pointer ${on
    ? "border-[#1a2a3b]/85 bg-linear-to-b from-[#2a3f56] to-[#1d2e40] text-[#f7f3eb] shadow-[0_8px_18px_-8px_rgb(24_38_54/0.45),inset_0_1px_0_rgb(255_255_255/0.15)] hover:text-[#f7f3eb]"
    : "border-taupe/75 bg-[#fbf8f2]/75 text-ink/85 shadow-[inset_0_1px_0_rgb(255_255_255/0.85)] hover:border-ink/40 hover:bg-[#fdfbf7]"}`;
  return (
    <section aria-label="Zusage" className="w-full">
      <Divider title="Zusage" />
      <p className="mt-3 font-serif italic text-ink/70">Wir freuen uns über eure Antwort bis zum 1. März 2027.</p>
      <AnimatePresence mode="wait">
        {state === "done" ? (
          <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mx-auto mt-10 max-w-[24rem] text-center">
            <p className="font-serif text-[19px] italic leading-snug text-ink">
              {attending ? "Vielen Dank – eure Antwort ist bei uns eingegangen." : "Danke für eure Rückmeldung."}
            </p>
            <Button variant="link" type="button" onClick={reopen} className="mt-4 h-auto p-0 font-serif text-[14px] font-normal italic text-ink/60 underline decoration-taupe/80 underline-offset-[5px] hover:text-ink">
              Weitere Antwort oder Änderung senden
            </Button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} exit={{ opacity: 0 }} className="mx-auto mt-8 w-full max-w-[24rem] space-y-8 text-center">
            <label className="block"><span className={label}>Name</span>
              <input name="name" maxLength={120} autoComplete="name" placeholder="Vor- und Nachname" className={centered} />
            </label>
            <fieldset><legend className={`${label} mx-auto`}>Kommt ihr?</legend>
              <div className="mt-3 flex flex-wrap justify-center gap-2.5">
                <button type="button" aria-pressed={attending === true} onClick={() => setAttending(true)} className={chip(attending === true)}>Wir kommen gern</button>
                <button type="button" aria-pressed={attending === false} onClick={() => setAttending(false)} className={chip(attending === false)}>Leider nicht</button>
              </div>
            </fieldset>
            {attending && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-8 overflow-hidden">
                <div><span className={label}>Anzahl Personen</span>
                  <div className="mt-3 flex items-center justify-center gap-5">
                    <button type="button" aria-label="Eine Person weniger" disabled={guests <= 1} onClick={() => changeGuests(guests - 1)} className={roundBtn}>−</button>
                    <span aria-live="polite" className="min-w-[7rem] font-serif text-[18px] text-ink lining-nums">{guests} {guests === 1 ? "Person" : "Personen"}</span>
                    <button type="button" aria-label="Eine Person mehr" disabled={guests >= 10} onClick={() => changeGuests(guests + 1)} className={roundBtn}>+</button>
                  </div>
                  <input type="hidden" name="guests" value={guests} />
                </div>
                <fieldset><legend className={`${label} mx-auto`}>Essenswunsch</legend>
                  <div className="mt-3 flex flex-wrap justify-center gap-2.5">
                    {MEALS.map((m) => <button key={m} type="button" aria-pressed={selectedMeals.includes(m)} onClick={() => toggleMeal(m)} className={chip(selectedMeals.includes(m))}>{m}</button>)}
                  </div>
                  {guests > 1 && <p className="mt-3 font-serif text-[13px] italic text-ink/55">Bei verschiedenen Wünschen einfach mehrere auswählen</p>}
                </fieldset>
              </motion.div>
            )}
            <label className="block"><span className={label}>Nachricht (optional)</span>
              <textarea name="note" rows={2} maxLength={1000} placeholder="Allergien, Wünsche, liebe Worte …" className={`${centered} resize-none`} />
            </label>
            {(err || state === "error") && <p role="alert" className="font-serif italic text-destructive">{err || "Das hat nicht geklappt. Bitte nochmal versuchen."}</p>}
            <div className="flex justify-center">
              <Button type="submit" disabled={state === "busy"} className="inline-flex h-[40px] items-center justify-center rounded-full border border-[#1a2a3b]/85 bg-linear-to-b from-[#2a3f56] to-[#1d2e40] px-7 font-sans text-[10px] font-normal uppercase tracking-[0.24em] text-[#f7f3eb] shadow-[0_10px_22px_-10px_rgb(24_38_54/0.48),inset_0_1px_0_rgb(255_255_255/0.16)] transition-all duration-300 hover:-translate-y-[1px] hover:from-[#36506b] hover:to-[#253a50] disabled:opacity-50 cursor-pointer">
                {state === "busy" ? "Wird gesendet …" : "Antwort absenden"}
              </Button>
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
    <div className="guest-stationery mt-20 flex w-full max-w-md flex-col gap-20 text-center">
      <style>{`
        .guest-stationery {
          --rsvp-chip-shadow: color-mix(in srgb, var(--ink) 42%, transparent);
          --rsvp-action-shadow: color-mix(in srgb, var(--ink) 48%, transparent);
        }
      `}</style>
      <Rsvp />
      <Questions />
    </div>
  );
}
