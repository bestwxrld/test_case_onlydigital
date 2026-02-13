export interface TimelineEvent {
  year: number;
  text: string;
}

export interface TimelinePeriod {
  id: string;
  label: string;
  rangeStart: number;
  rangeEnd: number;
  events: TimelineEvent[];
}

export interface HistoricalDatesBlockProps {
  title: string;
  periods: TimelinePeriod[];
  initialIndex?: number;
}
