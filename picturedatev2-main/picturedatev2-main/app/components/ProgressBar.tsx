import React from "react";

const ProgressBar = ({ max, value }: { max: number; value: number }) => {
  return (
    <div className="flex items-center">
      <div className="bg-sky-200 w-60 h-5 rounded-full relative">
        <div
          className="absolute top-0 left-0 h-5 rounded-full bg-sky-400 duration-300 ease-out"
          style={{
            width: `${(value / max) * 100}%`,
          }}
        ></div>
      </div>
      <div className="ml-2 font-bold">{`${Math.floor(
        (value / max) * 100
      )}%`}</div>
    </div>
  );
};

export default ProgressBar;
