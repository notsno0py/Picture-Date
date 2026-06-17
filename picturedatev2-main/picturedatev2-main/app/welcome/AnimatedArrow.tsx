"use client";
import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const draw = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: (i: any) => {
    const delay = 1 + i * 0.5;
    return {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { delay, type: "spring", duration: 1.5, bounce: 0 },
        opacity: { delay, duration: 0.01 },
      },
    };
  },
};

function isInViewport(elementRef: React.RefObject<HTMLElement>): boolean {
  if (!elementRef.current) return false;

  const rect = elementRef.current.getBoundingClientRect();
  const windowHeight =
    window.innerHeight || document.documentElement.clientHeight;
  const windowWidth = window.innerWidth || document.documentElement.clientWidth;

  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= windowHeight &&
    rect.right <= windowWidth
  );
}

const AnimatedArrow = ({
  path,
  width,
  height,
  extra,
}: {
  path: string;
  width: number;
  height: number;
  extra: number;
}) => {
  const played = useRef(false);
  const elementRef = useRef<HTMLDivElement>(null);
  const [v, sv] = useState<boolean>(false);

  useEffect(() => {
    if (played.current) return;
    const inter = setInterval(() => {
      if (isInViewport(elementRef)) {
        played.current = true;
        sv(true);
        clearInterval(inter);
      }
    }, 250);

    return () => {
      clearInterval(inter);
    };
  }, [sv]);

  return (
    <div
      ref={elementRef}
      className="hidden 2xl:block"
      style={{
        width: width,
        height: height,
        marginTop: 0, // 100
        position: "relative",
        marginLeft: extra,
      }}
    >
      <motion.svg
        className="absolute top-0 left-1/2 -translate-x-1/2"
        width={500}
        height={500}
        viewBox={"0 0 500 500"}
        animate="visible"
        initial="hidden"
      >
        {v && (
          <motion.path
            // animate={{ opacity: [0, 1] }}
            fill={"transparent"}
            variants={draw}
            stroke={"rgb(56, 189, 248)"}
            style={{
              strokeWidth: 7,
              strokeLinecap: "round",
              strokeLinejoin: "round",
            }}
            d={path}
          />
        )}
      </motion.svg>
    </div>
  );
};

export default AnimatedArrow;
