import { describe, expect, it } from "vitest";
import { createCinemaSeats } from "@/lib/cinema-layout";

describe("createCinemaSeats", () => {
  it("creates 150 unique seat IDs in the expected zones", () => {
    const seats = createCinemaSeats();
    expect(seats).toHaveLength(150);
    expect(new Set(seats.map((seat) => seat.id)).size).toBe(150);
    expect(seats[0].id).toBe("A-01");
    expect(seats[149].id).toBe("J-15");
    expect(seats.filter((seat) => seat.zone === "VIP")).toHaveLength(30);
    expect(seats.filter((seat) => seat.zone === "Premium")).toHaveLength(45);
    expect(seats.filter((seat) => seat.zone === "Standard")).toHaveLength(75);
  });

  it("creates aisle spacing and demo-only zone prices", () => {
    const seats = createCinemaSeats();
    const row = seats.filter((seat) => seat.row === 1);
    expect(row[5].x - row[4].x).toBeGreaterThan(row[4].x - row[3].x);
    expect(new Set(seats.map((seat) => seat.simulatedPrice))).toEqual(new Set([11, 15, 21]));
  });
});
