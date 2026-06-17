import Image from "next/image";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, animate, useAnimationControls } from "framer-motion";
import JoinedPlayer from "./JoinedPlayer";
import { sleep } from "@/utils";
import {
  Accessory,
  AccessoryData,
  Emote,
  EmoteData,
  LeaderboardEntry,
} from "./gameTypes";

const Endgame = ({
  lb,
  emotes,
  reveal,
  finish,
  forceEmote,
  accessories,
}: {
  lb: {
    name: string;
    icon: string;
    points: number;
    pos: number;
    emote:
      | {
          type: Emote;
          time: number;
        }
      | undefined;
    accessory?: Accessory;
  }[];
  reveal: any;
  emotes: EmoteData | undefined;
  finish: any;
  forceEmote: any;
  accessories: AccessoryData | undefined;
}) => {
  const camera = useRef<any>(null);
  const flash = useRef<any>(null);
  const flashBg = useRef<any>(null);
  const spotlight = useRef<any>(null);
  const mainScreen = useRef<any>(null);

  const [flashPlayer, setFlashPlayer] = useState<any>(null);
  const flashPlayerControls = useAnimationControls();
  const [final, setFinal] = useState(false);
  const [scoreboard, setScoreboard] = useState(false);

  // const lb: any = [
  //   {
  //     name: "Ido Librach",
  //     icon: "45",
  //     pos: 1,
  //     points: 950,
  //   },
  //   {
  //     name: "Lido Ibrach",
  //     icon: "44",
  //     pos: 2,
  //     points: 500,
  //   },
  //   {
  //     name: "do brach",
  //     icon: "43",
  //     pos: 3,
  //     points: 250,
  //   },
  // ];

  const ran = useRef(false);

  const doFlash = useCallback(() => {
    animate(
      flash.current,
      {
        opacity: [0, 1, 0],
        scale: [0, 0, 1],
      },
      {
        duration: 0.5,
      }
    );
    animate(
      flashBg.current,
      {
        opacity: [0, 0, 0, 0, 0.3, 0.3, 0],
      },
      {
        duration: 0.8,
      }
    );
    animate(
      camera.current,
      {
        scale: [1, 0.98, 1.02, 1],
      },
      {
        duration: 0.5,
      }
    );
  }, [setFlashPlayer]);

  useEffect(() => {
    if (!flashPlayer) return;
    if (!flashPlayerControls) return;
    flashPlayerControls.start({
      transform: [
        "translateX(-50%) translateY(-160%) scale(2.2)",
        "translateX(-50%) translateY(-138%) scale(2.2) rotate(2.5deg)",
        "translateX(-50%) translateY(-116%) scale(2.2) rotate(-2.5deg)",
        "translateX(-50%) translateY(-94%) scale(2.2) rotate(2.5deg)",
        "translateX(-50%) translateY(-72%) scale(2.2) rotate(-2.5deg)",
        "translateX(-50%) translateY(-50%) scale(2.2)",
      ],
      top: ["0%", "50%"],
      transition: { duration: 1.7, ease: "linear" },
    });
    setTimeout(() => {
      forceEmote(flashPlayer.name, "party");
    }, 2000);
    if (flashPlayer.pos !== 1) {
      setTimeout(() => {
        console.log("start fade");
        flashPlayerControls.start({
          opacity: 0,
        });
      }, 4300);
    }
  }, [flashPlayer, flashPlayerControls]);

  const doSpotlight = useCallback(async () => {
    const gradient = (size: number) =>
      `radial-gradient(circle, rgba(255,255,255,0) 0%, rgba(255,255,255,0) ${
        size - 0.03
      }%, rgba(0,0,0,0.5) ${size}%, rgba(0,0,0,0.5) 100%)`;

    animate(
      spotlight.current,
      {
        background: [gradient(15), gradient(5), gradient(5)],
        opacity: [0, 1, 1],
        filter: ["blur(0px)", "blur(0px)"],
        x: ["60%", "0%"],
        y: ["100%", "-35%"],
        scale: [3, 3],
      },
      {
        duration: 5,
        ease: [0.25, 1.72, 0.13, 0.73],
      }
    );
    await sleep(5000);
    animate(
      spotlight.current,
      {
        background: [gradient(5), gradient(3.8), gradient(40)],
        opacity: [1, 1, 1, 0],
        filter: ["blur(0px)", "blur(0px)", "blur(0px)", "blur(10px)"],
      },
      {
        duration: 1,
      }
    );
  }, [spotlight]);

  useEffect(() => {
    const run = async () => {
      ran.current = true;
      await sleep(1000);
      if (lb[2]) {
        doFlash();
        await sleep(700);
        setFlashPlayer(lb[2]);
        reveal(lb[2].name);
        await sleep(5000);
      }
      if (lb[1]) {
        doFlash();
        await sleep(700);
        setFlashPlayer(lb[1]);
        reveal(lb[1].name);
        await sleep(5000);
      }
      doFlash();
      await sleep(700);
      doSpotlight();
      await sleep(5750);
      setFlashPlayer(lb[0]);
      reveal(lb[0].name);
      await sleep(3000);
      animate(
        camera.current,
        {
          opacity: 0,
        },
        {
          duration: 1,
        }
      );
      await sleep(800);
      setFinal(true);
      reveal(null);
      await sleep(2000);
      animate(mainScreen.current, { left: "-400px" }, { duration: 1 });
      await sleep(1000);
      setScoreboard(true);
      await sleep(500);
      forceEmote(lb[0].name, "party");
      if (lb[1]) forceEmote(lb[1].name, "party");
      if (lb[2]) forceEmote(lb[2].name, "party");
    };

    if (!ran.current) run();
  }, [doFlash, setFlashPlayer, lb, doSpotlight, setFinal, setScoreboard]);

  return (
    <div
      className="h-full w-full flex flex-col items-center justify-center relative"
      onClick={async () => {
        // await sleep(1000);
        // doFlash();
        // await sleep(700);
        // setFlashPlayer(lb[2]);
        // await sleep(5000);
        // doFlash();
        // await sleep(700);
        // setFlashPlayer(lb[1]);
        // await sleep(5000);
        // doFlash();
        // await sleep(700);
        // doSpotlight();
        // await sleep(5750);
        // setFlashPlayer(lb[0]);
        // await sleep(3000);
        // animate(
        //   camera.current,
        //   {
        //     opacity: 0,
        //   },
        //   {
        //     duration: 1,
        //   }
        // );
        // await sleep(800);
        // setFinal(true);
      }}
    >
      {!final && (
        <motion.div
          className="relative"
          ref={camera}
          animate={{ y: [5, -5, 5] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        >
          <Image src="/camera.png" alt="Camera" width={800} height={800} />
          <Image
            ref={flash}
            src="/flash.png"
            alt="Flash"
            width={200}
            height={200}
            className="absolute top-[70px] right-[125px] opacity-0"
          />
        </motion.div>
      )}

      {final && (
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 2 }}
          className="bg-sky-400 px-8 py-2 rounded-lg text-5xl font-bold shadow-md text-center mx-2 absolute top-6"
        >
          PictureDate Podium
        </motion.h1>
      )}

      {scoreboard && (
        <div className="absolute right-10 top-0 h-full flex items-center fade">
          <div className="flex flex-col max-h-[80%] min-w-[400px] overflow-y-auto gap-3">
            {lb.length > 3 && (
              <div className="flex justify-center mb-2">
                <h1 className="bg-sky-400 px-6 py-1 rounded-lg text-4xl font-bold shadow-md text-center mx-2">
                  Scoreboard
                </h1>
              </div>
            )}
            {lb.slice(3).map((entry, i) => (
              <ScoreboardEntryComponent
                key={i}
                accessories={accessories}
                entry={{
                  player: { name: entry.name, icon: entry.icon },
                  streak: 0,
                  score: entry.points,
                  posChange: 0,
                  newScore: 0,
                }}
                index={i + 3}
              />
            ))}
          </div>
          <button
            className="absolute right-0 bottom-6 bg-sky-400 px-6 py-2 rounded-md font-bold text-2xl hover:bg-sky-400/70"
            onClick={finish}
          >
            Finish game
          </button>
        </div>
      )}

      <div ref={mainScreen} className="absolute top-0 left-0 w-full h-full">
        {flashPlayer && (
          <motion.div
            animate={flashPlayerControls}
            key={flashPlayer.name}
            className={`absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[160%] p-1 flex flex-col scale-[2.2] rounded-sm w-40 shadow ${
              flashPlayer.pos === 1
                ? "gold"
                : flashPlayer.pos === 2
                ? "silver"
                : "bronze"
            }`}
          >
            {/* <Image src="/curtain.png" alt="Curtain" width={500} height={500} /> */}
            <JoinedPlayer
              icon={flashPlayer.icon}
              kick={() => {}}
              name={flashPlayer.name}
              podium={true}
              emotes={emotes}
              emote={lb[flashPlayer.pos - 1].emote}
              accessories={accessories}
              accesso={lb[flashPlayer.pos - 1].accessory}
            />
            <div className="flex items-center px-1.5 mb-1">
              <div
                className={`min-w-8 min-h-8 font-bold ${
                  flashPlayer.pos === 2
                    ? "bg-gray-300"
                    : flashPlayer.pos === 1
                    ? "bg-[#ffbf00]"
                    : "bg-[#CD7F32]"
                } rounded-full flex items-center justify-center shadow mr-2`}
              >
                {flashPlayer.pos}
              </div>
              <div className="font-bold shrink leading-[20px]">
                {flashPlayer.name}
              </div>
            </div>
            <motion.div
              className="absolute top-3 opacity-0 right-3 bg-sky-400 w-16 h-16 rounded-full shadow-xl flex items-center justify-center z-30"
              animate={{
                opacity: [0, 1],
                transform: [
                  "translateX(50%) translateY(-50%) scale(2)",
                  "translateX(50%) translateY(-50%) scale(1)",
                ],
              }}
              initial={{
                opacity: 0,
                transform: "translateX(50%) translateY(-50%) scale(1)",
              }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 2.35 }}
            >
              <div className="rotate-12 leading-4 text-center">
                {flashPlayer.points} <br /> Points
              </div>
            </motion.div>
          </motion.div>
        )}

        {final && (
          <>
            {lb[1] && (
              <motion.div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 silver p-1 flex flex-col scale-[2] rounded-sm shadow w-40 -z-10"
                animate={{
                  x: ["-50%", "-280%"],
                  scale: [2, 2],
                  y: ["-50%", "-40%"],
                  rotate: ["-2deg", "-2deg"],
                }}
                transition={{
                  ease: [0.37, 0.88, 0.73, -0.83],
                  duration: 1.5,
                }}
              >
                {/* <Image src="/curtain.png" alt="Curtain" width={500} height={500} /> */}
                <JoinedPlayer
                  icon={lb[1].icon}
                  kick={() => {}}
                  name={lb[1].name}
                  podium={true}
                  emotes={emotes}
                  emote={lb[1].emote}
                  accessories={accessories}
                  accesso={lb[1].accessory}
                />
                <div className="flex items-center px-1.5 mb-1">
                  <div
                    className={`min-w-8 min-h-8 font-bold ${
                      lb[1].pos === 2
                        ? "bg-gray-300"
                        : lb[1].pos === 1
                        ? "bg-[#ffbf00]"
                        : "bg-[#CD7F32]"
                    } rounded-full flex items-center justify-center shadow mr-2`}
                  >
                    {lb[1].pos}
                  </div>
                  <div className="font-bold shrink leading-[20px]">
                    {lb[1].name}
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
                  transition={{ duration: 1, ease: "easeOut", delay: 2.35 }}
                >
                  <div className="rotate-12 leading-4 text-center">
                    {lb[1].points} <br /> Points
                  </div>
                </motion.div>
              </motion.div>
            )}
            {lb[2] && (
              <motion.div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bronze p-1 flex flex-col scale-[1.8] rounded-sm shadow w-40 -z-10"
                animate={{
                  x: ["-50%", "170%"],
                  scale: [1.8, 1.8],
                  y: ["-50%", "-30%"],
                  rotate: ["2deg", "2deg"],
                }}
                transition={{
                  ease: [0.37, 0.88, 0.73, -0.83],
                  duration: 1.5,
                }}
              >
                {/* <Image src="/curtain.png" alt="Curtain" width={500} height={500} /> */}
                <JoinedPlayer
                  icon={lb[2].icon}
                  kick={() => {}}
                  name={lb[2].name}
                  podium={true}
                  emotes={emotes}
                  emote={lb[2].emote}
                  accessories={accessories}
                  accesso={lb[2].accessory}
                />
                <div className="flex items-center px-1.5 mb-1">
                  <div
                    className={`min-w-8 min-h-8 font-bold ${
                      lb[2].pos === 2
                        ? "bg-gray-300"
                        : lb[2].pos === 1
                        ? "bg-[#ffbf00]"
                        : "bg-[#CD7F32]"
                    } rounded-full flex items-center justify-center shadow mr-2`}
                  >
                    {lb[2].pos}
                  </div>
                  <div className="font-bold shrink leading-[20px]">
                    {lb[2].name}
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
                  transition={{ duration: 1, ease: "easeOut", delay: 2.35 }}
                >
                  <div className="rotate-12 leading-4 text-center">
                    {lb[2].points} <br /> Points
                  </div>
                </motion.div>
              </motion.div>
            )}
          </>
        )}
      </div>

      <div
        ref={flashBg}
        className="absolute top-0 left-0 w-full h-full bg-white opacity-0 pointer-events-none"
      ></div>
      <div
        ref={spotlight}
        className="absolute top-0 left-0 w-full h-full pointer-events-none scale-[3]"
      ></div>
    </div>
  );
};

const ScoreboardEntryComponent = ({
  entry,
  index,
  accessories,
}: {
  entry: LeaderboardEntry;
  index: number;
  accessories: AccessoryData | undefined;
}) => {
  return (
    <div className="flex items-center">
      <div className="bg-sky-400 rounded-xl w-[600px] flex items-center justify-between shadow-lg relative">
        <div className="-mr-4 ml-2 text-xl font-bold">#{index + 1}</div>
        <JoinedPlayer
          icon={entry.player.icon}
          name={entry.player.name}
          kick={null}
          isLeaderboard={true}
          accesso={entry.player.accessory}
          accessories={accessories}
        />
        <div className="flex-1"></div>
        <h1 className="mr-8 text-3xl font-bold">{entry.score}</h1>
      </div>
    </div>
  );
};

export default Endgame;
