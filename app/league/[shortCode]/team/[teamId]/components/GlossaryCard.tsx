import React from "react";
import { BENCH_TABLE_STAT_COLUMNS } from "./RosterCard/lineup_columns";

const GlossaryCard = () => {
  return (
    <div className="p-6 bg-base-200/50 rounded-xl">
      <h2 className="text-xl font-bold mb-4">
        Fantasy League Glossary
      </h2>
      <div className="divider"></div>
      <ul className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-4">
        {BENCH_TABLE_STAT_COLUMNS.map((col) => (
          <li key={col.key}>
            <p className="text-xs sm:text-sm">
              <strong>{col.label}</strong> – {col.tooltip ?? col.label}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default GlossaryCard;
