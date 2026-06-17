"use client";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useEffect, useRef, useState } from "react";
import LobbyPage from "./LobbyPage";
import io, { Socket } from "socket.io-client";
import {
  Accessory,
  AccessoryData,
  Emote,
  EmoteData,
  Game,
  GameSource,
  GameState,
  Leaderboard,
  Player,
} from "./gameTypes";
import { createJWTAction } from "@/actions";
import { AnimatePresence, motion } from "framer-motion";
import Question from "./Question";
import PostQuestion from "./PostQuestion";
import Endgame from "./Endgame";

if (!localStorage.getItem("clientIdentifier")) {
  localStorage.setItem(
    "clientIdentifier",
    Math.random().toString(36).substring(2)
  );
}

const Wrapper = () => {
  return (
    <Suspense>
      <GameHost />
    </Suspense>
  );
};

const getYearRange = () => {
  const data = JSON.parse(localStorage.getItem("gameSource")!);
  const dates = data.images.map((image: any) => new Date(image.date));
  const min = new Date(Math.min.apply(null, dates));
  const max = new Date(Math.max.apply(null, dates));
  return [min.getFullYear(), max.getFullYear()];
};

const GameHost = () => {
  const params = useSearchParams();
  const router = useRouter();

  let timeLimit = params.get("time") ? parseInt(params.get("time")!) : 20;
  let allowEmotes = params.get("emotes") === "true";

  if (timeLimit < 5) timeLimit = 5;
  if (timeLimit > 120) timeLimit = 120;

  const [gameState, setGameState] = useState<GameState>("lobby"); //LOBBY
  const game = useRef<null | Game>(null);
  const socket = useRef<Socket | null>(null);
  const gameSource = useRef<GameSource | null>(null);

  // States
  const [code, setCode] = useState<number | null>(null);
  const [players, setPlayers] = useState([] as Player[]);
  const [currentQuestion, setCurrentQuestion] = useState(-1);
  const [bullseye, setBullseye] = useState<Player[]>([]);
  const [leaderboard, setLeaderboard] = useState<Leaderboard>([]);
  const [reconnecting, setReconnecting] = useState(false);

  const [emotes, setEmotes] = useState<EmoteData | undefined>(undefined);
  const [accessories, setAccessories] = useState<AccessoryData | undefined>(
    undefined
  );

  useEffect(() => {
    const getEmotes = async () => {
      const res = await fetch("/host/game/emotes");
      const data = await res.json();
      setEmotes(data);
    };

    const getAccessories = async () => {
      const res = await fetch("/host/game/accessories");
      const data = await res.json();
      setAccessories(data);
    };

    if (allowEmotes) {
      getEmotes();
    }

    // TODO: Setting
    getAccessories();
  }, [allowEmotes]);

  useEffect(() => {
    const initGame = async () => {
      gameSource.current = JSON.parse(localStorage.getItem("gameSource")!);

      const jwt = await createJWTAction();

      socket.current = io(process.env.NEXT_PUBLIC_LIVE_SERVER!, {
        query: {
          mode: "host",
          jwt: jwt,
          reconnect: Date.now(),
          clientIdentifier: localStorage.getItem("clientIdentifier"),
          settings: JSON.stringify({
            avatars: params.get("avatars"),
            emotes: params.get("emotes"),
            randomize: params.get("randomize"),
            time: params.get("time"),
            dateMode: params.get("dateMode"),
            yearRange: getYearRange(),
            dates: gameSource.current!.images.map((i) => i.date),
          }),
        },
      });

      socket.current.on("gameCreated", (code: number) => {
        console.log("Received code");
        game.current = {
          players: [],
          code: code,
        };
        setCode(code);
      });

      socket.current.on("connect_error", (err: any) => {
        console.log("Failed to connect: " + err);
        // Todo proper error popup/message;
        alert(err);
        router.back();
      });

      socket.current.on("disconnect", (reason: string) => {
        if (
          reason === "io server disconnect" ||
          reason === "io client disconnect"
        ) {
          console.log("Disconnected");
          router.replace("/dashboard/library");
        } else {
          console.log("Disconnected, trying to reconnect", reason);
          setReconnecting(true);
          socket.current!.on("connect", () => {
            setReconnecting(false);
            socket.current!.off("connect");
            console.log("Reconnected");
          });
          setTimeout(() => {
            if (socket.current?.connected) return;
            setReconnecting(false);
            console.log("Could not reconnect, resetting");
            router.back();
          }, 5000);
        }
      });

      socket.current.on(
        "playerJoin",
        ({ name, icon }: { name: string; icon: string }) => {
          game.current!.players.push({
            name,
            icon,
          });
          setPlayers([...game.current!.players]);
        }
      );

      socket.current.on(
        "icon",
        ({ name, icon }: { name: string; icon: string }) => {
          const player = game.current!.players.find(
            (player) => player.name === name
          );
          if (player) {
            player.icon = icon;
            setPlayers([...game.current!.players]);
          }
        }
      );

      socket.current.on(
        "emote",
        ({ name, emote }: { name: string; emote: Emote }) => {
          const player = game.current!.players.find(
            (player) => player.name === name
          );
          if (player) {
            if (player.emote) {
              if (Date.now() - player.emote.time < 1000) return;
            }
            player.emote = {
              type: emote,
              time: Date.now(),
            };
            setPlayers([...game.current!.players]);
          }
        }
      );

      socket.current.on(
        "accessory",
        ({
          name,
          accessory,
        }: {
          name: string;
          accessory: Accessory | undefined;
        }) => {
          const player = game.current!.players.find(
            (player) => player.name === name
          );
          if (player) {
            player.accessory = accessory;
            setPlayers([...game.current!.players]);
          }
        }
      );

      socket.current.on("playerDisconnect", (name: string) => {
        game.current!.players = game.current!.players.filter(
          (player) => player.name !== name
        );
        setPlayers([...game.current!.players]);
      });

      socket.current.on("state", (state: GameState) => {
        if (state === "question") {
          setCurrentQuestion((prev) => prev + 1);
          setBullseye([]);
        }
        if (state === "reveal") {
          setPlayers((prev) =>
            prev.map((p) => {
              return { ...p, emote: undefined };
            })
          );
        }
        setGameState(state);
      });

      socket.current.on("bullseye", (bullseye: string[]) => {
        setBullseye(
          bullseye.map(
            (name) => game.current!.players.find((p) => p.name === name)!
          )
        );
      });

      socket.current.on(
        "leaderboard",
        (
          leaderboard: {
            name: string;
            score: number;
            streak: number;
            newScore: number;
            posChange: number;
          }[]
        ) => {
          setLeaderboard(
            leaderboard.map((entry) => ({
              player: game.current!.players.find(
                (player) => player.name === entry.name
              )!,
              streak: entry.streak,
              score: entry.score,
              newScore: entry.newScore,
              posChange: entry.posChange,
            }))
          );
        }
      );
    };

    if (
      !params.get("avatars") ||
      !params.get("emotes") ||
      !params.get("time") ||
      !params.get("randomize") ||
      !params.get("dateMode")
    ) {
      router.replace("/dashboard/host");
      return;
    }

    initGame();

    return () => {
      if (socket.current) {
        socket.current.disconnect();
      }
    };
  }, [params, router]);

  const forceEmote = (name: string, emote: Emote) => {
    const player = game.current!.players.find((player) => player.name === name);
    if (player) {
      if (player.emote) {
        if (Date.now() - player.emote.time < 1000) return;
      }
      player.emote = {
        type: emote,
        time: Date.now(),
      };
      setPlayers([...game.current!.players]);
    }
  };

  return (
    <AnimatePresence>
      {gameSource.current! &&
        gameSource.current!.images &&
        gameSource.current!.images.length > currentQuestion + 1 && (
          <img
            key="preload"
            src={gameSource.current!.images[currentQuestion + 1].url}
            alt="Load Image"
            className="fixed top-0 left-0 opacity-0 w-1 h-1"
          />
        )}
      {gameState === "lobby" || gameState === "starting" ? (
        <LobbyPage
          key="lobby"
          code={code}
          players={players}
          socket={socket.current!}
          state={gameState}
          emotes={emotes}
          accessories={accessories}
        />
      ) : (
        <div className="h-[100vh] w-full relative" key="container">
          <img
            key="bgimg"
            src="/bgimageblue.jpg"
            alt=""
            className="absolute top-0 left-0 w-full h-full object-cover -z-10"
          />
          <motion.div
            key="gamediv"
            animate={{ opacity: 1 }}
            initial={{ opacity: 0 }}
            className="h-full w-full overflow-hidden"
          >
            <AnimatePresence>
              {gameState === "question" ? (
                <Question
                  num={currentQuestion + 1}
                  time={timeLimit}
                  key="question"
                  total={gameSource.current!.images.length}
                  picture={gameSource.current!.images[currentQuestion].url}
                  onDone={() => socket.current!.emit("next")}
                />
              ) : gameState === "postquestion" ? (
                <PostQuestion
                  accessories={accessories}
                  key="postquestion"
                  date={gameSource.current!.images[currentQuestion].date}
                  description={gameSource.current!.images[currentQuestion].desc}
                  picture={gameSource.current!.images[currentQuestion].url}
                  bullseye={bullseye}
                  last={
                    currentQuestion + 1 === gameSource.current!.images.length
                  }
                  revealAnswers={() => socket.current!.emit("revealAnswers")}
                  onDone={() => socket.current!.emit("next")}
                  lb={leaderboard}
                />
              ) : gameState === "reveal" || gameState === "end" ? (
                <Endgame
                  key="endgame"
                  emotes={emotes}
                  accessories={accessories}
                  reveal={(player: string | null) => {
                    socket.current!.emit("reveal", player);
                  }}
                  lb={leaderboard.map((e, i) => {
                    return {
                      name: e.player.name,
                      icon: e.player.icon,
                      points: e.score + e.newScore,
                      pos: i + 1,
                      emote: e.player.emote,
                      accessory: e.player.accessory,
                    };
                  })}
                  finish={() => {
                    socket.current!.disconnect();
                  }}
                  forceEmote={forceEmote}
                />
              ) : null}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
      {reconnecting && (
        <div
          key="reconnectOverlay"
          className="absolute top-0 left-0 w-full h-full z-40 bg-black/80 flex flex-col items-center justify-center text-white"
        >
          <h1 className="text-3xl font-bold">Reconnecting...</h1>
          <img
            src="/loading.gif"
            alt="Loading"
            className="w-10 h-10 mt-2 animate-[spin_500ms_linear_infinite]"
          />
        </div>
      )}
    </AnimatePresence>
  );
};

export default Wrapper;
