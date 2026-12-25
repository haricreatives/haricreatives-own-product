import type { Metadata } from "next";
import { MenuBook } from "@/components/menu/menu-book";

export const metadata: Metadata = {
  title: "The Menu",
  description:
    "A short, fire-written concept menu for Ember & Oak — a fictional wood-fired kitchen, read as an open book. Illustrative dishes, nothing to order.",
};

export default function MenuPage() {
  return (
    <div className="menu-book-page pal-cellar" data-pal="cellar">
      <MenuBook />
    </div>
  );
}
