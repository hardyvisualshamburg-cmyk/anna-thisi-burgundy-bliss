import type { VariantId } from "./variants";

/** NULL preserves uncollected answers; zero is an explicit no-room response. */
export function hotelRoomsForRsvp(variant: VariantId, attending: boolean, needsRoom: boolean | null, rooms: number, guests: number): number | null {
  if (variant !== "kirche" || !attending) return null;
  if (needsRoom === null) throw new Error("Bitte wähle aus, ob du ein Hotelzimmer benötigst.");
  if (!needsRoom) return 0;
  if (!Number.isInteger(rooms) || rooms < 1 || rooms > guests) throw new Error("Bitte gib eine gültige Zimmeranzahl an.");
  return rooms;
}