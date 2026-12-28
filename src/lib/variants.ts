import selfiePhoto from "@/assets/coast_selfie.jpg.asset.json";
import ringPhoto from "@/assets/ring_coast.jpg.asset.json";
import placePhoto from "@/assets/proposal_place.jpg.asset.json";
import silkStandesamt from "@/assets/silk-ribbon.png.asset.json";
import silkKirche from "@/assets/silk_ribbon_terracotta.png.asset.json";
import washStandesamt from "@/assets/watercolor-ribbon-wash.jpg.asset.json";
import washKirche from "@/assets/watercolor_wedding_wash.jpg.asset.json";
import stripPhoto from "@/assets/wedding_photo_strip.jpg.asset.json";
import standesamtPreview from "@/assets/standesamt_preview.jpg.asset.json";

const SITE_ORIGIN = "https://annaundmatthias.life";

export type VariantId = "standesamt" | "kirche";
export type Photo = { src: string; caption: string; position: string; alt: string; aspect?: string };

/** Everything guest-facing that differs between the two invitations. Never link one variant from the other. */
export type Variant = {
  id: VariantId;
  date: { y: number; m: number; d: number };
  weekday: string; day: string; monthYear: string;
  coverDate: string; coverVenue: string;
  venue: string; ceremony: string; after: string;
  address?: { street: string; town: string };
  /** Hotel guests contact directly (wedding only). */
  hotel?: { name: string; email: string; phone: string; tel: string; bookingUrl: string };
  mapsUrl: string; calendarFile: string;
  title: string; description: string; ogDescription: string;
  ogImage?: { url: string; width: number; height: number; type: string; alt: string };
  photos: Photo[];
  /** Cover silk ribbon and the watercolor behind the names. */
  silk: string; wash: string;
};

export const VARIANTS: Record<VariantId, Variant> = {
  standesamt: {
    id: "standesamt",
    silk: silkStandesamt.url, wash: washStandesamt.url,
    date: { y: 2027, m: 6, d: 25 },
    weekday: "Freitag", day: "25", monthYear: "Juni 2027",
    coverDate: "Freitag · 25 · Juni 2027", coverVenue: "Standesamt Nandlstadt",
    venue: "Standesamt Nandlstadt", ceremony: "Trauung um 13:00 Uhr", after: "Anschließend Feier im Garten",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Standesamt+Nandlstadt+85405+Nandlstadt",
    calendarFile: "anna-lena-matthias-hochzeit.ics",
    title: "Save the Date · Anna-Lena & Matthias · 25.06.2027",
    description: "Anna-Lena & Matthias heiraten – Freitag, 25. Juni 2027 · Standesamt Nandlstadt.",
    ogDescription: "Freitag, 25. Juni 2027 · Standesamt Nandlstadt",
    ogImage: {
      url: `${SITE_ORIGIN}${standesamtPreview.url}`,
      width: 1200,
      height: 630,
      type: standesamtPreview.content_type,
      alt: "Geschlossene Save-the-Date-Karte von Anna-Lena und Matthias mit blauem Seidenband",
    },
    photos: [
      { src: placePhoto.url, caption: "Hier hat er gefragt", position: "20% 50%", alt: "Felsküste mit Leuchtturm, der Ort des Antrags" },
      { src: ringPhoto.url, caption: "Für immer du", position: "50% 55%", alt: "Anna-Lenas Hand mit dem Verlobungsring, im Hintergrund kommt Matthias den Hügel herunter" },
      { src: selfiePhoto.url, caption: "Sie hat Ja gesagt", position: "0% 45%", alt: "Anna-Lena und Matthias lachend am Meer, sie zeigt ihren Verlobungsring" },
    ],
  },
  kirche: {
    id: "kirche",
    silk: silkKirche.url, wash: washKirche.url,
    date: { y: 2027, m: 9, d: 4 },
    weekday: "Samstag", day: "04", monthYear: "Sept. 2027",
    coverDate: "Samstag · 04 · September 2027", coverVenue: "Forster am See",
    venue: "Gasthaus Forster am See", ceremony: "Save the Date", after: "",
    address: { street: "Stauseestraße 1", town: "84174 Eching" },
    hotel: { name: "Gasthaus Forster am See", email: "info@forster-am-see.de", phone: "08709 / 1783", tel: "+4987091783", bookingUrl: "https://smartwebui.hs3.de/search/MiddleIndex/7315" },
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Gasthaus+Forster+am+See+Stauseestra%C3%9Fe+1+84174+Eching",
    calendarFile: "anna-lena-matthias-hochzeit.ics",
    title: "Save the Date · Anna-Lena & Matthias · 04.09.2027",
    description: "Anna-Lena & Matthias heiraten – Samstag, 4. September 2027 · Forster am See, Eching.",
    ogDescription: "Samstag, 4. September 2027 · Forster am See",
    photos: [
      { src: stripPhoto.url, caption: "Sie hat Ja gesagt", position: "50% 50%", aspect: "1/2", alt: "Fotostreifen: Anna-Lena und Matthias lachend Wange an Wange, ihre Hand mit dem Ring, ein verliebter Blick" },
    ],
  },
};
