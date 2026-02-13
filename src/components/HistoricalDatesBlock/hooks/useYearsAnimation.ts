import { useLayoutEffect, type MutableRefObject } from "react";
import { gsap } from "gsap";
import type { TimelinePeriod } from "../types";

interface UseYearsAnimationParams {
  activePeriod?: TimelinePeriod;
  leftYearRef: MutableRefObject<HTMLSpanElement | null>;
  rightYearRef: MutableRefObject<HTMLSpanElement | null>;
  hasRenderedRef: MutableRefObject<boolean>;
}

const YEAR_MORPH_DURATION = 1.65;

const parseYear = (value: string): number => {
  const digits = value.replace(/\D/g, "");
  const parsed = Number(digits);
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatYear = (value: number, length: number): string =>
  Math.round(value).toString().padStart(length, "0");

export const useYearsAnimation = ({
  activePeriod,
  leftYearRef,
  rightYearRef,
  hasRenderedRef
}: UseYearsAnimationParams): void => {
  useLayoutEffect(() => {
    if (!activePeriod || !leftYearRef.current || !rightYearRef.current) {
      return;
    }

    const fromLength = Math.max(activePeriod.rangeStart.toString().length, 4);
    const toLength = Math.max(activePeriod.rangeEnd.toString().length, 4);

    const updateYearNodes = (startYear: number, endYear: number) => {
      if (!leftYearRef.current || !rightYearRef.current) {
        return;
      }

      leftYearRef.current.textContent = formatYear(startYear, fromLength);
      rightYearRef.current.textContent = formatYear(endYear, toLength);
    };

    const targetStart = activePeriod.rangeStart;
    const targetEnd = activePeriod.rangeEnd;

    if (!hasRenderedRef.current) {
      updateYearNodes(targetStart, targetEnd);
      hasRenderedRef.current = true;
      return;
    }

    const startValue = parseYear(leftYearRef.current.textContent ?? targetStart.toString());
    const endValue = parseYear(rightYearRef.current.textContent ?? targetEnd.toString());

    if (startValue === targetStart && endValue === targetEnd) {
      updateYearNodes(targetStart, targetEnd);
      return;
    }

    const state = {
      start: startValue,
      end: endValue
    };

    const yearsTween = gsap.to(state, {
      start: targetStart,
      end: targetEnd,
      duration: YEAR_MORPH_DURATION,
      ease: "power1.out",
      onUpdate: () => {
        updateYearNodes(state.start, state.end);
      },
      onComplete: () => {
        updateYearNodes(targetStart, targetEnd);
      }
    });

    return () => {
      yearsTween.kill();
    };
  }, [activePeriod, leftYearRef, rightYearRef, hasRenderedRef]);
};
