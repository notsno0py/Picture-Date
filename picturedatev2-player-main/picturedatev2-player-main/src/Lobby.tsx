import { useContext, useEffect, useRef, useState } from "react";
import { AppContextType, EmoteData } from "./types";
import Character from "./Character";
import { AppContext } from "./App";
import CustomizeCharacter from "./CustomizeCharacter";
import { AnimatePresence, motion } from "framer-motion";
import CompOpen from "./GameInstructions";
import GameInstructions from "./GameInstructions";

const Lobby = () => {
  const { player, socket, settings, emotes, accessories } = useContext(
    AppContext
  ) as AppContextType;

  const [phrase, setPhrase] = useState<string | null>(null);
  const [isCustomizing, setIsCustomizing] = useState(false);
  // const [emotes, setEmotes] = useState<EmoteData | undefined>(undefined);
  const [updateEmotes, setUpdateEmotes] = useState(false);
  const [instructionsOpen, setInstructionsOpen] = useState(false);

  const canPlayEmote = useRef<number | null>(null);
  const [emote, setEmote] = useState<
    { type: string; time: number } | undefined
  >(undefined);

  // useEffect(() => {
  //   if (!settings) return;

  //   const getEmotes = async () => {
  //     const res = await fetch("http://10.100.102.6:3000/host/game/emotes");
  //     const data = await res.json();
  //     setEmotes(data);
  //   };

  //   if (settings.emotes === "true") {
  //     getEmotes();
  //   }
  // }, [settings, updateEmotes]);

  useEffect(() => {
    socket.on("phrase", (phrase: string) => {
      setPhrase(phrase);
    });

    return () => {
      socket.off("phrase");
    };
  }, [socket]);
  return (
    <motion.div
      className="absolute top-0 left-0 w-full h-full flex flex-col items-center justify-center px-6"
      exit={{ opacity: 0 }}
    >
      {phrase ? (
        <h1 className="text-sky-400 font-bold text-3xl px-2 mb-3">{phrase}</h1>
      ) : (
        <>
          <div className="bg-sky-400/40 h-[28px] w-full mx-2 mb-2 rounded-lg animate-skeleton"></div>
          <div className="bg-sky-400/40 h-[28px] w-3/4 mx-2 mb-3 rounded-lg animate-skeleton"></div>
        </>
      )}

      <h2
        className="text-white text-xl mb-2.5"
        onClick={() => {
          socket.emit("emote", "spin");
        }}
      >
        Customize your character and have fun in the lobby before the game
        begins!
      </h2>
      {player && (
        <div onClick={() => setIsCustomizing(true)}>
          <Character editable={true} emotes={emotes} emote={emote} />
        </div>
      )}
      <AnimatePresence>
        {isCustomizing && (
          <CustomizeCharacter exit={() => setIsCustomizing(false)} />
        )}
      </AnimatePresence>

      {settings && settings.emotes === "true" && emotes && (
        <div className="absolute left-0 bottom-0 w-full md:w-[115%] md:-translate-x-[7.5%] h-[100px] bg-sky-400 rounded-t-md overflow-x-auto flex items-center px-6 gap-10">
          {Object.entries(emotes).map(([key, emote]) => {
            return (
              <Emote
                emoji={emote.emoji}
                play={() => {
                  if (
                    !canPlayEmote.current ||
                    Date.now() > canPlayEmote.current
                  ) {
                    canPlayEmote.current = Date.now() + emote.duration * 1000;
                    setEmote({ type: key, time: Date.now() });
                    socket.emit("emote", key);
                  }
                }}
                key={key}
              />
            );
          })}
        </div>
      )}
      {window.location.hostname === "localhost" && (
        <button
          className="bg-red-400"
          onClick={() => {
            setUpdateEmotes(!updateEmotes);
          }}
        >
          Reload Emotes
        </button>
      )}
      <div
        className="underline text-white cursor-pointer"
        onClick={() => {
          setInstructionsOpen(true);
        }}
      >
        Game Instructions
      </div>
      {instructionsOpen && (
        <GameInstructions
          close={() => {
            setInstructionsOpen(false);
          }}
        />
      )}
    </motion.div>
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

export default Lobby;
