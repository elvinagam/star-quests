import type { Metadata } from "next";
import LookDev from "../../components/lookdev/LookDev";
import "./lookdev.css";

export const metadata: Metadata = {
  title: "Look-dev · Space world | Elm Discovery Lab",
  description: "Two art directions for the Space world, rendered live: Storybook and Dusk.",
};

export default function LookDevPage() { return <LookDev />; }
