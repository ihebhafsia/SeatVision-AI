export type SeatingZone = "VIP" | "Premium" | "Standard";

export interface CinemaSeat {
  id: string;
  row: number;
  seat: number;
  x: number;
  y: number;
  z: number;
  zone: SeatingZone;
  simulatedPrice: number;
}

export function createCinemaSeats(): CinemaSeat[] {
  return Array.from({ length: 10 }, (_, rowIndex) => {
    const row = rowIndex + 1;
    const zone: SeatingZone = row <= 2 ? "VIP" : row <= 5 ? "Premium" : "Standard";
    const price = zone === "VIP" ? 21 : zone === "Premium" ? 15 : 11;

    return Array.from({ length: 15 }, (_, seatIndex) => {
      const seat = seatIndex + 1;
      const aisleOffset = (seat > 5 ? 0.55 : 0) + (seat > 10 ? 0.55 : 0);
      return {
        id: `${String.fromCharCode(64 + row)}-${String(seat).padStart(2, "0")}`,
        row,
        seat,
        x: (seat - 8) * 0.82 + aisleOffset,
        y: 0.45 + rowIndex * 0.32,
        z: 1 + rowIndex * 0.92,
        zone,
        simulatedPrice: price,
      };
    });
  }).flat();
}
