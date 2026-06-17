"use client";
import React from "react";

const Switcher = ({ value, setValue }: { value: boolean; setValue: any }) => {
  return (
    <div
      className={`w-20 h-10 ${
        value ? "bg-sky-400/50" : "bg-red-400/50"
      } rounded-full relative cursor-pointer transition-all duration-300 ease-in-out`}
      onClick={() => setValue(!value)}
    >
      <div
        className={`absolute top-1 ${
          value ? "bg-sky-400 left-11" : "bg-red-400 left-1"
        } h-8 w-8 rounded-full transition-all duration-300 ease-in-out`}
      ></div>
    </div>
  );
};

export default Switcher;
