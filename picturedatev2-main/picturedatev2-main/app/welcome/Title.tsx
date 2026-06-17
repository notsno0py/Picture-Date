"use client";
import React, { useEffect, useRef, useState } from "react";

const Title = () => {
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
      } w-full text-center text-7xl mt-[200px]`}
    >
      Quick. Simple. Effortless.
    </div>
  );
};

export default Title;
