import type { Metadata } from "next";
import { RoomBooking } from "@/components/room/room-booking";
import "./room.css";

export const metadata: Metadata = {
  title: "The Room",
  description:
    "Look down on the dining room from the roof, see which tables are free tonight and choose yours. A concept reservation demo for Ember & Oak, a fictional wood-fired restaurant.",
};

export default function RoomPage() {
  return (
    <section className="hall-page pal-grove" data-pal="grove">
      <RoomBooking />
    </section>
  );
}
