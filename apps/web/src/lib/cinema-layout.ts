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

export interface SeatViewCamera {
  position: [number, number, number];
  target: [number, number, number];
  verticalFov: number;
}

export const SEATED_EYE_HEIGHT_METERS = 1.2;
export const HORIZONTAL_FOV_DEGREES = 75;
export const MAX_LOOK_YAW_DEGREES = 15;
export const MAX_LOOK_PITCH_DEGREES = 8;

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

export function clampLookOffset(yawDegrees: number, pitchDegrees: number) {
  return {
    yawDegrees: Math.max(-MAX_LOOK_YAW_DEGREES, Math.min(MAX_LOOK_YAW_DEGREES, yawDegrees)),
    pitchDegrees: Math.max(-MAX_LOOK_PITCH_DEGREES, Math.min(MAX_LOOK_PITCH_DEGREES, pitchDegrees)),
  };
}

export function getSeatViewCamera(
  seat: CinemaSeat,
  aspectRatio: number,
  yawDegrees = 0,
  pitchDegrees = 0,
): SeatViewCamera {
  const aspect = Number.isFinite(aspectRatio) && aspectRatio > 0 ? aspectRatio : 1;
  const eye = [seat.x, seat.y + SEATED_EYE_HEIGHT_METERS, seat.z] as const;
  const targetScreen = [0, 4.35, -7.08] as const;
  const baseDirection = [
    targetScreen[0] - eye[0],
    targetScreen[1] - eye[1],
    targetScreen[2] - eye[2],
  ];
  const baseLength = Math.hypot(...baseDirection);
  const horizontalLength = Math.hypot(baseDirection[0], baseDirection[2]);
  const look = clampLookOffset(yawDegrees, pitchDegrees);
  const yaw = (look.yawDegrees * Math.PI) / 180;
  const pitch = (look.pitchDegrees * Math.PI) / 180;
  const elevation = Math.atan2(baseDirection[1], horizontalLength) + pitch;
  const yawDirection = [
    (baseDirection[0] / horizontalLength) * Math.cos(yaw) +
      (-baseDirection[2] / horizontalLength) * Math.sin(yaw),
    0,
    (baseDirection[0] / horizontalLength) * Math.sin(yaw) +
      (baseDirection[2] / horizontalLength) * Math.cos(yaw),
  ];
  const direction = [
    yawDirection[0] * Math.cos(elevation),
    Math.sin(elevation),
    yawDirection[2] * Math.cos(elevation),
  ];
  const directionLength = Math.hypot(...direction);
  const distance = Math.max(1, baseLength);
  const horizontalFovRadians = (HORIZONTAL_FOV_DEGREES * Math.PI) / 180;
  const verticalFov =
    (2 * Math.atan(Math.tan(horizontalFovRadians / 2) / aspect) * 180) / Math.PI;

  return {
    position: [eye[0], eye[1], eye[2]],
    target: [
      eye[0] + (direction[0] / directionLength) * distance,
      eye[1] + (direction[1] / directionLength) * distance,
      eye[2] + (direction[2] / directionLength) * distance,
    ],
    verticalFov,
  };
}
