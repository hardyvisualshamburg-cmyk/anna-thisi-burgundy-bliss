import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useServerFn } from "@tanstack/react-start";
import { askGuestQuestion } from "@/lib/guest-qa.functions";
import { submitRsvp } from "@/lib/rsvp.functions";
import { Button } from "@/components/ui/button";
import { useVariant } from "./variant-context";
import { hotelRoomsForRsvp } from "@/lib/rsvp-hotel";
import { hotelMailto } from "@/lib/hotel-request";
import { rsvpDeadlineLabel } from "@/lib/event-facts";
import type { Variant } from "@/lib/variants";

const SUGGEST = ["Wie ist der Ablauf?", "Gibt es einen Dresscode?", "Wie komme ich hin?"];
const label = "font-serif text-[11px] uppercase tracking-[0.32em] text-ink/75";
const field = "w-full border-0 border-b border-ink/25 bg-transparent px-0 py-2 font-serif text-lg text-ink placeholder:text-ink/55 focus:border-ink focus:outline-hidden";

function Divider({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-center gap-4">
      <span className="h-px w-12 bg-taupe/55 sm:w-16" />
      <h2 className="font-script text-4xl text-ink">{title}</h2>
      <span className="h-px w-12 bg-taupe/55 sm:w-16" />
    </div>
  );
}

function Questions() {
  const ask = useServerFn(askGuestQuestion);
  const { variant } = useVariant();
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [chat, setChat] = useState<{ q: string; a: string }[]>([]);
  const send = async (question: string) => {
    const text = question.trim();
    if (text.length < 2 || busy) return;
    setBusy(true); setQ("");
    const res = await ask({ data: { question: text, variant: variant.id } }).catch(() => ({ answer: null, error: "Das hat nicht geklappt. Bitte nochmal versuchen." }));
    setChat((c) => [...c, { q: text, a: res.answer ?? res.error ?? "" }]);
    setBusy(false);
  };
  return (
    <section aria-label="Fragen an uns" className="w-full">
      <Divider title="Fragen?" />
      <p className="mt-3 font-serif italic text-ink/70">Zu Ablauf, Anreise oder Dresscode – frag einfach.</p>
      <div className="mt-6 space-y-5 text-left">
        <AnimatePresence initial={false}>
          {chat.map((m, i) => (
            <motion.div key={i} initial={false}>
              <p className="text-[11px] uppercase tracking-[0.25em] text-ink/70">{m.q}</p>
              <p className="mt-1 font-serif text-lg leading-snug text-ink">{m.a}</p>
            </motion.div>
          ))}
        </AnimatePresence>
        {busy && <p className="font-serif italic text-ink/70">Einen Moment …</p>}
      </div>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {SUGGEST.map((s) => (
            <Button variant="ghost" key={s} type="button" disabled={busy} onClick={() => send(s)} className="h-auto rounded-none border border-ink/25 bg-transparent px-4 py-1.5 font-serif text-[14.5px] font-normal italic text-ink/80 shadow-none transition-colors hover:border-ink hover:bg-transparent cursor-pointer">
              {s}
            </Button>
          ))}
        </div>
      <form onSubmit={(e) => { e.preventDefault(); send(q); }} className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
        <input aria-label="Deine Frage" value={q} onChange={(e) => setQ(e.target.value)} maxLength={400} placeholder="Deine Frage …" className={field} />
        <Button variant="link" type="submit" disabled={busy || q.trim().length < 2} className="h-auto shrink-0 rounded-none border border-ink/25 bg-transparent px-4 py-1.5 font-serif text-[11px] uppercase tracking-[0.24em] text-ink no-underline shadow-none transition-colors hover:border-ink hover:bg-ink hover:text-cream hover:no-underline disabled:opacity-35 cursor-pointer">
          Fragen
        </Button>
      </form>
    </section>
  );
}

