import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Star Quests | Ulduz Discovery Lab",
  description: "A universe of discovery. Four worlds, one extraordinary journey.",
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
