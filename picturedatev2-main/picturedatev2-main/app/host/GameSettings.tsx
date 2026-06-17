"use client";
import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Switcher from "../components/Switcher";
import CreatedAlbum from "../components/CreatedAlbum";
import { getAlbumAction } from "@/actions";
import GoogleImageChooser from "./GoogleImageChooser";

const Setting = ({
  name,
  children,
  help,
}: {
  name: string;
  children: React.ReactNode;
  help?: string;
}) => {
  return (
    <div className="flex items-center justify-between my-2">
      <div className="text-xl font-medium mr-3 relative">
        {name}
        {help && (
          <div className="absolute -right-2 top-1/2 -translate-y-1/2 translate-x-full bg-sky-400 rounded-full w-5 h-5 text-base flex items-center justify-center shadow-md cursor-pointer group">
            ?
            <div className="absolute hidden group-hover:block duration-300 left-1/2 -translate-x-1/2 -top-2 -translate-y-full bg-sky-400 w-72 px-4 py-2 rounded-xl cursor-auto">
              {help}
            </div>
          </div>
        )}
      </div>
      {children}
    </div>
  );
};

function shuffleArray<T>(array: T[]): T[] {
  // Create a copy of the array to avoid modifying the original array
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    // Generate a random index from 0 to i
    const j = Math.floor(Math.random() * (i + 1));

    // Swap elements at indices i and j
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

const GameSettings = ({
  mode,
  source,
}: {
  mode: "album" | "google" | "googlealbum";
  source: any;
}) => {
  const router = useRouter();
  const [allowCustomAvatars, setAllowCustomAvatars] = useState(true);
  const [allowEmotes, setAllowEmotes] = useState(true);
  const [randomize, setRandomize] = useState(false);
  const [ready, setReady] = useState(false);
  const [googleSelectorOpen, setGoogleSelectorOpen] = useState(false);
  const [googleSource, setGoogleSource] = useState<any>(null);
  const [timePerPicture, setTimePerPicture] = useState(20);
  const [timeError, setTimeError] = useState("");
  // const [dayMode, setDayMode] = useState(false);
  const [dateMode, setDateMode] = useState<"day" | "month" | "year">("month");

  useEffect(() => {
    if (mode === "album") {
      localStorage.setItem("gameSource", JSON.stringify(source));
      setReady(true);
    }
  }, [mode, source]);

  const startGame = async () => {
    if (randomize) {
      let source = JSON.parse(localStorage.getItem("gameSource")!);
      source.images = shuffleArray(source.images);
      localStorage.setItem("gameSource", JSON.stringify(source));
    }
    router.push(
      `/host/game?avatars=${allowCustomAvatars}&emotes=${allowEmotes}&randomize=${randomize}&time=${timePerPicture}&dateMode=${dateMode}`
    );
  };

  const verifyTime = useCallback((time: number) => {
    if (time < 5) {
      setTimePerPicture(5);
      setTimeError("Minimum time per picture is 5 seconds");
    } else if (time > 120) {
      setTimePerPicture(120);
      setTimeError("Maximum time per picture is 120 seconds");
    } else {
      setTimeError("");
    }
  }, []);

  return (
    <div className="bg-[#fafafa] w-full min-h-[100vh] flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-md w-[600px] max-w-[95vw] h-[700px] max-h-[95vh] text-center p-5 flex flex-col">
        <h1 className="text-3xl font-bold mb-6">Game Settings</h1>
        <Setting name="Picture set">
          {mode === "album" ? (
            <CreatedAlbum
              title={source.title!}
              slim={true}
              subtitle={`${source.images!.length} photos | ${new Date(
                source.$createdAt
              ).getDate()}/${
                new Date(source.$createdAt).getMonth() + 1
              }/${new Date(source.$createdAt).getFullYear()}`}
              image={
                source.headerImage
                  ? `https://api.picturedate.xyz/v1/storage/buckets/images/files/${source.headerImage}/preview?width=200&project=main`
                  : undefined
              }
            />
          ) : mode === "google" ? (
            googleSource == null ? (
              <div
                onClick={() => setGoogleSelectorOpen(true)}
                className="my-2 bg-sky-400 py-2 px-5 text-2xl font-medium rounded-xl shadow-lg cursor-pointer flex items-center group hover:shadow-xl hover:shadow-black/20 duration-300 hover:-translate-x-0.5 hover:-translate-y-0.5"
              >
                <img
                  alt="Google Photos"
                  src="/photos.png"
                  width={50}
                  height={50}
                  className="mr-3 group-hover:rotate-[360deg] duration-700 ease-out"
                />
                Select Photos
              </div>
            ) : (
              <CreatedAlbum
                title={"Google Photos Library"}
                slim={true}
                subtitle={`${googleSource.images!.length} photos | ${new Date(
                  googleSource.$createdAt
                ).getDate()}/${
                  new Date(googleSource.$createdAt).getMonth() + 1
                }/${new Date(googleSource.$createdAt).getFullYear()}`}
                image={
                  googleSource.headerImage
                    ? googleSource.headerImage
                    : undefined
                }
              />
            )
          ) : mode === "googlealbum" && googleSource == null ? (
            <div
              onClick={() => setGoogleSelectorOpen(true)}
              className="my-2 bg-sky-400 py-2 px-5 text-2xl font-medium rounded-xl shadow-lg cursor-pointer flex items-center group hover:shadow-xl hover:shadow-black/20 duration-300 hover:-translate-x-0.5 hover:-translate-y-0.5"
            >
              <img
                alt="Google Photos"
                src="/photos.png"
                width={50}
                height={50}
                className="mr-3 group-hover:rotate-[360deg] duration-700 ease-out"
              />
              Select Album
            </div>
          ) : (
            <CreatedAlbum
              title={googleSource.title!}
              slim={true}
              subtitle={`${googleSource.images!.length} photos | ${new Date(
                googleSource.$createdAt
              ).getDate()}/${
                new Date(googleSource.$createdAt).getMonth() + 1
              }/${new Date(googleSource.$createdAt).getFullYear()}`}
              image={
                googleSource.headerImage ? googleSource.headerImage : undefined
              }
            />
          )}
        </Setting>
        <Setting name="Time per picture">
          <div className="flex items-center">
            <input
              onBlur={() => {
                verifyTime(timePerPicture);
              }}
              type="number"
              value={timePerPicture}
              onChange={(e) => setTimePerPicture(parseInt(e.target.value))}
              className="w-10 h-10 text-center rounded-lg outline-black/30 text-xl font-medium mr-1"
            />
            <div className="flex flex-col justify-center items-center">
              <img
                alt="Increase time"
                src="/smallarrowup.svg"
                onClick={(e) => {
                  {
                    let t = timePerPicture + 1;
                    setTimePerPicture(t);
                    verifyTime(t);
                  }
                }}
                className="bg-sky-400/20 rounded-md w-4 h-4 mb-0.5 cursor-pointer hover:-translate-y-0.5 duration-300 active:translate-y-0 hover:bg-sky-400/60 active:bg-sky-400"
              ></img>
              <img
                alt="Decrease time"
                onClick={(e) => {
                  let t = timePerPicture - 1;
                  setTimePerPicture(t);
                  verifyTime(t);
                }}
                src="/smallarrowdown.svg"
                className="bg-sky-400/20 rounded-md w-4 h-4 cursor-pointer hover:translate-y-0.5 duration-300 active:translate-y-0 hover:bg-sky-400/60 active:bg-sky-400"
              ></img>
            </div>
          </div>
        </Setting>
        <div className="text-right text-red-400 font-bold">{timeError}</div>
        <Setting
          name="Allow custom avatars"
          help="Whether to allow players to take a selfie and use it as their avatar. Even with this setting disabled, players can choose from a selection of default avatars."
        >
          <Switcher
            value={allowCustomAvatars}
            setValue={setAllowCustomAvatars}
          />
        </Setting>
        <Setting name="Allow emotes">
          <Switcher value={allowEmotes} setValue={setAllowEmotes} />
        </Setting>
        <Setting name="Randomize order of pictures">
          <Switcher value={randomize} setValue={setRandomize} />
        </Setting>
        <Setting
          name="Mode"
          help={`By selecting "day", players will try to guess the exact date a picture was taken on. In the "month" mode, players won't be able to select a day, and will only be able to choose a year and a month.`}
        >
          <div className="flex items-center">
            <div
              className={`w-28 h-10 flex items-center justify-center text-xl mr-2 ${
                dateMode === "day"
                  ? "bg-sky-400 cursor-default font-bold"
                  : "bg-sky-400/50 cursor-pointer"
              } rounded-full relative transition-all duration-150 ease-in-out`}
              onClick={() => setDateMode("day")}
            >
              Day
            </div>
            <div
              className={`w-28 h-10 flex items-center justify-center text-xl ${
                dateMode === "month"
                  ? "bg-sky-400 cursor-default font-bold"
                  : "bg-sky-400/50 cursor-pointer"
              } rounded-full relative transition-all duration-150 ease-in-out`}
              onClick={() => setDateMode("month")}
            >
              Month
            </div>
            <div
              className={`w-28 h-10 flex items-center justify-center text-xl ml-2 ${
                dateMode === "year"
                  ? "bg-sky-400 cursor-default font-bold"
                  : "bg-sky-400/50 cursor-pointer"
              } rounded-full relative transition-all duration-150 ease-in-out`}
              onClick={() => setDateMode("year")}
            >
              Year
            </div>
          </div>
        </Setting>
        <div className="flex-1 relative flex flex-col-reverse items-center">
          <button
            disabled={!ready}
            className="bg-sky-300 py-2 px-6 rounded-3xl mt-5 font-medium text-[1.3rem] enabled:hover:w-[45%] duration-200 disabled:text-black/40 w-[40%]"
            onClick={startGame}
          >
            Start Game
          </button>
        </div>
      </div>
      {googleSelectorOpen && (
        <GoogleImageChooser
          mode={mode as "google" | "googlealbum"}
          confirm={(
            images: any,
            title: string | null,
            header: string | null
          ) => {
            setGoogleSelectorOpen(false);
            let source = {
              images: images.map((image: any) => {
                return {
                  url: image.url + "=h2048",
                  date: image.date,
                };
              }),
              title: title ? title : "PictureDate",
              $createdAt: title ? images[0].date : Date.now(),
              headerImage: header ? header : images[0].url,
            };
            localStorage.setItem("gameSource", JSON.stringify(source));
            setGoogleSource(source);
            setReady(true);
            /*
        source = {
      images: images.map((image) => ({
        url: `https://api.picturedate.live/v1/storage/buckets/images/files/${image.$id}/view?project=main`,
        date: image.dateTaken,
      })),
      title: source.title,
      $createdAt: source.$createdAt,
      headerImage: source.headerImage,
    };
        */
          }}
        />
      )}
    </div>
  );
};

export default GameSettings;
