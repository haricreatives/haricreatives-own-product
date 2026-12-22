"use client";

import { useState } from "react";
import { partySizes } from "@/data/ember";

export function ReserveForm() {
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div className="reserve-done" role="status">
        <p className="reserve-done-title">That&apos;s the idea.</p>
        <p>
          In a real build this would check the book and hold your table. Ember &amp; Oak is a
          concept demo, so no reservation has been made.
        </p>
        <button type="button" className="btn btn-ghost" onClick={() => setSubmitted(false)}>
          Start over
        </button>
      </div>
    );
  }

  return (
    <form
      className="reserve-form"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
      }}
    >
      <div className="reserve-row">
        <label className="field">
          <span>Date</span>
          <input type="date" name="date" required />
        </label>
        <label className="field">
          <span>Time</span>
          <input type="time" name="time" required />
        </label>
        <label className="field">
          <span>Party</span>
          <select name="party" defaultValue="" required>
            <option value="" disabled>
              Choose…
            </option>
            {partySizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="field">
        <span>Name</span>
        <input type="text" name="name" placeholder="Who shall we hold it for?" required />
      </label>

      <button type="submit" className="btn btn-primary reserve-submit">
        Request the table
      </button>
      <p className="reserve-fineprint">
        Concept demo — this form doesn&apos;t send anything or hold a real table.
      </p>
    </form>
  );
}
