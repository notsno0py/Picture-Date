"use client";
import React, { useEffect, useRef, useState } from "react";

const SquareDesign = ({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: string;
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
      className={`duration-[1500ms] ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-20"
      } h-[450px] w-[350px] max-w-full border-[1px] border-gray-700/40 bg-slate-400/10 flex flex-col items-center px-7 rounded-xl z-30 backdrop-blur-3xl shrink-0`}
    >
      <div
        className={`mt-10 duration-[1500ms] delay-200 ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-20"
        }`}
      >
        <img src={icon} alt="icon" className="size-20" />
      </div>
      <div
        className={`text-4xl text-white mt-6 font-bold duration-[1500ms] ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-20"
        }`}
      >
        {title}
      </div>
      <div
        className={`text-xl text-white text-center mt-8 duration-[1500ms] ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-20"
        }`}
      >
        {description}
      </div>
    </div>
  );
};

export default SquareDesign;
