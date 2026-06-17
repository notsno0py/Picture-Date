import React, { useContext, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AppContext } from "../App";
import { AppContextType, MONTHS } from "../types";
import Character from "../Character";

const PostQuestion = () => {
  const { player, data, socket, settings } = useContext(
    AppContext
  ) as AppContextType;
  const [bullseye, setBullseye] = useState(false);
  const [scoreboard, setScoreboard] = useState<
    | {
        name: string;
        score: number;
        pos: number;
        icon: string;
      }[]
    | null
  >(null);

  useEffect(() => {
    if (player.answer && player.answer.bullseye) {
      setTimeout(() => setBullseye(true), 350);
    } else setBullseye(false);
  }, [player.answer]);

  useEffect(() => {
    socket.on("scoreboard", (scoreboard: any) => {
      if (!scoreboard.final) setScoreboard(scoreboard.lb);
      for (const entry of scoreboard.lb) {
        if (entry.name === player.name) {
          data.pos = entry.pos + 1;
        }
      }
    });

    return () => {
      socket.off("scoreboard");
    };
  }, [socket, data, player.name]);

  return (
    <div className="w-full">
      {scoreboard ? (
        <div
          className={`w-full flex flex-col items-center ${
            scoreboard.length < 3
              ? ""
              : scoreboard[0].pos === 0
              ? "fadebottom"
              : scoreboard[scoreboard.length - 1].name === player.name
              ? "fadetop"
              : "fadeboth"
          }`}
        >
          {scoreboard.map((entry, i) => (
            <div
              className="bg-sky-400 w-[100%] shadow-md rounded-xl scale-[0.93] flex justify-between items-center"
              key={i}
            >
              <div className="flex items-center">
                <div className="-mr-4 ml-2 text-xl font-bold">
                  #{entry.pos + 1}
                </div>
                <Character
                  horizontal={true}
                  customPlayer={entry}
                  transparent={true}
                />
              </div>

              <div className="text-2xl font-bold mr-6">{entry.score}</div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <h1 className="text-3xl text-sky-400 font-bold mb-2">
            {bullseye ? "Bullseye! 🎯" : "Your answer:"}
          </h1>
          <h1 className="text-3xl px-6 py-1 font-bold bg-sky-400 rounded relative overflow-hidden inline-block">
            {bullseye && (
              <motion.div
                className="absolute top-0 left-0 w-full h-full bg-[#ffbf00] blur-sm"
                initial={{ x: "-122%", scale: 1.4 }}
                animate={{ x: -0 }}
                transition={{ bounce: 0, duration: 1, delay: 0.35 }}
              ></motion.div>
            )}

            {data.selected[0] === -1 ||
            (settings!.dateMode === "month" || settings!.dateMode === "day"
              ? data.selected[1] === -1
              : false) ||
            (settings!.dateMode === "day" ? data.selected[2] === -1 : false) ? (
              <>
                <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center">
                  No answer!
                </div>
                <div className="opacity-0">No answer!</div>
              </>
            ) : (
              <>
                <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center">
                  {settings!.dateMode === "day" && data.selected[2]}{" "}
                  {(settings!.dateMode === "month" ||
                    settings!.dateMode === "day") &&
                    MONTHS[data.selected[0]]}{" "}
                  {data.selected[1]}
                </div>
                <div className="opacity-0">
                  {settings!.dateMode === "day" && data.selected[2]}{" "}
                  {(settings!.dateMode === "month" ||
                    settings!.dateMode === "day") &&
                    MONTHS[data.selected[0]]}{" "}
                  {data.selected[1]}
                </div>
              </>
            )}
          </h1>
        </>
      )}
    </div>
  );
};

export default PostQuestion;
