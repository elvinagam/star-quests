import type { Metadata } from "next";
import SpaceExpedition from "../../components/SpaceExpedition";

export const metadata: Metadata={
  title:"Space Explorers | Ulduz Discovery Lab",
  description:"Explore a cinematic research outpost, teach Robo about space, investigate gravity, and design a rover."
};

export default function SpacePage(){return <SpaceExpedition/>;}
