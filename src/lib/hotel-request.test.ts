import { describe, expect, it } from "vitest";
import { hotelMailto } from "./hotel-request";

describe("Hotelanfrage", () => {
  it("füllt Name, Personen und Zimmer vor", () => {
    const body = decodeURIComponent(hotelMailto("info@forster-am-see.de", { name: "Max", guests: 3, rooms: 2 }).split("body=")[1] ?? "");
    expect(body).toContain("Name: Max");
    expect(body).toContain("Personen: 3");
    expect(body).toContain("Anzahl Zimmer: 2");
  });
  it("lässt fehlende Angaben als Lücke", () => {
    const body = decodeURIComponent(hotelMailto("info@forster-am-see.de", {}).split("body=")[1] ?? "");
    expect(body).toContain("Name: ____");
    expect(body).toContain("Anzahl Zimmer: ____");
  });
});
