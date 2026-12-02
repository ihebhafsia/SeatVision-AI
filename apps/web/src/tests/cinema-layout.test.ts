import { describe, expect, it } from "vitest";
import {
  assessSeatView,
  clampLookOffset,
  createCinemaSeats,
  getSeatViewCamera,
  HORIZONTAL_FOV_DEGREES,
  MAX_LOOK_PITCH_DEGREES,
  MAX_LOOK_YAW_DEGREES,
  rankSeatRecommendations,
  SEATED_EYE_HEIGHT_METERS,
} from "@/lib/cinema-layout";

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

  it("aims a seated camera at the screen with a 75-degree horizontal field of view", () => {
    const seat = createCinemaSeats()[0];
    const camera = getSeatViewCamera(seat, 16 / 9);
    const horizontalFov = (2 * Math.atan(Math.tan((camera.verticalFov * Math.PI) / 360) * (16 / 9)) * 180) / Math.PI;

    expect(camera.position[1]).toBeCloseTo(seat.y + SEATED_EYE_HEIGHT_METERS);
    expect(camera.target[2]).toBeLessThan(camera.position[2]);
    expect(horizontalFov).toBeCloseTo(HORIZONTAL_FOV_DEGREES);
  });

  it("limits look-around to a small yaw and pitch range", () => {
    expect(clampLookOffset(90, -90)).toEqual({
      yawDegrees: MAX_LOOK_YAW_DEGREES,
      pitchDegrees: -MAX_LOOK_PITCH_DEGREES,
    });
  });

  it("applies rightward yaw in the direction indicated by the controls", () => {
    const seat = createCinemaSeats()[0];
    const forward = getSeatViewCamera(seat, 16 / 9);
    const right = getSeatViewCamera(seat, 16 / 9, 3);

    expect(right.target[0]).toBeGreaterThan(forward.target[0]);
  });

  it("reports clear sampled sight lines and bounded, explainable comfort factors", () => {
    const seats = createCinemaSeats();
    const assessment = assessSeatView(seats[0], seats);

    expect(assessment.visibleScreenPercent).toBe(100);
    expect(assessment.distanceMeters).toBeGreaterThan(0);
    expect(assessment.comfortScore).toBeGreaterThanOrEqual(0);
    expect(assessment.comfortScore).toBeLessThanOrEqual(100);
    expect(Object.values(assessment.comfortFactors).every((factor) => factor >= 0 && factor <= 100)).toBe(true);
  });

  it("lowers the sampled visibility estimate when a seat back intersects screen sight lines", () => {
    const selectedSeat = {
      id: "B-08",
      row: 2,
      seat: 8,
      x: 0,
      y: 0.45,
      z: 8,
      zone: "VIP" as const,
      simulatedPrice: 21,
    };
    const blockingSeat = {
      ...selectedSeat,
      id: "A-08",
      row: 1,
      y: 1.9,
      z: 5,
    };

    expect(assessSeatView(selectedSeat, [selectedSeat]).visibleScreenPercent).toBe(100);
    expect(assessSeatView(selectedSeat, [selectedSeat, blockingSeat]).visibleScreenPercent).toBeLessThan(100);
  });

  it("ranks only seats that satisfy the requested price and visibility constraints", () => {
    const seats = createCinemaSeats();
    const lowPriceRecommendations = rankSeatRecommendations(seats, {
      goal: "price",
      maximumPrice: 11,
      minimumVisibilityPercent: 75,
    });

    expect(lowPriceRecommendations.length).toBeGreaterThan(0);
    expect(lowPriceRecommendations.every(({ seat }) => seat.simulatedPrice <= 11)).toBe(true);
    expect(lowPriceRecommendations.every(({ assessment }) => assessment.visibleScreenPercent >= 75)).toBe(true);
    expect(lowPriceRecommendations[0].seat.simulatedPrice).toBe(11);
    expect(rankSeatRecommendations(seats, {
      goal: "balanced",
      maximumPrice: 10,
      minimumVisibilityPercent: 75,
    })).toHaveLength(0);
  });

  it("orders comfort recommendations by their disclosed comfort estimate", () => {
    const recommendations = rankSeatRecommendations(createCinemaSeats(), {
      goal: "comfort",
      minimumVisibilityPercent: 75,
    });

    expect(recommendations[0].assessment.comfortScore).toBeGreaterThanOrEqual(
      recommendations[1].assessment.comfortScore,
    );
    expect(recommendations[0].score).toBe(recommendations[0].assessment.comfortScore);
  });
});
