"use client";

import { useState } from "react";
import { houseRules } from "@/data/who";

/** Four rules, set large. Opening one gives the reason for it. */
export function HouseRules() {
  const [open, setOpen] = useState(0);
  return (
    <ul className="rules-list">
      {houseRules.map(({ rule, reason }, i) => (
        <li key={rule} className={`rule${open === i ? " is-open" : ""}`}>
          <h3>
            <button
              type="button"
              aria-expanded={open === i}
              aria-controls={`rule-${i}`}
              onClick={() => setOpen((v) => (v === i ? -1 : i))}
            >
              {rule}
            </button>
          </h3>
          <div id={`rule-${i}`} className="rule-reason" inert={open !== i}>
            <p>{reason}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
