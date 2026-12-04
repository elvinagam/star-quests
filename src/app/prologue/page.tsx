import type { Metadata } from "next";
import Prologue from "../../components/prologue/Prologue";
import "./prologue.css";

export const metadata: Metadata = {
  title: "Star Quests · Season One: The Universe Builders",
  description: "Four worlds have gone dark. Robo has been waiting for you.",
};

export default function ProloguePage() { return <Prologue />; }
