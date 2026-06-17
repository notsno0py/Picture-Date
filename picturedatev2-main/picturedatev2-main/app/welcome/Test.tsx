"use client";
import React from "react";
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

const Test = () => {
  return (
    <div>
      <motion.svg
        width={500}
        height={500}
        viewBox={"0 0 500 500"}
        animate="visible"
        initial="hidden"
      >
        <motion.path
          fill={"transparent"}
          variants={draw}
          stroke={"rgb(56, 189, 248)"}
          style={{
            strokeWidth: 7,
            strokeLinecap: "round",
            strokeLinejoin: "round",
          }}
          d="M 167.131 45.472 C 192.377 8.411 249.112 -2.147 262.75 28.294 C 276.387 58.736 252.035 134.716 232.065 212.158 C 212.096 289.599 196.511 368.501 195.78 419.398 C 195.049 470.295 209.173 493.188 237.179 481.011 C 265.185 468.835 307.072 421.59 328.259 396.506 C 349.446 371.423 349.933 368.5 350.176 367.039 L 350.419 365.578 L 354.71 391.096 L 350.737 365.556 L 326.333 375.205"
        />
      </motion.svg>
    </div>
  );
};

export default Test;
