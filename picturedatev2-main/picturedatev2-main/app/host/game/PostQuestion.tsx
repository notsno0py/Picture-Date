import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimate } from "framer-motion";
import {
  AccessoryData,
  Leaderboard,
  LeaderboardEntry,
  Player,
} from "./gameTypes";
import JoinedPlayer from "./JoinedPlayer";
import Image from "next/image";

const PostQuestion = ({
  date,
  revealAnswers,
  onDone,
  bullseye,
  lb,
  last,
  description,
  picture,
  accessories,
}: {
  date: string;
  revealAnswers: any;
  onDone: any;
  bullseye: Player[];
  lb: Leaderboard;
  last: boolean;
  description?: string;
  picture: string;
  accessories: AccessoryData | undefined;
}) => {
  const d = useMemo(() => new Date(date), [date]);

  const [showBullseye, setShowBullseye] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const revealed = useRef(false);

  useEffect(() => {
    if (revealed.current) return;
    revealed.current = true;
    setTimeout(() => {
      revealAnswers();
      setTimeout(() => {
        setShowBullseye(true);
        setTimeout(() => setShowBullseye(false), 6000);
      }, 1500);
      setTimeout(
        () => setShowLeaderboard(true),
        bullseye.length > 0 ? 1500 + 5999 : 3000
      );
    }, 2250); // Time after animations are done + delay (250ms)
  }, [bullseye, revealAnswers, revealed]);

  return (
    <div className="h-full w-full flex flex-col items-center justify-center relative">
      {showLeaderboard && !last ? (
        <div className="h-full flex items-center">
          <LeaderboardComponent lb={lb} accessories={accessories} />
          <PhotoInfo picture={picture} d={d} description={description} />
          <NextButton onClick={onDone} />
        </div>
      ) : (
        <div className="h-full flex items-center">
          <CorrectDate date={d} />
          {last && (
            <PhotoInfo
              picture={picture}
              d={d}
              description={description}
              extraDelay={true}
            />
          )}
        </div>
      )}

      {last && showLeaderboard && <NextButton onClick={onDone} />}

      <AnimatePresence>
        {showBullseye && bullseye.length > 0 && (
          <BullseyeStar bullseye={bullseye} accessories={accessories} />
        )}
      </AnimatePresence>
    </div>
  );
};

const PhotoInfo = ({ picture, d, description, extraDelay }: any) => {
  return (
    <motion.div
      className="pl-20"
      transition={{ delay: extraDelay ? 5 : 2, duration: 1 }}
      animate={{
        width: [0, 700],
        opacity: [0, 0, 1],
      }}
    >
      <div className="w-full relative">
        <img
          alt="Image"
          src={picture}
          className="w-full rounded-xl shadow-xl object-cover max-h-[600px] aspect-square"
        />
        <motion.h1
          transition={{ delay: extraDelay ? 5.5 : 3.5 }}
          animate={{ opacity: [0, 1] }}
          className="bg-sky-400 rounded-lg text-2xl font-bold px-3 py-0.5 shadow-md absolute left-2 bottom-2"
        >
          {d.toLocaleDateString()}
        </motion.h1>
      </div>
      {description && (
        <motion.div
          className="overflow-hidden"
          initial={{ height: 0 }}
          transition={{ delay: extraDelay ? 6 : 4, duration: 0.5 }}
          animate={{ height: "auto" }}
        >
          <motion.h1
            transition={{
              delay: extraDelay ? 6.5 : 4.5,
              duration: 0.5,
              ease: "easeInOut",
            }}
            animate={{ scale: [0, 1] }}
            className="bg-sky-400 rounded-lg text-2xl font-bold px-4 py-2 shadow-md mt-4"
          >
            {description}
          </motion.h1>
        </motion.div>
      )}
    </motion.div>
  );
};

