"use client";
import { publishAlbumAction } from "@/actions";
import Link from "next/link";
import React, { useCallback, useState } from "react";
import { useFormStatus } from "react-dom";

const Publish = ({
  albumId,
  title,
  header,
  images,
}: {
  albumId: string;
  title: string;
  header: string;
  images: string[];
}) => {
  const [loading, setLoading] = useState(false);
  const [desc, setDesc] = useState("");
  const [error, setError] = useState("");

  const publish = useCallback(
    async (desc: string) => {
      let wordCount = desc.split(" ").length;
      if (wordCount < 10 || wordCount > 30) {
        setError("Description must be between 10 and 30 words");
        return;
      }
      setError("");
      setLoading(true);
      console.log(await publishAlbumAction(albumId, desc));
      setLoading(false);
    },
    [setLoading, albumId]
  );

  return (
    <div className="w-[650px] text-center">
      <h1 className="text-4xl font-bold">Publish Album</h1>
      <h2 className="mt-4 text-xl">
        By publishing an album, it gets added to the{" "}
        <Link href={"/dashboard/explore"} className="text-sky-500 underline">
          Explore
        </Link>{" "}
        page and can be played by anyone.
      </h2>
      <div className="w-full flex flex-col items-start mt-10">
        <h1 className="text-2xl font-bold">
          Publishing album:{" "}
          <span className="bg-sky-400 px-3 py-0.5 rounded-lg">{title}</span>
        </h1>
        <div className="flex mt-4">
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold">Header image:</h1>
          </div>
          <img
            className="w-40 h-40 ml-2 object-cover rounded shadow origin-bottom hover:scale-[2] duration-300"
            src={`https://api.picturedate.xyz/v1/storage/buckets/images/files/${header}/preview?width=400&project=main`}
            alt="Header image"
          />
        </div>
        <div className="flex mt-4 w-full">
          <h1 className="text-2xl font-bold">Description:</h1>
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            maxLength={250}
            className="resize-none w-full h-40 ml-2 px-3 py-2 bg-black/5 rounded-lg placeholder-black/40 text-xl border-none outline-none focus:ring-2 focus:ring-sky-500/80 duration-200 selection:bg-sky-500/60 selection:text-white/60"
            placeholder="Describe your album here (10-30 words)"
          ></textarea>
        </div>
        <p className="text-red-500 w-full">{error}</p>
        <h1 className="w-full mt-5 text-xl font-bold">
          CAUTION: This action is irreversible.
        </h1>
        <h1 className="w-full mt-1 text-xl font-bold">
          CAUTION: A published album can't be edited.
        </h1>
        <button
          onClick={() => publish(desc)}
          disabled={loading}
          className="bg-sky-300 py-2 px-4 rounded-3xl mt-2 w-full font-medium text-[1.3rem] enabled:hover:scale-105 enabled:active:scale-100 duration-200 disabled:text-black/40"
        >
          Publish
        </button>
      </div>
    </div>
  );
};

export default Publish;
