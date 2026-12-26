"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { DoughLook, Topping } from "@/components/dough/engine";
import { DAY, OVEN } from "@/components/dough/light";
import { useDough } from "@/components/dough/use-dough";
import { Passage } from "@/components/stage/passage";
import { Risen } from "@/components/stage/risen";
import { stage as page } from "@/components/stage/stage";
import { useCue } from "@/components/stage/use-cue";
import { filmOn } from "@/lib/motion";
import { dayKey, isOpenDay, longDay, openDays } from "@/data/hours";

const MAX = 12;
const GROUND = "#cf2049";
const RAW = { bake: 0, rise: 0.25 };
const BAKED = { bake: 1, rise: 1 };
const FIRST: DoughLook = { ...RAW, dark: 0.5, topping: "plain", flour: 0.7, ground: GROUND, edge: null };

const TOPPINGS: { id: Topping; label: string; words: string }[] = [
  { id: "plain", label: "Plain", words: "plain" },
  { id: "sesame", label: "Sesame", words: "with sesame" },
  { id: "poppy", label: "Poppy seed", words: "with poppy seed" },
  { id: "sugar", label: "Pearl sugar", words: "with pearl sugar" },
];
const IDEAS = ["Sorry", "Mum is 60", "Marry me"];
/** Dough needs two nights’ notice. */
const NOTICE = 2;

const bakeWord = (dark: number) => (dark < 34 ? "pale" : dark < 70 ? "golden" : "dark");

