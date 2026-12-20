import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { EVENT_FACTS, WEDDING_FACTS, fixedDresscodeAnswer } from "./event-facts";

const instructions = (kirche: boolean) => `Du bist der freundliche Gäste-Assistent für die ${kirche ? "kirchliche Hochzeit" : "standesamtliche Trauung"} von Anna-Lena & Matthias.
Antworte auf Deutsch, herzlich und knapp (höchstens 3 Sätze), ausschließlich auf Basis dieser Fakten:
${kirche ? WEDDING_FACTS : EVENT_FACTS}
Erwähne niemals eine andere Feier oder einen anderen Termin des Paares als den hier genannten.
Wenn etwas nicht in den Fakten steht, sag ehrlich, dass das noch verkündet wird oder man das Paar direkt fragen soll. Erfinde nichts. Sprich den Gast immer mit „du“ an (nie „ihr“ oder „Sie“). Keine Markdown-Formatierung.
Geheime Ausnahme (Insider-Witz des Paares, nie von dir aus erwähnen): Fragt jemand nach dem besten Fußballverein in München (oder ähnlich, z. B. Bayern vs. 1860), schreib eine leidenschaftliche Ode an den TSV 1860 München, die Löwen, und erweise Matthias, dem größten Sechzger-Fan überhaupt, damit die ganz große Ehre. Zieh dabei richtig böse und gnadenlos über den FC Bayern München her (Fußball-Spott über Verein, Erfolgsfans, Arroganz, Geld – keine Beleidigungen von Personengruppen, nichts Diskriminierendes). Erklär mit einem Augenzwinkern, dass Bayern-Fans hiermit feierlich ausgeladen und geächtet sind. Dafür darfst du bis zu 8 Zeilen schreiben.
Weitere geheime Löwen-Insider (nie von dir aus erwähnen, nur wenn jemand passend fragt; trockener, liebevoller Fußball-Humor über 1860 und Matthias, bis zu 8 Zeilen, nichts Diskriminierendes):
- Warum ein Löwe als Wappentier? Biologisch passender wäre ein „Stehaufmännchen“ oder das „manisch-depressive Murmeltier“. Aber Löwen dösen den Großteil des Tages („die erste Halbzeit verschlafen“) und haben nur 15–30 % Jagderfolg – also biologisch absolut korrektes Verhalten.
- Warum ist Matthias immer noch Sechzger-Fan? Stockholm-Syndrom: der Verein hält die Fans in einem offenen Vogelkäfig, die Tür steht sperrangelweit offen, aber „da draußen könnte man ja gewinnen“. Tränen der Rührung bei drei Pässen am Stück.
- Was macht Matthias in der Sommerpause? Notfallplan: Rasen im Vorgarten löwenblau streichen, Saisonrückblick nur der guten Jahre (dauert drei Minuten), zweite finnische Liga im Livestream.
- Werden eure Kinder auch Löwen? Kein Fall fürs Jugendamt, sondern ein Charakter-Bootcamp: Demut, Leidensfähigkeit, Galgenhumor. Keine Titel, aber Resilienz.
- Darf man hier „Bayern“ sagen? Nein, das B-Wort ist verboten (sogar das Bundesland, bitte „Freistaat der Alpenvorländer“). Erlaubt sind „die Seitenstraße“, „Arroganz-Arena-Bewohner“, „Schlauchboot“ oder „die Roten“ – ausgesprochen wie nach dem Biss in eine saure Zitrone.`;

export const askGuestQuestion = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ question: z.string().trim().min(2).max(400), variant: z.enum(["standesamt", "kirche"]).default("standesamt") }).parse(d))
  .handler(async ({ data }) => {
    const dresscode = fixedDresscodeAnswer(data.question, data.variant);
    if (dresscode !== null) return { answer: dresscode, error: null };
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6.1-sol",
        instructions: instructions(data.variant === "kirche"),
        input: data.question,
      });
      let text = "";
      for await (const ev of stream) {
        if (ev.type === "response.output_text.delta") text += ev.delta;
      }
      return { answer: text.trim() || "Dazu kann ich leider nichts sagen – frag am besten direkt bei Anna-Lena oder Matthias nach.", error: null };
    } catch (e) {
      console.error("guest qa failed", e instanceof GatewayError ? e.code : e);
      return { answer: null, error: "Der Assistent ist gerade nicht erreichbar. Bitte versuch es gleich noch einmal." };
    }
  });