const centered = "w-full border-0 border-b border-taupe/75 bg-transparent px-2 py-2 text-center font-serif text-[18px] text-ink placeholder:italic placeholder:text-ink/55 transition-colors focus:border-ink focus:outline-hidden";
const roundBtn = "inline-flex h-7 w-7 items-center justify-center rounded-none border border-ink/30 bg-transparent font-serif text-base leading-none text-ink transition-colors hover:border-ink disabled:opacity-35 cursor-pointer";

const contactBtn = "inline-flex min-h-[44px] items-center justify-center rounded-none border border-ink px-4 py-2 font-serif text-[15px] text-ink transition-colors hover:bg-ink hover:text-cream";

function HotelContact({ hotel, name, guests, rooms }: { hotel: NonNullable<Variant["hotel"]>; name: string; guests: number; rooms: number | null }) {
  return (
    <div className="mt-5 border-t border-ink/25 pt-5">
      <p className="font-serif text-[16px] leading-relaxed text-ink">Bitte melde dich für dein Zimmer direkt beim {hotel.name}.</p>
      <div className="mt-4 grid grid-cols-1 gap-2.5">
        <a className={contactBtn} href={hotelMailto(hotel.email, { name, guests, rooms })} target="_blank" rel="noopener">E-Mail an das Hotel (vorbereitet)</a>
        <a className={contactBtn} href={`tel:${hotel.tel}`}>Anrufen · {hotel.phone}</a>
        <a className={contactBtn} href={hotel.bookingUrl} target="_blank" rel="noopener noreferrer">Online buchen</a>
      </div>
      <p className="mt-3 font-serif text-[14px] italic text-ink/80">{hotel.email}</p>
    </div>
  );
}

