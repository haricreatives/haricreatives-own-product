import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, Flame } from "lucide-react";
import { ExploreRail } from "@/components/explore/explore-rail";
import { sequence } from "@/data/ember";
import { BASE_PATH } from "../../zone";

export const metadata: Metadata = {
  title: "From fire to table",
  description:
    "The long version of the Ember & Oak fire sequence: six steps from the first split log to the plate at your table. A fictional wood-fired kitchen, told in detail.",
};

// Raw <img> and next/image srcs both need the zone basePath (see app/page.tsx).
const asset = (path: string) => `${BASE_PATH}${path}`;
const stepNo = (i: number) => String(i + 1).padStart(2, "0");
const stepId = (i: number) => `step-${stepNo(i)}`;

/**
 * /explore — reached from the "Explore more" CTA on the last scene of the home
 * fire sequence. It opens on the same candlelit table that scene 06 ends on,
 * then tells each of the six scenes in full. Every chapter comes from the same
 * `sequence` list, so the two never drift apart.
 *
 * Motion is the site's shared vocabulary, driven by <Motion/>: the hero opens
 * like a lens and its words rise, chapter photos wipe in and drift, numbers
 * float, the lead line lights up as you read, notes stagger in.
 */
export default function ExplorePage() {
  const chapters = sequence.map((scene, i) => ({ ...scene, no: stepNo(i), id: stepId(i) }));

  return (
    <>
      {/* ---------- Hero: opens on the table scene 06 ended on ---------- */}
      <section className="hero x-hero pal-cellar" data-pal="cellar">
        <div className="hero-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="hero-img"
            data-parallax
            src={asset("/images/seq-table.jpg")}
            alt="A long candlelit table set for dinner, glasses and flowers glowing in the dark."
          />
          <div className="hero-scrim" />
        </div>

        <div className="hero-content wrap" data-hero-content>
          <p className="eyebrow" data-hero-fade>
            <Flame size={15} aria-hidden /> Explore · From fire to table
          </p>
          <h1 className="hero-title" data-hero-title>
            Six steps from the fire to your table.
          </h1>
          <p className="hero-lede" data-hero-fade>
            The home page shows a glimpse. This is the long version: how every plate at Ember &amp;
            Oak is made, from the first split log to the last slice. A fictional kitchen, told in
            detail.
          </p>
          <div className="hero-actions" data-hero-fade>
            <a className="btn btn-primary" href={`#${chapters[0]?.id ?? ""}`}>
              Start at the fire <ArrowDown size={16} aria-hidden />
            </a>
            <Link className="btn btn-ghost" href="/menu">
              See the menu <ArrowRight size={16} aria-hidden />
            </Link>
          </div>

          <nav className="x-index" aria-label="The six steps" data-hero-fade>
            <ol>
              {chapters.map((c) => (
                <li key={c.id}>
                  <a href={`#${c.id}`}>
                    <span className="x-index-no">{c.no}</span>
                    <span className="x-index-label">{c.kicker}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </section>

      {/* ---------- The six chapters ---------- */}
      <div className="x-steps" data-steps>
        <ExploreRail steps={chapters.map((c) => ({ id: c.id, no: c.no, label: c.kicker }))} />

        {chapters.map((c) => {
          const photo = c.detail.image ?? c.image;
          const alt = c.detail.imageAlt ?? c.imageAlt;
          const focus = c.detail.image ? c.detail.focus : c.focus;
          return (
            <section
              className={`x-step pal-${c.detail.pal}`}
              id={c.id}
              data-step
              data-pal={c.detail.pal}
              key={c.id}
              aria-labelledby={`${c.id}-title`}
            >
              <div className="x-step-media">
                <div className="x-step-photo" data-clip>
                  <div className="x-step-parallax" data-parallax>
                    <Image
                      src={asset(photo)}
                      alt={alt}
                      fill
                      sizes="100vw"
                      className="x-step-img"
                      style={focus ? { objectPosition: focus } : undefined}
                    />
                  </div>
                  <div className="x-step-scrim" />
                </div>
                <span className="x-step-no" data-drift aria-hidden="true">
                  {c.no}
                </span>
                <div className="x-step-head wrap">
                  <p className="section-eyebrow" data-reveal>
                    {c.no} · {c.kicker}
                  </p>
                  <h2 id={`${c.id}-title`} data-split>
                    {c.line}
                  </h2>
                </div>
              </div>

              <div className="x-step-body wrap">
                <p className="x-step-lead" data-ignite>
                  {c.detail.lead}
                </p>
                <div className="x-step-cols">
                  <div className="x-step-text" data-reveal>
                    {c.detail.body.map((para) => (
                      <p key={para.slice(0, 24)}>{para}</p>
                    ))}
                  </div>
                  <ul className="x-notes" data-reveal-group aria-label={`${c.kicker}: what to notice`}>
                    {c.detail.notes.map((note) => (
                      <li className="x-note" key={note.title}>
                        <h3>{note.title}</h3>
                        <p>{note.body}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* ---------- Close: back to the fire ---------- */}
      <section className="x-close pal-cellar" data-pal="cellar">
        <div className="x-close-media">
          <div className="x-close-parallax" data-parallax>
            <Image
              src={asset("/images/seq-bonfire.jpg")}
              alt="A small wood fire burning alone in the dark, sparks rising into the night."
              fill
              sizes="100vw"
              className="x-close-img"
              style={{ objectPosition: "50% 70%" }}
            />
          </div>
          <div className="x-close-scrim" />
        </div>
        <div className="x-close-content wrap">
          <p className="section-eyebrow" data-reveal>
            Your turn
          </p>
          <h2 data-split>The fire will be lit before you arrive.</h2>
          <p className="x-close-note" data-reveal>
            Ember &amp; Oak is a fictional study, so there is no real table to book. You can
            still look down on the room and choose one, to see how it would work.
          </p>
          <div className="hero-actions" data-reveal>
            <Link className="btn btn-primary" href="/room">
              Reserve a table
            </Link>
            <Link className="btn btn-ghost" href="/menu">
              See the full menu <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <Link className="x-replay" href="/#fire-sequence" data-reveal>
            Watch the six scenes again
          </Link>
        </div>
      </section>
    </>
  );
}