export function Say() {
  const id = useId();
  const stage = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLParagraphElement>(null);
  const [text, setText] = useState("Sorry");
  const [dark, setDark] = useState(50);
  const [topping, setTopping] = useState<Topping>("plain");
  const { dough, ready } = useDough({ stage, holder, text: word, look: FIRST, toppings: true, frame: true });
  const root = useRef<HTMLElement>(null);
  const seen = useCue(root);

  const shown = text.trim() || "Sorry";
  const buns = [...shown].filter((c) => c.trim()).length;

  // Make the word as large as the board allows, then knead it.
  useLayoutEffect(() => {
    const el = word.current;
    const board = holder.current;
    if (!el || !board) return;
    const fit = () => {
      el.style.fontSize = "100px";
      const wide = el.getBoundingClientRect().width / 100;
      const size = Math.min((board.clientWidth * 0.9) / wide, board.clientHeight * 0.62);
      el.style.fontSize = `${size}px`;
      dough.current?.measure();
    };
    fit();
    void document.fonts.ready.then(fit);
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, [dough, shown, ready]);

  // While you type it is dough. Stop typing and it goes into the oven.
  useEffect(() => {
    const d = dough.current;
    if (!d) return;
    d.bakeTime = 1.7;
    d.set(RAW, true);
    if (filmOn() && !seen) return;
    d.jolt(0.45);
    if (!filmOn()) {
      const oven = setTimeout(() => d.set(BAKED), 700);
      return () => clearTimeout(oven);
    }
    // Into the dark, heat from below, and out again into the light.
    d.shine(DAY, 6);
    const steps = [
      setTimeout(() => d.shine(OVEN, 5), 550),
      setTimeout(() => d.set(BAKED), 850),
      setTimeout(() => {
        d.shine(DAY, 3.2);
        d.jolt(0.7);
      }, 2750),
    ];
    return () => steps.forEach(clearTimeout);
  }, [dough, shown, ready, seen]);

  useEffect(() => dough.current?.set({ dark: dark / 100, topping }), [dough, dark, topping, ready]);

  const save = async () => {
    const file = await dough.current?.picture();
    if (!file) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = `${shown.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "dough"}.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  };

  return (
    <Passage
      hold={150}
      over={75}
      from="#cf2049"
      to="#fdfdff"
      gone={0.5}
      onTravel={(t) => page.veil?.show("blind", t)}
    >
      <section className="say" id="say" data-cue="" ref={root}>
        <div className="say-head">
          <h2 className="h2">
            <Risen>Say it in dough</Risen>
          </h2>
          <p>
            Late again? Type it and we bake it. Every letter is a bun of its own, so a good apology also
            counts as breakfast.
          </p>
        </div>

        <div className="say-desk">
          <div className="say-work">
            <div className={`say-board${ready ? " is-dough" : ""}`} ref={stage}>
              <p className="say-word" ref={word} aria-hidden>
                {shown}
              </p>
              <div className="dough-layer" ref={holder} aria-hidden />
            </div>

            <div className="say-tools">
              <div className="field">
                <label htmlFor={`${id}-text`}>What should it say?</label>
                <input
                  id={`${id}-text`}
                  className="say-input"
                  value={text}
                  maxLength={MAX}
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(e) => setText(e.target.value.replace(/[^\p{L}\p{M}\p{N} !?&'’.,+-]/gu, ""))}
                />
                <p className="say-ideas">
                  Or try
                  {IDEAS.map((idea) => (
                    <button type="button" key={idea} onClick={() => setText(idea)}>
                      {idea}
                    </button>
                  ))}
                </p>
              </div>

              <div className="field">
                <label htmlFor={`${id}-dark`}>How long in the oven?</label>
                <input
                  id={`${id}-dark`}
                  className="oven"
                  type="range"
                  min={0}
                  max={100}
                  value={dark}
                  aria-valuetext={bakeWord(dark)}
                  onChange={(e) => setDark(Number(e.target.value))}
                />
                <p className="ends" aria-hidden>
                  <span>Pale and soft</span>
                  <span>Dark and crisp</span>
                </p>
              </div>

              <fieldset className="field">
                <legend>And on top?</legend>
                <div className="tops">
                  {TOPPINGS.map((t) => (
                    <label key={t.id} className={`top top-${t.id}`}>
                      <input
                        type="radio"
                        name={`${id}-top`}
                        checked={topping === t.id}
                        onChange={() => setTopping(t.id)}
                      />
                      <span>{t.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
          </div>

          <Ask
            order={`“${shown}”, ${buns} ${buns === 1 ? "bun" : "buns"}, ${bakeWord(dark)}, ${
              TOPPINGS.find((t) => t.id === topping)!.words
            }`}
            buns={buns}
            onSave={ready ? save : undefined}
          />
        </div>
      </section>
    </Passage>
  );
}

function Ask({ order, buns, onSave }: { order: string; buns: number; onSave?: () => void }) {
  const id = useId();
  const [first, setFirst] = useState<Date | null>(null);
  const [day, setDay] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ day?: string; email?: string }>({});
  const [sent, setSent] = useState<string | null>(null);

  useEffect(() => setFirst(openDays(new Date(), 1, NOTICE)[0] ?? null), []);

  const check = () => {
    const out: typeof errors = {};
    const [y, m, d] = day.split("-").map(Number);
    const date = y && m && d ? new Date(y, m - 1, d) : null;
    if (!date) out.day = "Pick a day.";
    else if (first && date < first) out.day = `Too soon for the dough. The earliest is ${longDay(first)}.`;
    else if (!isOpenDay(date)) out.day = "We’re closed on Mondays and Tuesdays.";
    if (!email.trim()) out.email = "Leave an address, so we can answer.";
    else if (!/^\S+@\S+\.\S{2,}$/.test(email.trim())) out.email = "That address isn’t complete yet.";
    return { out, date };
  };

  if (sent) {
    return (
      <div className="ask" role="status">
        <p className="h3">That would be your order</p>
        <p>{sent}</p>
        <p>Overslept is a made-up bakery, so nothing has been sent and your address has not been kept.</p>
        <button type="button" className="btn btn-line" onClick={() => setSent(null)}>
          Change something
        </button>
      </div>
    );
  }

  return (
    <form
      className="ask"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const { out, date } = check();
        setErrors(out);
        if (out.day) document.getElementById(`${id}-day`)?.focus();
        else if (out.email) document.getElementById(`${id}-email`)?.focus();
        else if (date) setSent(`${order}, for ${longDay(date)}.`);
      }}
    >
      <p className="ask-sum">
        <strong>{order}.</strong> {buns === 1 ? "Feeds one." : `One each for ${buns} people.`}
      </p>
      <div className="fields">
        <div className="field">
          <label htmlFor={`${id}-day`}>When do you need it?</label>
          <input
            id={`${id}-day`}
            type="date"
            min={first ? dayKey(first) : undefined}
            value={day}
            aria-invalid={!!errors.day}
            aria-describedby={`${id}-day-help`}
            onChange={(e) => {
              setDay(e.target.value);
              setErrors({ ...errors, day: undefined });
            }}
          />
          <p
            id={`${id}-day-help`}
            className={errors.day ? "error" : "help"}
            role={errors.day ? "alert" : undefined}
          >
            {errors.day ?? "Two nights’ notice, please."}
          </p>
        </div>
        <div className="field">
          <label htmlFor={`${id}-email`}>Your email</label>
          <input
            id={`${id}-email`}
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? `${id}-email-help` : undefined}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors({ ...errors, email: undefined });
            }}
          />
          {errors.email && (
            <p id={`${id}-email-help`} className="error" role="alert">
              {errors.email}
            </p>
          )}
        </div>
      </div>
      <div className="row">
        <button type="submit" className="btn btn-berry">
          Ask us to bake it
        </button>
        {onSave && (
          <button type="button" className="btn btn-line" onClick={onSave}>
            Save the picture
          </button>
        )}
      </div>
    </form>
  );
}
