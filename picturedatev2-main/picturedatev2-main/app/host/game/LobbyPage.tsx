"use client";
import React, { MutableRefObject, useEffect, useState } from "react";
import { AccessoryData, EmoteData, Game, GameState, Player } from "./gameTypes";
import JoinedPlayer from "./JoinedPlayer";
import { Socket } from "socket.io-client";
import { motion } from "framer-motion";

const LobbyPage = ({
  code,
  players,
  socket,
  state,
  emotes,
  accessories,
}: {
  code: number | null;
  players: Player[];
  socket: Socket;
  state: GameState;
  emotes: EmoteData | undefined;
  accessories: AccessoryData | undefined;
}) => {
  const [fullscreen, setFullscreen] = useState(false);
  // const [emotes, setEmotes] = useState<EmoteData | undefined>(undefined);

  // useEffect(() => {
  //   const getEmotes = async () => {
  //     const res = await fetch("/host/game/emotes");
  //     const data = await res.json();
  //     setEmotes(data);
  //   };

  //   if (allowEmotes) {
  //     getEmotes();
  //   }
  // }, [allowEmotes]);

  return (
    <motion.div
      // exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="h-[100vh] w-full flex flex-col items-center justify-center relative overflow-hidden"
    >
      <img
        src="/bgimageblue.jpg"
        alt=""
        className="absolute top-0 left-0 w-full h-full object-cover -z-10"
      />
      <div
        className={`min-h-0 duration-500 ease flex flex-col items-center ${
          players.length > 0 && "min-h-full max-h-full pt-3"
        }`}
      >
        <motion.div
          animate={{ y: state === "lobby" ? 0 : "-120%" }}
          transition={{
            duration: 0.5,
            ease: "easeOut",
          }}
          className={`bg-sky-400 text-center p-4 rounded-lg shadow-md flex flex-col items-center relative`}
        >
          <h2 className="text-3xl">
            Join the game at{" "}
            <span className="font-medium">play.picturedate.xyz</span> with the
            code:
          </h2>
          <h1 className="text-7xl font-bold my-2">{code ? code : "..."}</h1>
          {players.length === 0 && (
            <div className="absolute -bottom-16 text-center text-2xl bg-sky-400 px-4 py-1 rounded inline-block">
              Waiting for players...
            </div>
          )}
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${process.env.NEXT_PUBLIC_LIVE_SERVER}?code=${code}`}
            alt="QR Code"
            className=" absolute -left-44 top-0 h-full aspect-square shadow-md"
          />
        </motion.div>
        <div className="flex-1 flex items-center max-w-[50vw]">
          <div className="flex flex-wrap justify-center">
            {players.map((p, i) => (
              <motion.div
                key={p.name}
                animate={{
                  x: state === "lobby" ? 0 : i % 2 === 0 ? "-100vw" : "100vw",
                }}
                transition={{
                  duration: 1,
                  ease: "easeOut",
                }}
              >
                <JoinedPlayer
                  name={p.name}
                  icon={p.icon}
                  key={p.name}
                  emote={p.emote}
                  emotes={emotes}
                  accesso={p.accessory}
                  accessories={accessories}
                  kick={() => {
                    socket.emit("kick", p.name);
                  }}
                />
              </motion.div>

              // <div
              //   key={p.name}
              //   className="bg-sky-400 m-1.5 px-4 py-1.5 rounded text-xl font-medium playerenter cursor-pointer hover:line-through text-black"
              //   // onClick={() => {
              //   //   setPlayers(players.filter((_, j) => j !== i));
              //   // }}
              // >
              //   {p.name}
              // </div>
            ))}
          </div>
        </div>
      </div>
      <motion.div
        animate={{
          opacity: state === "lobby" ? 1 : 0,
        }}
        transition={{
          duration: 0.2,
          ease: "easeOut",
        }}
        className="fixed right-2 bottom-2 text-xl text-white"
      >
        {players.length} player{players.length !== 1 ? "s" : ""} connected
      </motion.div>
      <motion.div
        animate={{
          x: state === "lobby" ? 0 : "4rem",
          y: state === "lobby" ? 0 : "-4rem",
        }}
        transition={{
          duration: 0.5,
          ease: "easeOut",
        }}
        className="fixed top-2 right-2 bg-sky-400 w-12 h-12 flex items-center justify-center rounded-full cursor-pointer group/full hover:scale-105 duration-200"
        onClick={() => {
          if (!window.document.fullscreenEnabled)
            return console.log("fullscreen not supported");
          if (fullscreen) {
            window.document.exitFullscreen();
            setFullscreen(false);
          } else {
            window.document.body.requestFullscreen();
            setFullscreen(true);
          }
        }}
      >
        <span className="material-symbols-outlined group-hover/full:scale-110 duration-200">
          {fullscreen ? "close_fullscreen" : "open_in_full"}
        </span>
      </motion.div>
      <motion.div
        animate={{
          opacity: state === "lobby" ? 1 : 0,
        }}
        transition={{
          duration: 0.2,
          ease: "easeOut",
        }}
        onClick={() => socket.emit("next")}
        className={`h-[100px] w-[200px] fixed ${
          players.length > 0 ? "right-[-125px]" : "right-[-210px]"
        } top-[50% - 50px] bg-sky-400 rounded-full flex hover:right-[5px] hover:flex-row-reverse pl-3 hover:pr-3 duration-300 ease-in-out items-center justify-between group/start cursor-pointer`}
      >
        <div className="h-full absolute left-[8px] flex items-center group-hover/start:left-[128px] duration-300 group-hover/start:duration-300 ease-in-out">
          <span className="material-symbols-outlined text-6xl">
            arrow_forward
          </span>
        </div>

        <span className="text-4xl font-bold flex-1 text-center duration-100 group-hover/start:duration-500 opacity-0 group-hover/start:opacity-100 pr-10">
          Start
        </span>
      </motion.div>
      {state === "starting" && (
        <div className="fixed top-0 left-0 w-full h-full flex justify-center items-center">
          <motion.div
            initial={{ opacity: 0, y: 400 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
          >
            <h1 className="bg-sky-400 px-6 py-1.5 font-bold text-3xl rounded-lg">
              The game is starting, get ready!
            </h1>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

export default LobbyPage;
