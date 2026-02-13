import { useLayoutEffect, type MutableRefObject } from "react";
import { gsap } from "gsap";
import { CIRCLE_RADIUS, START_ANGLE_DEG } from "../constants";
import { toCartesian } from "../utils";

interface UseCircleAnimationParams {
  activeIndex: number;
  periodsCount: number;
  pointRefs: MutableRefObject<Array<HTMLButtonElement | null>>;
  circleRotationRef: MutableRefObject<{ value: number }>;
  hasCircleRenderedRef: MutableRefObject<boolean>;
  setIsCircleAnimating: (value: boolean) => void;
}

export const useCircleAnimation = ({
  activeIndex,
  periodsCount,
  pointRefs,
  circleRotationRef,
  hasCircleRenderedRef,
  setIsCircleAnimating
}: UseCircleAnimationParams): void => {
  useLayoutEffect(() => {
    if (!periodsCount) {
      return;
    }

    const angleStep = 360 / periodsCount;
    const positionPoints = (rotationOffset: number) => {
      for (let index = 0; index < periodsCount; index += 1) {
        const node = pointRefs.current[index];
        if (!node) {
          continue;
        }

        const angle = START_ANGLE_DEG + index * angleStep + rotationOffset;
        const point = toCartesian(angle, CIRCLE_RADIUS);

        gsap.set(node, {
          xPercent: -50,
          yPercent: -50,
          x: point.x,
          y: point.y
        });
      }
    };

    if (!hasCircleRenderedRef.current) {
      circleRotationRef.current.value = -activeIndex * angleStep;
      positionPoints(circleRotationRef.current.value);
      hasCircleRenderedRef.current = true;
      setIsCircleAnimating(false);
      return;
    }

    const currentRotation = circleRotationRef.current.value;
    const rawTarget = -activeIndex * angleStep;
    const shortestDelta = ((rawTarget - currentRotation + 540) % 360) - 180;
    const targetRotation = currentRotation + shortestDelta;

    setIsCircleAnimating(true);

    let isCurrent = true;
    const rotateTween = gsap.to(circleRotationRef.current, {
      value: targetRotation,
      duration: 0.95,
      ease: "power2.inOut",
      onUpdate: () => {
        positionPoints(circleRotationRef.current.value);
      },
      onComplete: () => {
        if (isCurrent) {
          setIsCircleAnimating(false);
        }
      }
    });

    const activePoint = pointRefs.current[activeIndex];
    const activePointTween = activePoint
      ? gsap.fromTo(
          activePoint,
          { scale: 0.88 },
          { scale: 1, duration: 0.5, delay: 0.18, ease: "back.out(1.8)" }
        )
      : undefined;

    return () => {
      isCurrent = false;
      rotateTween.kill();
      activePointTween?.kill();
    };
  }, [
    activeIndex,
    periodsCount,
    pointRefs,
    circleRotationRef,
    hasCircleRenderedRef,
    setIsCircleAnimating
  ]);
};
