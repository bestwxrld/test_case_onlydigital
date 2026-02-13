export const clampIndex = (value: number, min: number, max: number): number => {
  if (value < min) {
    return min;
  }

  if (value > max) {
    return max;
  }

  return value;
};

export const formatIndex = (value: number): string =>
  value.toString().padStart(2, "0");

export const toCartesian = (
  angleInDegrees: number,
  radius: number
): { x: number; y: number } => {
  const angleInRadians = (angleInDegrees * Math.PI) / 180;

  return {
    x: Math.cos(angleInRadians) * radius,
    y: Math.sin(angleInRadians) * radius
  };
};
