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

export interface SeatViewAssessment {
  visibleScreenPercent: number;
  distanceMeters: number;
  horizontalAngleDegrees: number;
  verticalAngleDegrees: number;
  comfortScore: number;
  comfortFactors: {
    visibility: number;
    viewingAngle: number;
    distance: number;
  };
}

export type RecommendationGoal = "balanced" | "comfort" | "price";

export interface SeatRecommendation {
  seat: CinemaSeat;
  assessment: SeatViewAssessment;
  score: number;
}

export interface SeatRecommendationOptions {
  goal: RecommendationGoal;
  maximumPrice?: number;
  minimumVisibilityPercent: number;
}

export const SEATED_EYE_HEIGHT_METERS = 1.2;
export const HORIZONTAL_FOV_DEGREES = 75;
export const MAX_LOOK_YAW_DEGREES = 15;
export const MAX_LOOK_PITCH_DEGREES = 8;
const SCREEN = { x: 0, y: 4.35, z: -7.08, width: 11.8, height: 6.65 };
const SCREEN_SAMPLE_COLUMNS = 7;
const SCREEN_SAMPLE_ROWS = 5;

function isSegmentBlockedBySeatBack(
  origin: readonly number[],
  target: readonly number[],
  seat: CinemaSeat,
): boolean {
  const boxMin = [seat.x - 0.29, seat.y + 0.04, seat.z + 0.155];
  const boxMax = [seat.x + 0.29, seat.y + 0.82, seat.z + 0.285];
  let tMin = 0;
  let tMax = 1;

  for (let axis = 0; axis < 3; axis += 1) {
    const direction = target[axis] - origin[axis];
    if (Math.abs(direction) < 1e-8) {
      if (origin[axis] < boxMin[axis] || origin[axis] > boxMax[axis]) return false;
      continue;
    }

    let near = (boxMin[axis] - origin[axis]) / direction;
    let far = (boxMax[axis] - origin[axis]) / direction;
    if (near > far) [near, far] = [far, near];
    tMin = Math.max(tMin, near);
    tMax = Math.min(tMax, far);
    if (tMin > tMax) return false;
  }

  return tMax >= 0 && tMin <= 1;
}

function clampScore(score: number): number {
  return Math.max(0, Math.min(100, score));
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
  const targetScreen = [SCREEN.x, SCREEN.y, SCREEN.z] as const;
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

export function assessSeatView(seat: CinemaSeat, seats: CinemaSeat[]): SeatViewAssessment {
  const eye = [seat.x, seat.y + SEATED_EYE_HEIGHT_METERS, seat.z];
  const screenLeft = SCREEN.x - SCREEN.width / 2;
  const screenTop = SCREEN.y + SCREEN.height / 2;
  const obstacles = seats.filter((other) => other.row < seat.row);
  let visibleSamples = 0;
  const totalSamples = SCREEN_SAMPLE_COLUMNS * SCREEN_SAMPLE_ROWS;

  for (let row = 0; row < SCREEN_SAMPLE_ROWS; row += 1) {
    for (let column = 0; column < SCREEN_SAMPLE_COLUMNS; column += 1) {
      const target = [
        screenLeft + ((column + 0.5) / SCREEN_SAMPLE_COLUMNS) * SCREEN.width,
        screenTop - ((row + 0.5) / SCREEN_SAMPLE_ROWS) * SCREEN.height,
        SCREEN.z,
      ];
      const blocked = obstacles.some((obstacle) => isSegmentBlockedBySeatBack(eye, target, obstacle));
      if (!blocked) visibleSamples += 1;
    }
  }

  const horizontalDistance = Math.hypot(SCREEN.x - eye[0], SCREEN.z - eye[2]);
  const distanceMeters = Math.hypot(horizontalDistance, SCREEN.y - eye[1]);
  const horizontalAngleDegrees =
    (Math.atan2(Math.abs(SCREEN.x - eye[0]), Math.abs(eye[2] - SCREEN.z)) * 180) / Math.PI;
  const verticalAngleDegrees =
    (Math.atan2(SCREEN.y - eye[1], horizontalDistance) * 180) / Math.PI;
  const visibility = Math.round((visibleSamples / totalSamples) * 100);
  const viewingAngle = clampScore(
    (clampScore(100 - (horizontalAngleDegrees / 45) * 100) +
      clampScore(100 - (Math.abs(verticalAngleDegrees) / 35) * 100)) /
      2,
  );
  const distance = clampScore(100 - Math.abs(distanceMeters - 12) * 8);

  return {
    visibleScreenPercent: visibility,
    distanceMeters,
    horizontalAngleDegrees,
    verticalAngleDegrees,
    comfortScore: Math.round(visibility * 0.5 + viewingAngle * 0.3 + distance * 0.2),
    comfortFactors: { visibility, viewingAngle, distance },
  };
}

export function rankSeatRecommendations(
  seats: CinemaSeat[],
  options: SeatRecommendationOptions,
): SeatRecommendation[] {
  const eligible = seats
    .filter((seat) => options.maximumPrice === undefined || seat.simulatedPrice <= options.maximumPrice)
    .map((seat) => ({ seat, assessment: assessSeatView(seat, seats) }))
    .filter(({ assessment }) => assessment.visibleScreenPercent >= options.minimumVisibilityPercent);

  if (eligible.length === 0) return [];

  const minimumPrice = Math.min(...eligible.map(({ seat }) => seat.simulatedPrice));
  const maximumPrice = Math.max(...eligible.map(({ seat }) => seat.simulatedPrice));

  return eligible
    .map(({ seat, assessment }) => {
      const priceScore = maximumPrice === minimumPrice
        ? 100
        : ((maximumPrice - seat.simulatedPrice) / (maximumPrice - minimumPrice)) * 100;
      const score = options.goal === "comfort"
        ? assessment.comfortScore
        : options.goal === "price"
          ? priceScore
          : assessment.comfortScore * 0.7 + priceScore * 0.3;

      return { seat, assessment, score: Math.round(score) };
    })
    .sort((left, right) =>
      right.score - left.score ||
      right.assessment.comfortScore - left.assessment.comfortScore ||
      left.seat.simulatedPrice - right.seat.simulatedPrice ||
      Math.abs(left.seat.seat - 8) - Math.abs(right.seat.seat - 8) ||
      left.seat.id.localeCompare(right.seat.id),
    );
}
