"use client";
import { createJWTAction } from "@/actions";
import { useRouter } from "next/navigation";
import React, { useCallback, useRef, useState } from "react";
import { Socket, io } from "socket.io-client";

if (!localStorage.getItem("clientIdentifier")) {
  localStorage.setItem(
    "clientIdentifier",
    Math.random().toString(36).substring(2)
  );
}

const RemoteControl = () => {
  const [active, setActive] = useState(false);
  const socket = useRef<Socket | null>(null);
  const router = useRouter();

  const [players, setPlayers] = useState<string[]>([]);

  const activate = useCallback(async () => {
    if (active) return;
    setActive(true);
    const jwt = await createJWTAction();
    if (!jwt) {
      alert("Failed to authenticate, please log in again.");
      router.replace("/login");
      return;
    }

    socket.current = io(process.env.NEXT_PUBLIC_LIVE_SERVER!, {
      query: {
        mode: "remote",
        jwt: jwt,
        clientIdentifier: localStorage.getItem("clientIdentifier"),
      },
    });

    socket.current.on("playerJoin", (name: string) => {
      setPlayers((p) => [...p, name]);
    });

    socket.current.on("playerDisconnect", (name: string) => {
      setPlayers((p) => p.filter((n) => n !== name));
    });

    socket.current.on("connect_error", (err: any) => {
      console.log("Failed to connect: " + err);
      alert(err);
      setActive(false);
    });

    socket.current.on("disconnect", () => {
      setActive(false);
    });

    return () => {
      socket.current?.disconnect();
    };
  }, [active, router]);

  if (active)
    return (
      <div className="flex flex-col items-center text-center">
        <h1 className="text-4xl font-bold mb-6">PictureDate Remote Control</h1>
        <h2 className="text-xl font-medium text-center mb-2">Controls</h2>
        <div className="flex justify-center mb-4">
          <div
            className="bg-sky-400 p-6 rounded-xl font-bold text-3xl shadow-xl cursor-pointer"
            onClick={() => socket.current?.emit("next")}
          >
            Start/Continue
          </div>
        </div>
        <h2 className="text-xl font-medium text-center">Players</h2>
        <div className="flex justify-center max-w-[800px]">
          {players.map((p) => (
            <div
              key={p}
              className="px-4 py-2 bg-sky-400 rounded-md shadow m-2 hover:line-through cursor-pointer font-medium"
              onClick={() => socket.current?.emit("kick", p)}
            >
              {p}
            </div>
          ))}
        </div>
      </div>
    );

  return (
    <div className="text-center">
      <h1 className="text-4xl font-bold mb-2">
        You are already hosting a game
      </h1>
      <h2 className="text-xl mb-6">You can only host one game at a time.</h2>
      <div
        className="bg-sky-400 inline-block p-6 rounded-xl font-medium text-xl shadow-xl cursor-pointer hover:shadow-2xl duration-300 ease-in-out"
        onClick={activate}
      >
        <span className="material-symbols-outlined text-6xl">
          settings_remote
        </span>
        <br />
        Remote Control
      </div>
    </div>
  );
};

export default RemoteControl;
