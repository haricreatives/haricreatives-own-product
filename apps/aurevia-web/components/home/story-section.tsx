import Link from "next/link";
import { FramedImage } from "@/components/media/framed-image";
import { mediaUrl } from "@/lib/media";

const chapters = [
  { title: "Nature", text: "Light, air, and the land held in view." },
  { title: "Design", text: "Proportion and materials, kept quiet." },
  { title: "Community", text: "Shared places scaled for ordinary days." },
  { title: "Legacy", text: "Care over time, stated as intent, not a guarantee." },
];

export function StorySection() {
  return (
    <section className="section section-ivory screen" data-screen id="vision">
      <div className="wrap story-grid">
        <div className="story">
          <p className="eyebrow">The Aurevia story</p>
          <h2 className="display">Spaces that live beyond time</h2>
          <p>
            We believe meaningful places begin with thoughtful design — balancing architecture, nature, and the
            everyday rituals of life.
          </p>
          <p className="muted">
            This is a fictional developer. The rooms pictured here are concept studies, not photographs of a finished
            estate.
          </p>
          <Link className="text-link" href="/about">
            Read the vision
          </Link>
        </div>
        <div className="story-images">
          <FramedImage
            className="frame-tall"
            src={mediaUrl("aurevia-story-materials")}
            alt="Concept interior of a living room opening through glass to a mountain valley."
            sizes="(min-width: 800px) 70vw, 100vw"
            parallax
            depth
          />
          <FramedImage
            className="frame-tall frame-offset"
            src={mediaUrl("aurevia-story-living")}
            alt="Concept bedroom with timber walls, warm lamps, and a balcony toward distant hills."
            sizes="(min-width: 800px) 50vw, 90vw"
            parallax
            depth
          />
        </div>
      </div>
      <div className="wrap">
        <div className="chapter-row">
          {chapters.map((chapter) => (
            <article key={chapter.title}>
              <h3>{chapter.title}</h3>
              <p>{chapter.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
