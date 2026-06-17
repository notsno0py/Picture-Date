import React, { useEffect, useRef, useState } from "react";
import { AnimationPlaybackControls, motion, useAnimate } from "framer-motion";
import { Accessory, AccessoryData, EmoteData, ICONS } from "./gameTypes";
import Image from "next/image";

const JoinedPlayer = ({
  name,
  icon,
  kick,
  isLeaderboard,
  emote,
  emotes,
  podium,
  accesso,
  accessories,
}: {
  name: string;
  icon: string;
  kick: any;
  isLeaderboard?: boolean;
  emote?: { type: string; time: number };
  emotes?: EmoteData;
  podium?: boolean;
  accesso?: Accessory;
  accessories?: AccessoryData;
}) => {
  const img = isNaN(parseInt(icon)) ? icon : ICONS[parseInt(icon)];
  const isCustom = isNaN(parseInt(icon));

  const canPlay = useRef<number | null>(null);
  const lastEmote = useRef<number | null>(null);
  const controls = useRef<AnimationPlaybackControls | null>(null);
  const [scope, animate] = useAnimate();

  const [playingEmoji, setPlayingEmoji] = useState<null | string>(null);
  const initialEmote = useRef(emote);

  const accessory =
    accesso && accessories
      ? Object.entries(accessories).find((a) => a[0] === accesso)
      : null;

  useEffect(() => {
    if (!emote) return;
    if (!emotes) return;
    if (emote.time === lastEmote.current) return;
    if (canPlay.current && Date.now() < canPlay.current) return;
    lastEmote.current = emote.time;

    if (!scope.current) return;
    // console.log("play!");

    if (emote === initialEmote.current) return;

    setTimeout(() => {
      const emoteData = emotes[emote.type];
      if (!emoteData) return;
      canPlay.current = Date.now() + emoteData.duration * 1000;
      if (emoteData.animation) {
        controls.current = animate(scope.current, emoteData.animation, {
          duration: emoteData.duration,
          ease: emoteData.ease,
          // onComplete: () => {
          //   if (!emoteData.reset) return;
          //   if (!scope.current) return;
          //   console.log("Reset");
          //   animate(scope.current, emoteData.reset, { duration: 0 });
          // },
        });
      }
      if (emoteData.playingEmote) {
        setPlayingEmoji(emoteData.playingEmote);
      }
      setTimeout(() => {
        setPlayingEmoji(null);
        if (emoteData.reset) {
          if (!scope.current) return;
          // console.log("Reset");
          animate(scope.current, emoteData.reset, { duration: 0 });
        }
      }, emoteData.duration * 1000);
      // if (emoteData.playingEmote) {
      //   setPlayingEmoji(emoteData.playingEmote);
      //   setTimeout(() => {
      //     setPlayingEmoji(null);
      //   }, emoteData.duration * 1000);
      // }
    }, 50);
  }, [emote, animate, emotes, scope]);

  return (
    <motion.div
      className={`m-1.5 ${!podium && "rounded"} text-xl font-medium ${
        kick && "hover:line-through cursor-pointer"
      } ${
        isLeaderboard
          ? `px-4 py-1`
          : `${
              podium ? "bg-sky-400/40" : "bg-sky-400"
            } flex-col max-w-36 px-4 py-2.5 relative`
      } text-black text-center flex items-center select-none`}
      animate={{ translateY: 0 }}
      initial={{ translateY: "100%" }}
      transition={{ duration: 0.5, ease: "easeInOut" }}
      onClick={kick ? kick : () => {}}
    >
      {podium && (
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
          <Image
            src="/curtain.png"
            alt="Curtain"
            fill={true}
            // className="scale-125 origin-top"
          />
        </div>
      )}

      {isCustom ? (
        <div
          ref={scope}
          className={`z-10 relative ${podium && "scale-[0.85] translate-y-2"} ${
            isLeaderboard && "ml-[8px] mr-[8px]"
          }`}
        >
          {accessory && (
            <img
              src={accessory[1].image}
              alt="Accessory"
              className="object-contain absolute z-[11] w-full"
              style={{
                left: accessory[1].x * (isLeaderboard ? 0.7 : 1),
                top: accessory[1].y * (isLeaderboard ? 0.7 : 1),
                rotate: `${accessory[1].rotate}deg`,
                transform: `scale(${accessory[1].scale})`,
              }}
            />
          )}
          <div
            className={`${
              isLeaderboard ? "h-16" : "h-24"
            } aspect-[3/4] mb-2 mt-1 rounded-full bg-red-400 relative overflow-hidden outline-2 outline-black outline-none outline-offset-0 z-10`}
          >
            <div
              className={`${
                isLeaderboard
                  ? "h-32 w-32 -left-[2.5rem] -top-8"
                  : "h-48 w-48 -left-[3.75rem] -top-12"
              } absolute`}
            >
              <img
                src={img}
                alt="Icon"
                className="object-contain h-full w-full flip"
              />
            </div>
            <div className="absolute top-0 left-0 w-full h-full"></div>
          </div>
        </div>
      ) : (
        <div className={`z-10 ${podium && "scale-[0.85] translate-y-2"}`}>
          <img
            ref={scope}
            src={img}
            alt="Icon"
            className={`z-10 object-contain ${
              isLeaderboard ? "h-16 w-16" : "h-24 w-24"
            } mb-2 mt-1`}
          />
        </div>
      )}
      {!podium && (
        <div
          className={`max-w-full text-ellipsis overflow-hidden leading-6 ${
            isLeaderboard ? "ml-3 text-nowrap text-2xl" : ""
          } `}
        >
          {name}
        </div>
      )}

      {playingEmoji && (
        <div
          className={`absolute top-0 left-0 w-full h-full overflow-hidden ${
            !podium && "rounded"
          } z-20`}
        >
          {playingEmoji === "party" ? (
            <img
              src={
                "https://i.pinimg.com/originals/e4/d2/c1/e4d2c1d0da356797359acd9270bcdd77.gif"
              }
              className="scale-[4]"
              alt="Confetti"
              width={100}
              height={100}
            />
          ) : playingEmoji === "hearts" ? (
            <div className="w-full h-full flex items-center justify-center">
              <motion.img
                src={
                  "https://em-content.zobj.net/source/apple/81/heavy-black-heart_2764.png"
                }
                animate={{
                  scale: [0, 1, 0.5, 4, 4, 4, 4, 4],
                  opacity: [1, 1, 1, 1, 1, 1, 0, 0],
                }}
                transition={{ duration: 4, ease: "easeInOut" }}
                alt="Hearts"
                width={100}
                height={100}
              />
            </div>
          ) : playingEmoji === "fight" ? (
            <img
              alt="Sword"
              src={
                "https://upload.wikimedia.org/wikipedia/commons/8/87/Sword-Warrior.gif"
              }
              width={300}
              height={300}
              className="scale-[1.1] relative left-5"
            />
          ) : null}
        </div>
      )}
    </motion.div>
  );
};

export default JoinedPlayer;
