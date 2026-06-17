import React, { useCallback, useEffect, useRef, useState } from "react";
import Pregame from "./Pregame";
import { Socket, io } from "socket.io-client";
import Game from "./Game";
import {
  Accessory,
  AccessoryData,
  Answer,
  AppContextType,
  EmoteData,
  ICONS,
  Player,
} from "./types";

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const AppContext = React.createContext<AppContextType | undefined>(
  undefined
);

const App = () => {
  const [connected, setConnected] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const socket = useRef<Socket | null>(null);
  const data = useRef<any>(null);

  const [player, setPlayer] = useState<Player | null>(null);
  const [settings, setSettings] = useState<any | null>(null);
  const [emotes, setEmotes] = useState<EmoteData | undefined>(undefined);
  const [accessories, setAccessories] = useState<AccessoryData | undefined>(
    undefined
  );

  useEffect(() => {
    if (!settings) return;

    const getEmotes = async () => {
      const res = await fetch("https://picturedate.xyz/host/game/emotes"); // http://10.100.102.3:3000/host/game/emotes https://picturedate.xyz/host/game/emotes
      const data = await res.json();
      setEmotes(data);
    };

    const getAccessories = async () => {
      const res = await fetch("https://picturedate.xyz/host/game/accessories"); // http://10.100.102.3:3000/host/game/accessories https://picturedate.xyz/host/game/accessories
      const data = await res.json();
      setAccessories(data);
    };

    if (settings.emotes === "true") {
      getEmotes();
    }

    // TODO: Setting

    getAccessories();
  }, [settings]);

  const initSocket = useCallback(() => {
    if (!socket.current) {
      alert("Socket not initialized");
      return;
    }
    socket.current.on("icon", (icon: string) => {
      setPlayer((p) => {
        return { ...p!, icon: icon };
      });
    });

    socket.current.on("accessory", (accessory: Accessory | undefined) => {
      setPlayer((p) => {
        return { ...p!, accessory: accessory };
      });
    });

    socket.current.on(
      "init",
      ({ icon, settings }: { icon: string; settings: any }) => {
        console.log("init");
        setPlayer((p) => {
          return { ...p!, icon: icon };
        });
        console.log(settings);
        data.current = {
          selected: [0, settings.yearRange[0]],
        };
        setSettings(settings);
      }
    );

    socket.current.on("disconnect", (reason: string) => {
      if (
        reason === "io server disconnect" ||
        reason === "io client disconnect"
      ) {
        setConnected(false);
        socket.current = null;
        setPlayer(null);
        setSettings(null);
        setReconnecting(false);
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
          setConnected(false);
          socket.current = null;
          setPlayer(null);
          setSettings(null);
          setReconnecting(false);
          console.log("Could not reconnect, resetting");
        }, 5000);
      }
    });
  }, []);

  const connect = useCallback(
    (code: number, name: string) => {
      return new Promise((resolve) => {
        socket.current = io("https://play.picturedate.xyz", {
          // http://10.100.102.8:5000 https://play.picturedate.xyz
          query: {
            code: code,
            name: name,
            mode: "client",
            reconnectSecret: Math.random().toString(36).substring(7),
          },
        });

        socket.current.on("connect", () => {
          console.log("Connected");
          setPlayer({
            name: name,
            icon: ICONS[0],
            score: 0,
          });
          setConnected(true);
          socket.current!.off("connect");
          socket.current!.off("connect_error");

          initSocket();
          resolve("Connected");
        });

        socket.current.on("score", (answer: Answer) => {
          console.log("receive score");
          setPlayer((p) => {
            return { ...p!, answer: answer };
          });

          setTimeout(() => {
            setPlayer((p) => {
              return { ...p!, score: p!.score + answer.score };
            });
          }, 300);
        });

        socket.current.on("connect_error", (err: any) => {
          console.log("errors");
          socket.current!.off("connect");
          socket.current!.off("connect_error");
          resolve(err);
        });
      });
    },
    [initSocket]
  );

  if (!connected) return <Pregame connect={connect} />;

  return (
    <AppContext.Provider
      value={{
        accessories: accessories,
        emotes: emotes,
        socket: socket.current!,
        player: player!,
        settings: settings,
        data: data.current,
        setPlayer: setPlayer,
      }}
    >
      <Game reconnecting={reconnecting} />
    </AppContext.Provider>
  );
};

export default App;