const LeaderboardEntryComponent = ({
  entry,
  index,
  accessories,
}: {
  entry: LeaderboardEntry;
  index: number;
  accessories: AccessoryData | undefined;
}) => {
  const [component, animate] = useAnimate();
  const [points, setPoints] = useState(entry.score);
  const [showArrow, setShowArrow] = useState(false);
  const [pos, setPos] = useState(index + 1);
  const height = 107;

  useEffect(() => {
    let interval: any;
    setTimeout(() => {
      let pointsLeft = entry.newScore;

      if (pointsLeft > 0)
        animate("h1", { scale: [1, 1.1, 1] }, { duration: 0.5 });

      interval = setInterval(() => {
        setPoints((o) => {
          if (pointsLeft - 10 < 0) {
            clearInterval(interval);
            return o + pointsLeft;
          } else {
            pointsLeft -= 10;
            return o + 10;
          }
        });
      }, 1250 / (entry.newScore / 10)); // 1250ms = time to add all new points to the counter

      setTimeout(() => {
        animate(
          component.current,
          {
            y: entry.posChange * height * -1,
            scale: entry.posChange >= 1 ? [1, 1.1, 1] : 1,
          },
          { duration: 1 }
        );
        setTimeout(() => {
          setPos((o) => o - entry.posChange);
        }, 500);
      }, 1250 / 1.5);

      setTimeout(() => {
        setShowArrow(true);
      }, 1250 / 1.5 + 1000);
    }, 1000);

    return () => clearInterval(interval);
  }, [animate, component, entry]);

  return (
    <div
      ref={component}
      className="flex items-center"
      style={{ height: height }}
    >
      <div className="bg-sky-400 rounded-xl w-[800px] flex items-center justify-between shadow-lg relative">
        <div className="-mr-4 ml-2 text-xl font-bold">#{pos}</div>
        <JoinedPlayer
          icon={entry.player.icon}
          name={entry.player.name}
          kick={null}
          isLeaderboard={true}
          accessories={accessories}
          accesso={entry.player.accessory}
        />
        <div className="flex-1"></div>
        <h1 className="mr-8 text-3xl font-bold">{points}</h1>

        {entry.posChange != 0 && showArrow && (
          <motion.img
            animate={{ y: entry.posChange > 0 ? [0, -5, 0] : 0 }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            src={
              entry.posChange >= 1
                ? "/up_arrow.svg"
                : entry.posChange < 0
                ? "/down_arrow.svg"
                : ""
            }
            alt="Position Change Indicator"
            width={50}
            height={50}
            className="absolute -left-[70px] fade drop-shadow-xl"
          />
        )}

        {entry.streak > 1 && showArrow && (
          <div className="absolute top-1/2 -right-4 -translate-y-1/2 translate-x-full fade">
            <h1 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-black text-3xl font-bold pt-8">
              {entry.streak}
            </h1>
            <Image src="/fire.gif" alt="Fire" width={70} height={70} />
          </div>
        )}
      </div>
    </div>
  );
};

const LeaderboardComponent = ({
  lb,
  accessories,
}: {
  lb: Leaderboard;
  accessories: AccessoryData | undefined;
}) => {
  return (
    <div className="h-full p-5">
      <h1 className="text-5xl font-bold mb-8 text-[#FFD700] drop-shadow text-center">
        Leaderboard 🏆
      </h1>
      {lb.map((e, i) => (
        <LeaderboardEntryComponent
          entry={e}
          key={i}
          index={i}
          accessories={accessories}
        />
      ))}
    </div>
  );
};

const NextButton = ({ onClick }: { onClick: any }) => {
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
        Next
      </span>
    </motion.div>
  );
};

const CorrectDate = ({ date }: { date: Date }) => {
  return (
    <div className="flex flex-col items-center p-8">
      <motion.div
        initial={{ opacity: 0, y: 400 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mb-2"
      >
        <h1 className="bg-sky-400 px-5 py-1 font-bold text-3xl rounded-lg shadow-md">
          The correct date is:
        </h1>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 400 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2, bounce: 0 }}
      >
        <h1 className="bg-sky-400 rounded-lg text-4xl font-bold px-6 py-2 shadow-md">
          {date.toLocaleDateString()}
        </h1>
      </motion.div>
    </div>
  );
};

const BullseyeStar = ({
  bullseye,
  accessories,
}: {
  bullseye: Player[];
  accessories: AccessoryData | undefined;
}) => {
  return (
    <motion.div
      className="fixed left-0 top-0 w-full h-full flex items-center justify-center"
      exit={{ opacity: 0 }}
    >
      <motion.img
        src="/star.svg"
        alt="Star"
        width={500}
        height={500}
        initial={{ scale: 0 }}
        animate={{ scale: [0, 1, 0.5, window.innerWidth / 225] }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-0 left-0 w-full h-full flex flex-col items-center justify-center"
        transition={{ delay: 1.5 }}
        initial={{ opacity: 0, y: 200 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-5xl font-bold mb-5">Bullseye! 🎯</h1>
        <div className="flex items-center justify-center">
          {bullseye.map((p) => (
            <JoinedPlayer
              icon={p.icon}
              name={p.name}
              key={p.name}
              kick={null}
              accessories={accessories}
              accesso={p.accessory}
            />
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default PostQuestion;
