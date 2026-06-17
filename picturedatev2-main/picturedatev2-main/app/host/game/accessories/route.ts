import { NextResponse } from "next/server";
import { AccessoryData } from "../gameTypes";

export async function GET(req: Request) {
  const res = NextResponse.json({
    santa: {
      image: "/accessories/santa.png",
      scale: 1,
      x: 35,
      y: -25,
      rotate: 17,
    },
    crown: {
      image: "/accessories/crown.png",
      scale: 0.8,
      x: -25,
      y: -25,
      rotate: -18,
    },
    sunglasses: {
      image: "/accessories/sunglasses.png",
      scale: 1,
      x: 0,
      y: 30,
      rotate: 0,
    },
    headphones: {
      image: "/accessories/headphones.png",
      scale: 1.3,
      x: 0,
      y: 8,
      rotate: 0,
    },
    devil: {
      image: "/accessories/devil.png",
      scale: 1,
      x: 0,
      y: -30,
      rotate: 0,
    },
    sombrero: {
      image: "/accessories/sombrero.png",
      scale: 1.3,
      x: -5,
      y: -20,
      rotate: 0,
    },
    school: {
      image: "/accessories/school.png",
      scale: 1.7,
      x: 5,
      y: -10,
      rotate: 0,
    },
  } as AccessoryData);
  res.headers.set("Access-Control-Allow-Origin", "*");
  res.headers.set("Access-Control-Allow-Methods", "GET");
  return res;
}
