import React, { useContext, useState } from "react";
import { AppContext } from "./App";
import { AppContextType } from "./types";
import Character from "./Character";
import { AnimatePresence, motion } from "framer-motion";

const InfoBar = () => {
  const { player, socket } = useContext(AppContext) as AppContextType;

  return (
    <div className="w-full p-2">
      <div className="w-full flex justify-between bg-sky-400 rounded items-center relative">
        <Character horizontal={true} transparent={true} />

        <div className="flex flex-col justify-center mr-2 bg-sky-400 p-2 rounded-xl">
          <div className="text-2xl font-bold text-nowrap">
            {player.score} pts
          </div>
          {/* <div className="text-2xl font-bold">#?</div> */}
        </div>
        <AnimatePresence>
          {player.answer && (
            <div className="absolute -right-2 -top-16 h-16 w-44 overflow-hidden">
              <motion.div
                className="w-full h-full absolute left-0 top-full flex items-center justify-end overflow-visible pr-2"
                animate={{ top: 0 }}
                exit={{ top: "100%" }}
                transition={{ ease: "easeInOut", bounce: 1 }}
              >
                <motion.div
                  className={`w-40 h-12 rounded-full bg-sky-400 shadow-lg flex items-center justify-center text-2xl font-bold`}
                  initial={{ scale: 1, backgroundColor: "rgb(56, 189, 248)" }}
                  animate={{
                    scale: [1, 1.1, 1],
                    backgroundColor: player.answer.bullseye
                      ? "#ffbf00"
                      : "rgb(56, 189, 248)",
                  }}
                  transition={{ delay: 0.3, duration: 0.35 }}
                >
                  +{player.answer.score} pts
                </motion.div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default InfoBar;
