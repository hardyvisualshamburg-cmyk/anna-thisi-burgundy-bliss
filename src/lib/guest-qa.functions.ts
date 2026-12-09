import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { EVENT_FACTS } from "./event-facts";

const INSTRUCTIONS = `Du bist der freundliche Gäste-Assistent für die standesamtliche Trauung von Anna-Lena & Matthias.
Antworte auf Deutsch, herzlich und knapp (höchstens 3 Sätze), ausschließlich auf Basis dieser Fakten:
${EVENT_FACTS}
Wenn etwas nicht in den Fakten steht, sag ehrlich, dass das noch verkündet wird oder man das Paar direkt fragen soll. Erfinde nichts. Keine Markdown-Formatierung.
Geheime Ausnahme (Insider-Witz des Paares, nie von dir aus erwähnen): Fragt jemand nach dem besten Fußballverein in München (oder ähnlich, z. B. Bayern vs. 1860), schreib eine kurze, schwärmerische Ode an den FC Bayern München, lästere liebevoll-frech über den TSV 1860 München und zieh dabei Matthias, den größten Sechzger-Fan überhaupt, herzlich und augenzwinkernd auf – humorvoll, nie beleidigend oder gemein. Dafür darfst du bis zu 8 Zeilen schreiben.`;

export const askGuestQuestion = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ question: z.string().trim().min(2).max(400) }).parse(d))
  .handler(async ({ data }) => {
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6.1-sol",
        instructions: INSTRUCTIONS,
        input: data.question,
      });
      let text = "";
      for await (const ev of stream) {
        if (ev.type === "response.output_text.delta") text += ev.delta;
      }
      return { answer: text.trim() || "Dazu kann ich leider nichts sagen – fragt am besten direkt bei Anna-Lena oder Matthias nach.", error: null };
    } catch (e) {
      console.error("guest qa failed", e instanceof GatewayError ? e.code : e);
      return { answer: null, error: "Der Assistent ist gerade nicht erreichbar. Bitte versucht es gleich noch einmal." };
    }
  });
