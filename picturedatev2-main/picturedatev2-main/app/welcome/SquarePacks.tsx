"use client";
import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

const SquarePacks = ({
  title,
  children,
  price,
  freetrial,
}: {
  title: string;
  children?: any;
  price: any;
  freetrial: string;
}) => {
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(false);
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 } // trigger animation when 50% of the element is in view
    );

    const element = el.current;
    if (element) observer.observe(element);

    return () => observer.disconnect(); // cleanup observer on unmount
  }, []);
  return (
    <div
      ref={el}
      className={`duration-[1.5s] ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-20"
      } h-[650px] max-w-full w-[500px] rounded-xl border-[1px] border-gray-700/40 bg-slate-400/10 px-7 flex flex-col relative z-30 backdrop-blur-3xl`}
    >
      <div className="text-white text-6xl font-bold mt-10">{title}</div>
      <div className="text-white text-xl mt-8">{children}</div>
      <div className="text-white text-xl absolute bottom-8 left-10">
        {freetrial}
      </div>
      <div className="text-white absolute bottom-8 left-10 text-5xl">
        {price}
      </div>
      <motion.img
        animate={{
          x: [0, 5, 0],
        }}
        whileHover={{
          x: 20,
          transition: {
            duration: 0.2,
          },
        }}
        transition={{
          duration: 1,
          repeat: Infinity,
        }}
        className="absolute right-16 bottom-7 text-white invert w-16 h-16 cursor-pointer"
        src="/icons/arrow_right.svg"
        onClick={() => {
          router.push("/login?signup=true");
        }}
      />
    </div>
  );
};

export default SquarePacks;
