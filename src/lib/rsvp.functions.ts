import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { hotelRoomsForRsvp } from "./rsvp-hotel";

const Reply = z.object({
  name: z.string().trim().min(1).max(120),
  attending: z.boolean(),
  guests: z.number().int().min(1).max(10),
  note: z.string().trim().max(1000).nullable(),
  variant: z.enum(["standesamt", "kirche"]),
  hotelRooms: z.number().int().min(0).max(10).nullable(),
  /** Hidden field people never see: filled-in replies are stored but not emailed. */
  trap: z.string().max(200),
}).transform((d) => {
  const guests = d.attending ? d.guests : 1;
  const rooms = hotelRoomsForRsvp(d.variant, d.attending, d.hotelRooms === null ? null : d.hotelRooms > 0, d.hotelRooms ?? 0, guests);
  return { ...d, guests, hotelRooms: rooms };
});

export const submitRsvp = createServerFn({ method: "POST" })
  .inputValidator((d) => Reply.parse(d))
  .handler(async ({ data }) => {
    const { storeRsvp, notifyCouple } = await import("./rsvp.server");
    const row = {
      id: crypto.randomUUID(), created_at: new Date().toISOString(),
      name: data.name, attending: data.attending, guests: data.guests,
      note: data.note || null, variant: data.variant, hotel_rooms: data.hotelRooms,
    };
    if (!(await storeRsvp(row))) return { ok: false };
    if (!data.trap) await notifyCouple(row);
    return { ok: true };
  });
