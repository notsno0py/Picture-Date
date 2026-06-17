import { useContext, useEffect, useState } from "react";
import { Answer, AppContextType, GameState } from "./types";
import Lobby from "./Lobby";
import { AnimatePresence } from "framer-motion";
import { AppContext } from "./App";
import MainScreen from "./MainScreen";
import Endgame from "./Endgame";

/* 
The player "Green Arrow" has joined a game called PictureDate, where each round players guess the date a photo was taken on. (not historic ones, family/friends/couple ones)
Your task is to make a catchy phrase, between 2-6 words that includes part of or all of the nickname of the player, related to the game, that would show to the player when they join the game. The phrase needs to indicate that the player has successfully joined the game, and it should encourage the player to get ready to play. Make it funny.
*/

/*


*/

const Game = ({ reconnecting }: { reconnecting: boolean }) => {
  const { socket, data, setPlayer, settings } = useContext(
    AppContext
  ) as AppContextType;
  const [state, setState] = useState<GameState>("lobby"); // lobby

  useEffect(() => {
    console.log("UPDATGE!");
    socket.on("state", (state: GameState) => {
      setState(state);
      if (state === "question") {
        data.selected = [-1, -1];
        setPlayer((p) => {
          return { ...p!, answer: undefined };
        });
        // player.answer = undefined;
      }
    });

    socket.on("send", () => {
      if (settings && settings.dateMode === "year") data.selected[0] = 0;
      socket.emit("send", data.selected);
      setState("postquestion");
    });

    return () => {
      socket.off("state");
      socket.off("send");
      // console.log("off score");
      // socket.off("score");
    };
  }, [socket, data, setPlayer]);

  return (
    <main className="w-full h-full bg-[#011524] flex flex-col items-center justify-center text-center relative">
      <div className="w-full md:w-[550px] h-full flex flex-col items-center justify-center relative">
        <AnimatePresence>
          {state === "lobby" ? (
            <Lobby key="lobby" />
          ) : state === "reveal" || state === "end" ? (
            <Endgame state={state} key="endgame" />
          ) : (
            <MainScreen key="mainscreen" state={state} />
          )}
        </AnimatePresence>
      </div>

      {/* <div className="absolute z-40 left-0 top-0 bg-red-400">
        <button
          onClick={() => {
            socket.io.engine.close();
          }}
        >
          Disconnect
        </button>
      </div> */}

      {reconnecting && (
        <div className="absolute top-0 left-0 w-full h-full bg-black/80 flex flex-col items-center justify-center text-white z-[100]">
          <h1 className="text-3xl font-bold">Reconnecting...</h1>
          <img
            src="/loading.gif"
            alt="Loading"
            className="w-10 h-10 mt-2 animate-[spin_500ms_linear_infinite]"
          />
        </div>
      )}
    </main>
  );
};

export default Game;
