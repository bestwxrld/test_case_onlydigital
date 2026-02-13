import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Navigation, A11y } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "../HistoricalDatesBlock.scss";
import type { HistoricalDatesBlockProps } from "./types";
import { clampIndex, formatIndex } from "./utils";
import { useCircleAnimation } from "./hooks/useCircleAnimation";
import { useYearsAnimation } from "./hooks/useYearsAnimation";
import { useEventsAnimation } from "./hooks/useEventsAnimation";

export const HistoricalDatesBlock: React.FC<HistoricalDatesBlockProps> = ({
  title,
  periods,
  initialIndex = 0
}) => {
  const safePeriods = useMemo(() => periods.slice(0, 6), [periods]);
  const maxIndex = Math.max(safePeriods.length - 1, 0);
  const [activeIndex, setActiveIndex] = useState(() =>
    clampIndex(initialIndex, 0, maxIndex)
  );
  const [isCircleAnimating, setIsCircleAnimating] = useState(false);

  const leftYearRef = useRef<HTMLSpanElement>(null);
  const rightYearRef = useRef<HTMLSpanElement>(null);
  const eventsRef = useRef<HTMLDivElement>(null);
  const pointRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hasRenderedRef = useRef(false);
  const hasCircleRenderedRef = useRef(false);
  const circleRotationRef = useRef({ value: 0 });

  const rawId = useId();
  const instanceId = rawId.replace(/[^a-zA-Z0-9-_]/g, "");
  const prevButtonClass = `timeline-events-prev-${instanceId}`;
  const nextButtonClass = `timeline-events-next-${instanceId}`;

  const handlePeriodChange = useCallback(
    (nextIndex: number) => {
      if (nextIndex === activeIndex) {
        return;
      }

      setIsCircleAnimating(true);
      setActiveIndex(nextIndex);
    },
    [activeIndex]
  );

  useEffect(() => {
    setActiveIndex((previousValue) =>
      clampIndex(previousValue, 0, Math.max(safePeriods.length - 1, 0))
    );
  }, [safePeriods.length]);

  const activePeriod = safePeriods[activeIndex];

  useCircleAnimation({
    activeIndex,
    periodsCount: safePeriods.length,
    pointRefs,
    circleRotationRef,
    hasCircleRenderedRef,
    setIsCircleAnimating
  });

  useYearsAnimation({
    activePeriod,
    leftYearRef,
    rightYearRef,
    hasRenderedRef
  });

  useEventsAnimation({
    activePeriod,
    isCircleAnimating,
    eventsRef
  });

  if (safePeriods.length < 2 || !activePeriod) {
    return null;
  }

  return (
    <section className="timeline-block">
      <div className="timeline-block__line timeline-block__line--v1" />
      <div className="timeline-block__line timeline-block__line--v2" />
      <div className="timeline-block__line timeline-block__line--v3" />
      <div className="timeline-block__line timeline-block__line--h1" />

      <div className="timeline-block__inner">
        <header className="timeline-block__header">
          <h2 className="timeline-block__title">{title}</h2>
        </header>

        <div className="timeline-block__years">
          <span ref={leftYearRef} className="timeline-block__year timeline-block__year--from" />
          <span ref={rightYearRef} className="timeline-block__year timeline-block__year--to" />
        </div>

        <p className="timeline-block__mobile-period">{activePeriod.label}</p>

        <div className="timeline-block__circle-wrap">
          <div className="timeline-block__circle">
            {safePeriods.map((period, index) => {
              const isActive = index === activeIndex;

              return (
                <button
                  key={period.id}
                  ref={(node) => {
                    pointRefs.current[index] = node;
                  }}
                  className={`timeline-block__point ${isActive ? "is-active" : ""}`}
                  type="button"
                  onClick={() => handlePeriodChange(index)}
                  aria-label={`Период ${index + 1}: ${period.label}`}
                >
                  <span className="timeline-block__point-index">{index + 1}</span>
                  {isActive && <span className="timeline-block__point-label">{period.label}</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="timeline-block__controls">
          <p className="timeline-block__period-state">
            {formatIndex(activeIndex + 1)}/{formatIndex(safePeriods.length)}
          </p>

          <div className="timeline-block__period-nav">
            <button
              type="button"
              className="timeline-block__period-btn"
              disabled={activeIndex === 0}
              aria-label="Предыдущий период"
              onClick={() => handlePeriodChange(Math.max(activeIndex - 1, 0))}
            >
              <span aria-hidden="true">&#8249;</span>
            </button>
            <button
              type="button"
              className="timeline-block__period-btn"
              disabled={activeIndex === safePeriods.length - 1}
              aria-label="Следующий период"
              onClick={() =>
                handlePeriodChange(Math.min(activeIndex + 1, safePeriods.length - 1))
              }
            >
              <span aria-hidden="true">&#8250;</span>
            </button>
          </div>

          <div className="timeline-block__period-dots" aria-label="Список периодов">
            {safePeriods.map((period, index) => {
              const isSelected = index === activeIndex;
              return (
                <button
                  key={period.id}
                  type="button"
                  aria-label={`Перейти к периоду ${index + 1}`}
                  className={`timeline-block__period-dot ${isSelected ? "is-active" : ""}`}
                  onClick={() => handlePeriodChange(index)}
                />
              );
            })}
          </div>
        </div>

        <div
          ref={eventsRef}
          className={`timeline-block__events ${isCircleAnimating ? "is-waiting" : ""}`}
        >
          <Swiper
            key={activePeriod.id}
            modules={[Navigation, A11y]}
            navigation={{
              prevEl: `.${prevButtonClass}`,
              nextEl: `.${nextButtonClass}`
            }}
            spaceBetween={80}
            slidesPerView={3}
            breakpoints={{
              0: {
                slidesPerView: 2,
                spaceBetween: 24
              },
              640: {
                slidesPerView: 2,
                spaceBetween: 30
              },
              1024: {
                slidesPerView: 3,
                spaceBetween: 80
              }
            }}
          >
            {activePeriod.events.map((event) => (
              <SwiperSlide key={`${activePeriod.id}-${event.year}`}>
                <article className="timeline-block__event-card">
                  <h3 className="timeline-block__event-year">{event.year}</h3>
                  <p className="timeline-block__event-text">{event.text}</p>
                </article>
              </SwiperSlide>
            ))}
          </Swiper>

          <button
            type="button"
            className={`timeline-block__events-prev ${prevButtonClass}`}
            aria-label="Предыдущее событие"
          >
            <span aria-hidden="true">&#8249;</span>
          </button>

          <button
            type="button"
            className={`timeline-block__events-next ${nextButtonClass}`}
            aria-label="Следующее событие"
          >
            <span aria-hidden="true">&#8250;</span>
          </button>
        </div>
      </div>
    </section>
  );
};
