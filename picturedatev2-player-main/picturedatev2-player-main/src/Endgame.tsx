import { useContext, useEffect, useRef, useState } from "react";
import { AppContextType, GameState } from "./types";
import { motion } from "framer-motion";
import { AppContext } from "./App";
import Character from "./Character";

const Endgame = ({ state }: { state: GameState }) => {
  const { settings, emotes, socket, player, data } = useContext(
    AppContext
  ) as AppContextType;

  const [revealed, setRevealed] = useState(false);
  const canPlayEmote = useRef<number | null>(null);
  const [emote, setEmote] = useState<
    { type: string; time: number } | undefined
  >(undefined);

  useEffect(() => {
    socket.on("reveal", () => {
      setRevealed(true);
    });

    return () => {
      socket.off("reveal");
    };
  }, [socket]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full h-full flex flex-col items-center justify-center px-4 relative"
    >
      <div
        // onClick={() => setRevealed((r) => !r)}
        className={`flex flex-col items-center absolute duration-300 ${
          revealed ? "top-8 translate-y-0" : "top-1/2 -translate-y-1/2"
        }`}
      >
        <div className="text-5xl font-bold text-sky-400">PictureDate!</div>
        <div className="w-full flex justify-center">
          <WaitingForResults revealed={revealed} />
        </div>
      </div>

      {revealed && (
        <>
          <motion.div
            className=" bg-white p-1 flex flex-col rounded-sm scale-[1.5] shadow w-40 "
            animate={{
              opacity: [0, 1],
            }}
          >
            {/* <Image src="/curtain.png" alt="Curtain" width={500} height={500} /> */}
            <Character
              editable={false}
              emotes={emotes}
              emote={emote}
              podium={true}
            />
            <div className="flex items-center px-1.5 mb-1">
              <div
                className={`min-w-8 min-h-8 font-bold ${
                  data.pos === 2
                    ? "bg-gray-300"
                    : data.pos === 1
                    ? "bg-[#ffbf00]"
                    : data.pos === 3
                    ? "bg-[#CD7F32]"
                    : "bg-sky-400"
                } rounded-full flex items-center justify-center shadow mr-2`}
              >
                {data.pos}
              </div>
              <div className="font-bold shrink leading-[20px]">
                {player.name}
              </div>
            </div>
            <motion.div
              className="absolute top-3 opacity-0 right-3 translate-x-1/2 -translate-y-1/2 bg-sky-400 w-16 h-16 rounded-full shadow-xl flex scale-75 items-center justify-center z-30"
              animate={{
                opacity: [0, 1],
              }}
              initial={{
                opacity: 0,
              }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 1 }}
            >
              <div className="rotate-12 leading-4 text-center">
                {player.score} <br /> Points
              </div>
            </motion.div>
          </motion.div>
          {settings &&
            settings.emotes === "true" &&
            emotes &&
            data.pos <= 3 && (
              <motion.div
                animate={{
                  opacity: [0, 1],
                }}
                className="absolute left-0 bottom-0 w-full md:w-[115%] md:-translate-x-[7.5%] h-[100px] bg-sky-400 rounded-t-md overflow-x-auto flex items-center px-6 gap-10"
              >
                {Object.entries(emotes).map(([key, emote]) => {
                  return (
                    <Emote
                      emoji={emote.emoji}
                      play={() => {
                        if (
                          !canPlayEmote.current ||
                          Date.now() > canPlayEmote.current
                        ) {
                          canPlayEmote.current =
                            Date.now() + emote.duration * 1000;
                          setEmote({ type: key, time: Date.now() });
                          socket.emit("emote", key);
                        }
                      }}
                      key={key}
                    />
                  );
                })}
              </motion.div>
            )}
        </>
      )}
    </motion.div>
  );
};

const WaitingForResults = ({ revealed }: { revealed: boolean }) => {
  const [dots, setDots] = useState(0);

  useEffect(() => {
    if (revealed) return;
    const interval = setInterval(() => {
      setDots((dots) => (dots + 1) % 3);
    }, 500);
    return () => clearInterval(interval);
  }, [revealed]);

  return (
    <div className="bg-sky-400 px-4 py-1 rounded-lg text-3xl font-bold shadow-md text-center mx-2 mt-4">
      {revealed ? (
        "Game Results"
      ) : (
        <>
          Waiting for results
          <span className="relative text-transparent">
            ...
            <span className="absolute left-0 text-black">
              {".".repeat(dots + 1)}
            </span>
          </span>
        </>
      )}
    </div>
  );
};

const Emote = ({ emoji, play }: { emoji: string; play: any }) => {
  return (
    <div
      onClick={play}
      className="w-14 h-14 rounded-xl flex items-center justify-center text-5xl drop-shadow-lg cursor-pointer select-none active:translate-y-0.5 duration-75"
    >
      {emoji}
    </div>
  );
};

export default Endgame;
