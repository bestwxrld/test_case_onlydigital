import React from "react";
import { HistoricalDatesBlock } from "./components/HistoricalDatesBlock";
import { timelinePeriods } from "./data/timelinePeriods";

export const App: React.FC = () => {
  return (
    <main className="page">
      <HistoricalDatesBlock
        title="Исторические даты"
        periods={timelinePeriods}
        initialIndex={5}
      />
    </main>
  );
};
