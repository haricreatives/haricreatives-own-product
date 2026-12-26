import { Counter } from "@/components/counter/counter";
import { Hero } from "@/components/hero/hero";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Opening } from "@/components/opening/opening";
import { Say } from "@/components/say/say";
import { Sleep } from "@/components/sleep/sleep";

export default function HomePage() {
  return (
    <>
      <a className="skip" href="#content">
        Skip to the page
      </a>
      <SiteHeader />
      <main id="content">
        <Hero />
        <Sleep />
        <Counter />
        <Say />
        <Opening />
      </main>
      <SiteFooter />
    </>
  );
}
