import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";

const Timer = ({ time, onDone }: { time: number; onDone: any }) => {
  const [secs, setSecs] = useState(time);
  const isDone = useRef(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecs((o) => (o > 0 ? o - 1 : o));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (secs <= 0 && !isDone.current) {
      isDone.current = true;
      onDone();
    }
  }, [secs, onDone, isDone]);
  return (
    <div className="bg-sky-400 w-20 h-20 rounded-full shadow-xl flex items-center justify-center text-4xl font-bold">
      {secs}
    </div>
  );
};

const SkipButton = ({ onClick }: { onClick: any }) => {
  const [clicked, setClicked] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
      }}
      transition={{
        duration: 0.2,
        ease: "easeOut",
      }}
      onClick={() => {
        if (clicked) return;
        setClicked(true);
        onClick();
      }}
      className={`h-[100px] w-[200px] fixed right-[-125px] top-[calc(50vh-50px)] bg-sky-400 rounded-full flex hover:right-[5px] hover:flex-row-reverse pl-3 hover:pr-3 duration-300 ease-in-out items-center justify-between group/start cursor-pointer`}
    >
      <div className="h-full absolute left-[8px] flex items-center group-hover/start:left-[128px] duration-300 group-hover/start:duration-300 ease-in-out">
        <span className="material-symbols-outlined text-6xl">
          arrow_forward
        </span>
      </div>

      <span className="text-4xl font-bold flex-1 text-center duration-100 group-hover/start:duration-500 opacity-0 group-hover/start:opacity-100 pr-10">
        Skip
      </span>
    </motion.div>
  );
};

const Question = ({
  num,
  picture,
  time,
  total,
  onDone,
}: {
  num: number;
  picture: string;
  time: number;
  total: number;
  onDone: any;
}) => {
  return (
    <motion.div
      className="w-full h-full flex flex-col items-center justify-center py-5 relative"
      animate={{ opacity: 1 }}
      initial={{ opacity: 0 }}
      exit={{ opacity: 0 }}
    >
      <h1 className="bg-sky-400 px-8 py-2 rounded-lg text-4xl font-bold shadow-md text-center mx-2">
        When was this picture taken?
      </h1>
      <div className="flex-1 flex items-center">
        <img
          alt="Image"
          src={picture}
          className="h-[80vh] rounded-xl shadow-xl object-cover max-w-[80vw] min-w-[29vw]"
        />
      </div>
      <div className="absolute left-4 top-0 h-full flex items-center">
        <Timer time={time} onDone={onDone} />
      </div>
      <div className="absolute right-2 bottom-2 text-sky-500 font-bold text-2xl">
        Picture {num} of {total}
      </div>
      <SkipButton onClick={onDone} />
    </motion.div>
  );
};

export default Question;