function Rsvp() {
  const { variant } = useVariant();
  const send = useServerFn(submitRsvp);
  const store = `am_rsvp_v2_${variant.id}`;
  const [attending, setAttending] = useState<boolean | null>(null);
  const [guests, setGuests] = useState(1);
  const [plus, setPlus] = useState(false);
  const [needsRoom, setNeedsRoom] = useState<boolean | null>(null);
  const [rooms, setRooms] = useState(1);
  const [guestName, setGuestName] = useState("");
  const partySize = attending && plus ? guests : 1;
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  const [roomMissing, setRoomMissing] = useState(false);
  const roomBlock = useRef<HTMLFieldSetElement>(null);
  const chooseRoom = (needed: boolean) => { setNeedsRoom(needed); if (roomMissing) setErr(""); };
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(store) ?? "null") as { name?: string; attending?: boolean } | null;
      if (saved && typeof saved.attending === "boolean") { setAttending(saved.attending); setState("done"); }
    } catch { /* ignore broken storage */ }
  }, [store]);
  const changeGuests = (n: number) => {
    const next = Math.min(10, Math.max(2, n));
    setGuests(next);
    setRooms((r) => Math.min(r, next));
  };
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    if (!name) return setErr("Bitte gib deinen Namen an.");
    if (attending === null) return setErr("Kommst du? Bitte auswählen.");
    if (variant.hotel && attending && needsRoom === null) {
      setRoomMissing(true);
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      roomBlock.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
      roomBlock.current?.querySelector("button")?.focus({ preventScroll: true });
      return setErr("Fast geschafft: Bitte wähle unten bei „Übernachtung“ noch aus, ob du ein Zimmer brauchst.");
    }
    let hotelRooms: number | null;
    try { hotelRooms = hotelRoomsForRsvp(variant.id, attending, needsRoom, rooms, partySize); }
    catch (error) { return setErr(error instanceof Error ? error.message : "Bitte prüfe deinen Zimmerbedarf."); }
    setErr(""); setRoomMissing(false); setState("busy");
    const typed = String(f.get("note") ?? "").trim();
    const note = typed.slice(0, 1000) || null;
    const { ok } = await send({ data: {
      name: name.slice(0, 120), attending, guests: partySize, note, variant: variant.id, hotelRooms,
      trap: String(f.get("am_leer") ?? ""),
    } }).catch(() => ({ ok: false }));
    if (!ok) return setState("error");
    try { localStorage.setItem(store, JSON.stringify({ name, attending })); } catch { /* private mode */ }
    setState("done");
  };
  const reopen = () => {
    try { localStorage.removeItem(store); } catch { /* ignore */ }
    setAttending(null); setPlus(false); setGuests(1); setNeedsRoom(null); setRooms(1); setGuestName(""); setState("idle"); setErr(""); setRoomMissing(false);
  };
  const chip = (on: boolean) => `rounded-none border px-5 py-2 font-serif text-[16px] transition-colors cursor-pointer ${on ? "border-ink bg-ink text-cream" : "border-ink/30 bg-transparent text-ink hover:border-ink"}`;
  return (
    <section aria-label="Zusage" className="w-full">
      <Divider title="Zusage" />
      <p className="mt-3 font-serif italic text-ink/70">Wir freuen uns über deine Antwort {variant.id === "kirche" ? "spätestens " : ""}bis zum {rsvpDeadlineLabel(variant.id)}.</p>
      <AnimatePresence mode="wait">
        {state === "done" ? (
          <motion.div key="done" initial={false} className="mx-auto mt-10 max-w-[24rem] text-center">
            <p className="font-serif text-[19px] italic leading-snug text-ink">
              {attending ? "Vielen Dank – deine Antwort ist bei uns eingegangen." : "Danke für deine Rückmeldung."}
            </p>
            <Button variant="link" type="button" onClick={reopen} className="mt-4 h-auto p-0 font-serif text-[14px] font-normal italic text-ink/75 underline decoration-taupe/80 underline-offset-[5px] hover:text-ink">
              Weitere Antwort oder Änderung senden
            </Button>
          </motion.div>
        ) : (
          <motion.form key="form" id="rsvp-form" onSubmit={submit} exit={{ opacity: 0 }} className="mx-auto mt-8 w-full max-w-[24rem] space-y-8 text-center">
            <input type="text" name="am_leer" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            <label className="block"><span className={label}>Name</span>
              <input name="name" value={guestName} onChange={(e) => setGuestName(e.target.value)} maxLength={120} autoComplete="name" placeholder="Vor- und Nachname" className={centered} />
            </label>
            <fieldset><legend className={`${label} mx-auto`}>Kommst du?</legend>
              <div className="mt-3 flex flex-wrap justify-center gap-2.5">
                <button type="button" aria-pressed={attending === true && !plus} onClick={() => { setAttending(true); setPlus(false); setGuests(1); setRooms(1); }} className={chip(attending === true && !plus)}>Ich komme</button>
                <button type="button" aria-pressed={attending === true && plus} onClick={() => { setAttending(true); setPlus(true); setGuests((g) => Math.max(2, g)); }} className={chip(attending === true && plus)}>Ich komme mit Begleitung</button>
                <button type="button" aria-pressed={attending === false} onClick={() => { setAttending(false); setPlus(false); }} className={chip(attending === false)}>Leider nicht</button>
              </div>
            </fieldset>
            {attending && (plus || variant.id === "kirche") && (
              <motion.div initial={false} className="space-y-8 overflow-hidden">
                <div><span className={label}>Personen für diese Einladung</span>
                  <p className="mt-2 font-serif text-[17px] leading-relaxed text-ink">{plus ? "Wie viele Personen kommen insgesamt – dich eingeschlossen?" : "Du kommst allein: Deine Zusage zählt für eine Person."}</p>
                  <div className="mt-3 flex items-center justify-center gap-5">
                    <button type="button" aria-label="Eine Person weniger" disabled={!plus || guests <= 2} onClick={() => changeGuests(guests - 1)} className={roundBtn}>−</button>
                    <span aria-live="polite" className="min-w-[7rem] font-serif text-[18px] text-ink lining-nums">{guests} {guests === 1 ? "Person" : "Personen"}</span>
                    <button type="button" aria-label="Eine Person mehr" disabled={!plus || guests >= 10} onClick={() => changeGuests(guests + 1)} className={roundBtn}>+</button>
                  </div>
                  <input type="hidden" name="guests" value={guests} />
                </div>
              </motion.div>
            )}
            <label className="block"><span className={label}>Nachricht (optional)</span>
              <textarea name="note" rows={2} maxLength={1000} placeholder="Allergien, Wünsche, liebe Worte …" className={`${centered} resize-none`} />
            </label>
            {(err || state === "error") && <p role="alert" className="font-serif italic text-destructive">{err || "Das hat nicht geklappt. Bitte nochmal versuchen."}</p>}
            <div className="flex justify-center">
              <Button type="submit" disabled={state === "busy"} className="inline-flex h-[42px] items-center justify-center rounded-none border border-ink bg-ink px-8 font-serif text-[11px] font-normal uppercase tracking-[0.26em] text-cream shadow-none transition-colors hover:bg-ink/88 disabled:opacity-45 cursor-pointer">
                {state === "busy" ? "Wird gesendet …" : "Antwort absenden"}
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
      {variant.hotel && (
        <fieldset ref={roomBlock} className="mx-auto mt-14 w-full max-w-[24rem] text-center border border-ink/45 bg-ink/[0.06] px-4 pb-6 pt-4 sm:px-6">
          <legend className="mx-auto bg-ink px-4 py-2 font-serif text-[12px] uppercase tracking-[0.18em] text-cream">Übernachtung</legend>
          <p className="font-serif text-[24px] leading-snug text-ink">Benötigst du ein Hotelzimmer?</p>
          <p className="mt-2 font-serif text-[18px] text-ink">Im {variant.hotel.name}</p>
          {roomMissing && needsRoom === null && <p role="alert" className="mt-3 font-serif text-[16px] italic text-destructive">Bitte wähle noch aus, dann kannst du deine Antwort absenden.</p>}
          <div className="mt-5 grid grid-cols-1 gap-3">
            <button type="button" aria-pressed={needsRoom === true} onClick={() => chooseRoom(true)} className={chip(needsRoom === true)}>Ja, ich benötige ein Zimmer</button>
            <button type="button" aria-pressed={needsRoom === false} onClick={() => chooseRoom(false)} className={chip(needsRoom === false)}>Nein, kein Zimmer nötig</button>
          </div>
          {needsRoom === true && (
            <>
              <label className="mx-auto mt-5 block max-w-[10rem]">
                <span className="font-serif text-[16px] text-ink">Wie viele Zimmer?</span>
                <select aria-label="Anzahl Zimmer" value={rooms} onChange={(e) => setRooms(Number(e.target.value))} className={centered}>
                  {Array.from({ length: Math.max(partySize, 1) }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} Zimmer</option>)}
                </select>
              </label>
              <HotelContact hotel={variant.hotel} name={guestName} guests={partySize} rooms={rooms} />
            </>
          )}
          {roomMissing && needsRoom !== null && state !== "done" && (
            <Button type="submit" form="rsvp-form" disabled={state === "busy"} className="mt-6 h-[42px] rounded-none border border-ink bg-ink px-8 font-serif text-[11px] font-normal uppercase tracking-[0.26em] text-cream shadow-none hover:bg-ink/88 cursor-pointer">
              Antwort absenden
            </Button>
          )}
        </fieldset>
      )}
    </section>
  );
}

/** Below the card: guest questions answered by AI from the event facts, and a quiet RSVP form. */
export function GuestCorner() {
  return (
    <div className="guest-stationery mt-20 flex lining-nums w-full max-w-md flex-col gap-20 text-center">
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
