import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "TreeForge — Monte Carlo Tree Search Lab", description: "Play against an AI that imagines thousands of futures with Monte Carlo Tree Search. See UCB scores, visit counts and win probabilities for every move. 100% client-side, no API keys." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
