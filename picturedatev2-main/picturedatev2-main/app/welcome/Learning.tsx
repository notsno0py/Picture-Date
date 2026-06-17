"use client";
import React, { useEffect, useRef, useState } from "react";

const Learning = () => {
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
      { threshold: 0.4 } // trigger animation when 50% of the element is in view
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
     w-full flex justify-evenly mt-[300px] flex-col sm:flex-row`}
    >
      <div className="shrink-0 ml-10 lg:ml-0">
        <div className="text-7xl leading-[90px]">
          Learning
          <br /> Made
          <br /> <span className="font-bold">Fun.</span>
        </div>
        <div className="text-3xl sm:text-4xl rounded-xl h-full w-[500px] max-w-full py-7 pr-2 mt-[50px]">
          Guess the dates of iconic events like the moon landing! <br />
          PictureDate turns history into an exciting game, helping you learn and
          remember while still having fun.
        </div>
      </div>
      <div className="flex justify-center shrink-0 scale-75 sm:scale-50 lg:scale-75 xl:scale-100 relative sm:right-56 sm:bottom-44 lg:right-0 lg:bottom-0">
        <div className="h-[700px] relative shrink-0">
          <img src="/phone.png" alt="phone" className="h-full fadebottom" />
          <img
            src="/moonlanding.png"
            alt="moonlanding"
            className="w-[325px] h-[225px] object-cover absolute right-[65px] scale-50 sm:scale-100 sm:right-[550px] 2xl:-right-24 top-[320px] sm:top-[600px] lg:top-64 rounded-md shadow-lg -translate-y-full translate-x-1/2"
          />
        </div>
      </div>
    </div>
  );
};

export default Learning;
