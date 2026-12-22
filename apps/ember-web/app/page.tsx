import Image from "next/image";
import { ArrowRight, Flame } from "lucide-react";
import { ReserveForm } from "@/components/reserve-form";
import { brand, dishes, tenets } from "@/data/ember";
import { BASE_PATH } from "../zone";

const STATEMENT = "Nothing leaves the kitchen that hasn't met the flame.";

// Image srcs are prefixed with the zone basePath explicitly: raw <img> tags are
// not basePath-aware, and next/image does not add basePath to its optimizer
// `url` param either — and the public folder is served under basePath — so both
// kinds of image must point at BASE_PATH/images/… to resolve.
const asset = (path: string) => `${BASE_PATH}${path}`;

export default function HomePage() {
  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="hero pal-grove" id="top" data-pal="grove">
        <div className="hero-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="hero-img"
            data-parallax
            src={asset("/images/hero-dining.jpg")}
            alt="A warm, candlelit dining room with guests at tables and wine poured in low light."
          />
          <div className="hero-scrim" />
        </div>

        <div className="hero-content wrap" data-hero-content>
          <p className="eyebrow" data-hero-fade>
            <Flame size={15} aria-hidden /> {brand.kitchen} · a fictional study
          </p>
          <h1 className="hero-title" data-hero-title>
            {brand.tagline}
          </h1>
          <p className="hero-lede" data-hero-fade>
            {brand.intro}
          </p>
          <div className="hero-actions" data-hero-fade>
            <a className="btn btn-primary" href="#reserve">
              Reserve a table
            </a>
            <a className="btn btn-ghost" href="#menu">
              See the menu <ArrowRight size={16} aria-hidden />
            </a>
          </div>
        </div>

        <div className="hero-cue" aria-hidden="true">
          <span />
          Scroll
        </div>
      </section>

      {/* ---------- The Fire / tenets ---------- */}
      <section className="story pal-grove" id="story" data-pal="grove">
        <span className="chapter-index" data-chapter aria-hidden="true">
          01
        </span>
        <div className="wrap">
          <p className="section-eyebrow" data-reveal>
            The Fire
          </p>
          <h2 className="story-statement" data-ignite>
            We build a fire every afternoon and let it decide the menu.
          </h2>
          <div className="tenets" data-reveal-group>
            {tenets.map((tenet) => (
              <article className="tenet" key={tenet.title}>
                <h3>{tenet.title}</h3>
                <p>{tenet.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Pinned statement scene with ember "burn" fill ---------- */}
      <section className="statement pal-cellar" data-scene data-pal="cellar">
        <div className="statement-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="statement-img"
            data-scene-img
            src={asset("/images/fire-statement.jpg")}
            alt="Dark, glistening slices of fire-seared beef resting under warm light."
          />
          <div className="statement-scrim" />
        </div>
        <span className="chapter-index is-ghost" data-chapter aria-hidden="true">
          02
        </span>
        <div className="statement-content wrap">
          <p className="fill" data-scene-text>
            <span className="fill-base">{STATEMENT}</span>
            <span className="fill-ink" data-fill-ink aria-hidden="true">
              {STATEMENT}
            </span>
          </p>
        </div>
      </section>

      {/* ---------- Menu (horizontal pinned gallery) ---------- */}
      <section className="menu pal-hearth" id="menu" data-pal="hearth" data-rail>
        <div className="menu-rail">
          <div className="menu-track" data-rail-track>
            <div className="menu-intro">
              <span className="chapter-index is-ink" aria-hidden="true">
                03
              </span>
              <p className="section-eyebrow">From the board</p>
              <h2 className="menu-title">Signature plates</h2>
              <p className="menu-sub">
                A sample from a menu that shifts with the season. Illustrative dishes for a concept —
                no prices, nothing to order.
              </p>
              <span className="menu-hint" aria-hidden="true">
                Keep scrolling <ArrowRight size={16} />
              </span>
            </div>

            {dishes.map((dish, i) => (
              <article className="menu-card" key={dish.name}>
                <div className="menu-card-media">
                  <Image
                    src={asset(dish.image)}
                    alt={dish.imageAlt}
                    fill
                    sizes="(max-width: 820px) 100vw, 34rem"
                    className="menu-card-img"
                  />
                  <span className="menu-card-no" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="menu-card-body">
                  <p className="dish-note">{dish.note}</p>
                  <h3>{dish.name}</h3>
                  <p>{dish.body}</p>
                </div>
              </article>
            ))}

            <div className="menu-outro">
              <p className="section-eyebrow">The rest</p>
              <h3>And whatever the fire gives us that night.</h3>
              <a className="btn btn-primary" href="#reserve">
                Reserve a table
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- The hands at the fire (chef) ---------- */}
      <section className="chef pal-slate" data-pal="slate">
        <span className="chapter-index" data-chapter aria-hidden="true">
          04
        </span>
        <div className="wrap chef-grid">
          <div className="chef-media" data-clip data-reveal-left>
            <Image
              src={asset("/images/chef.jpg")}
              alt="A cook plating a dish beneath warm golden heat lamps at the pass."
              fill
              sizes="(max-width: 860px) 100vw, 45vw"
              className="chef-img"
            />
          </div>
          <div className="chef-copy" data-reveal-right>
            <p className="section-eyebrow">The hands at the fire</p>
            <h2 data-split>Cooking with fire is mostly patience.</h2>
            <p>
              Someone tends the coals from mid-afternoon — building heat, moving embers, reading the
              smoke. By service, the fire is exactly where it needs to be, and every plate is
              finished by hand at the pass.
            </p>
            <p>
              It&apos;s a slower way to cook. It&apos;s also the only way we know to get this flavour.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- The Room ---------- */}
      <section className="room pal-slate" id="room" data-pal="slate">
        <div className="room-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="room-img"
            data-parallax
            src={asset("/images/interior.jpg")}
            alt="A dark, warm dining room with pendant lights and timber tables."
          />
          <div className="room-scrim" />
        </div>
        <span className="chapter-index is-ghost" data-chapter aria-hidden="true">
          05
        </span>
        <div className="room-content wrap">
          <p className="section-eyebrow" data-reveal>
            The Room
          </p>
          <h2 data-split>Low light, long tables, the smell of oak smoke.</h2>
          <p data-reveal>
            The room is built around the fire — warm timber, soft light and enough space between
            tables to talk. Come as two or bring the whole table; the fire doesn&apos;t mind.
          </p>
        </div>
      </section>

      {/* ---------- Reserve ---------- */}
      <section className="reserve pal-grove" id="reserve" data-pal="grove">
        <span className="chapter-index" data-chapter aria-hidden="true">
          06
        </span>
        <div className="wrap reserve-grid">
          <div className="reserve-intro">
            <p className="section-eyebrow" data-reveal>
              Reserve
            </p>
            <h2 data-split>Pull up a chair by the fire.</h2>
            <p data-reveal>
              Tell us when and for how many. This is a concept demo, so nothing is actually booked —
              it&apos;s here to show the flow.
            </p>
            <ul className="reserve-hours" data-reveal>
              {brand.hours.map((row) => (
                <li key={row.day}>
                  <span>{row.day}</span>
                  <span>{row.time}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="reserve-panel" data-reveal-right>
            <ReserveForm />
          </div>
        </div>
      </section>
    </>
  );
}
