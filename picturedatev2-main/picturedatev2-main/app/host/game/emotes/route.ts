import { NextResponse } from "next/server";
import { EmoteData } from "../gameTypes";

export async function GET(req: Request) {
  const res = NextResponse.json({
    spin: {
      emoji: "🔄",
      duration: 1,
      ease: "easeInOut",
      animation: { rotate: 360 },
      reset: { rotate: 0 },
    },
    ghost: {
      emoji: "👻",
      duration: 2,
      ease: [0.13, 0.95, 0.95, 0.13],
      animation: { opacity: [1, 0, 0, 1], y: [0, 10, 10, 0] },
    },
    party: {
      emoji: "🥳",
      duration: 2,
      ease: "linear",
      animation: { rotate: [0, 10, -20, 10, -20, 10, 0] },
      playingEmote: "party",
    },
    hearts: {
      emoji: "😍",
      duration: 4,
      playingEmote: "hearts",
    },
    jump: {
      emoji: "🦘",
      duration: 2,
      ease: "easeInOut",
      animation: {
        scaleY: [1, 0.65, 1, 1, 1, 1],
        y: [0, 0, 0, -50, 0, 0, 0, 0],
        originY: [1, 1],
      },
      reset: {
        originY: 0.5,
      },
    },
    fight: {
      emoji: "⚔️",
      duration: 2,
      playingEmote: "fight",
      animation: {
        scale: [1, 1.05, 1, 1.05, 1, 1.05, 1, 1.05, 1, 1.05, 1, 1.05, 1],
      },
    },
    test: {
      emoji: "↗️",
      duration: 2,
      animation: {
        rotate: [0, 360, 720],
        scale: [1, 1.35, 1],
      },
      reset: { rotate: 0 },
    },
  } as EmoteData);
  res.headers.set("Access-Control-Allow-Origin", "*");
  res.headers.set("Access-Control-Allow-Methods", "GET");
  return res;
}
