"use client";
import { useState } from "react";

const PopperButton = ({
  text,
  src,
  action,
  className,
  opacity,
  always,
  confirm,
  actionData,
}: {
  text: string;
  src: string;
  action?: any;
  className?: string;
  opacity?: boolean;
  always?: boolean;
  confirm?: boolean;
  actionData?: any;
}) => {
  const [warn, setWarn] = useState(false);
  return (
    <div
      className="w-12 items-center group/hostbtn cursor-pointer"
      onClick={async () => {
        if (confirm) {
          if (warn) {
            setWarn(false);
            if (action) action(actionData);
          } else {
            setWarn(true);
          }
        }
      }}
    >
      <div className="flex flex-col items-center">
        <img src={src} alt={text} className={`${className} h-[40px]`} />
        <div
          className={`overflow-hidden opacity-100 duration-300 ${
            !(opacity || warn) &&
            "h-[1.5rem] md:h-0 md:group-hover/hostbtn:h-[1.5rem]"
          } ${
            always || warn
              ? ""
              : "md:opacity-0 md:group-hover/hostbtn:opacity-100"
          }`}
        >
          {warn ? "Confirm?" : text}
        </div>
      </div>
    </div>
  );
};

export default PopperButton;
