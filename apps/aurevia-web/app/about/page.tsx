import type { Metadata } from "next";
import { AboutScreens } from "@/components/about/about-screens";

export const metadata: Metadata = {
  title: "About",
  description: "The vision behind Aurevia Estates, a fictional premium developer concept.",
};

export default function AboutPage() {
  return <AboutScreens />;
}
