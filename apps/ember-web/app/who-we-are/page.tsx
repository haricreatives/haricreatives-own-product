import type { Metadata } from "next";
import Link from "next/link";
import { HandsStage } from "@/components/who/hands-stage";
import { HouseRules } from "@/components/who/house-rules";
import { brand } from "@/data/ember";
import { creditUrl, photoUrl, stations } from "@/data/who";
import "./who.css";

export const metadata: Metadata = {
  title: "Who We Are",
  description:
    "A dark kitchen, six pairs of hands and one fire. Move the light to meet the people behind Ember & Oak, a fictional wood-fired restaurant designed by HARICREATIVES.",
};

/**
 * /who-we-are: a day in the kitchen told through hands, lit by the visitor
 * (HandsStage), then the house rules, then who really made this. The restaurant
 * is invented, and the last section says so in plain words.
 */
export default function WhoWeArePage() {
  return (
    <>
      <HandsStage />

      <section className="rules pal-hearth" data-pal="hearth">
        <div className="wrap rules-inner">
          <h2 data-split>House rules</h2>
          <HouseRules />
        </div>
      </section>

      <section className="truth pal-grove" data-pal="grove">
        <div className="wrap">
          <h2 data-split>And who we really are</h2>
          <div className="truth-cols">
            <p className="truth-lead" data-ignite>
              Ember &amp; Oak doesn&rsquo;t exist. There&rsquo;s no kitchen, no staff and no wine left over from last
              night.
            </p>
            <div className="truth-body">
              <p>
                We&rsquo;re HARICREATIVES, an independent creative studio. We made this restaurant up to show how a
                website can let you feel a place before you&rsquo;ve been there.
              </p>
              <p>
                The hands are real. They belong to people in photographs shared on Pexels, none of whom has anything
                to do with this project. Our thanks to the eight photographers below.
              </p>
              <div className="truth-actions">
                <a className="btn btn-primary" href={brand.hubUrl} target="_blank" rel="noreferrer">
                  Visit HARICREATIVES
                </a>
                <Link className="btn btn-ghost" href="/room">
                  Choose a table
                </Link>
              </div>
            </div>
          </div>

          <ul className="truth-photos">
            {stations.map((s) => (
              <li key={s.key} style={{ flexGrow: s.photo.width / s.photo.height }}>
                <a href={creditUrl(s.photo.id)} target="_blank" rel="noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoUrl(s.key, true)}
                    alt=""
                    width={s.photo.width}
                    height={s.photo.height}
                    loading="lazy"
                  />
                  <span>{s.photo.credit}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
