import { useLayoutEffect, type MutableRefObject } from "react";
import { gsap } from "gsap";
import type { TimelinePeriod } from "../types";

interface UseEventsAnimationParams {
  activePeriod?: TimelinePeriod;
  isCircleAnimating: boolean;
  eventsRef: MutableRefObject<HTMLDivElement | null>;
}

export const useEventsAnimation = ({
  activePeriod,
  isCircleAnimating,
  eventsRef
}: UseEventsAnimationParams): void => {
  useLayoutEffect(() => {
    if (!activePeriod || !eventsRef.current) {
      return;
    }

    if (isCircleAnimating) {
      gsap.set(eventsRef.current, { autoAlpha: 0, y: 0 });
      return;
    }

    const cards = eventsRef.current.querySelectorAll(".timeline-block__event-card");
    const eventsTween = gsap.fromTo(
      eventsRef.current,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.28, ease: "power1.out" }
    );
    const cardsTween = gsap.fromTo(
      cards,
      { autoAlpha: 0, y: 26 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.52,
        stagger: 0.08,
        ease: "power2.out"
      }
    );

    return () => {
      eventsTween.kill();
      cardsTween.kill();
    };
  }, [activePeriod, isCircleAnimating, eventsRef]);
};
