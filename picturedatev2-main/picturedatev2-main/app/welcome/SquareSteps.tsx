"use client";
import React, { useEffect, useRef, useState } from "react";

const SquareSteps = ({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children?: any;
}) => {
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
      }
      h-[500px] w-[400px] max-w-full rounded-xl border-[1px] border-gray-700/40 bg-slate-400/10 px-7 flex flex-col items-center z-30 backdrop-blur-3xl`}
    >
      <div className="flex w-full">
        <div className="rounded-full size-[80px] font-bold bg-sky-400 text-white flex items-center justify-center text-4xl mt-5 numbermove">
          {number}
        </div>
        <div className="text-white text-4xl ml-10 mt-10">{title}</div>
      </div>
      {children}
    </div>
  );
};

export default SquareSteps;
