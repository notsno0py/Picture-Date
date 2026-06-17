"use client";
import React, { useRef, useState } from "react";
import { ImageDocument } from "@/types";
import { useRouter } from "next/navigation";
import { setHeaderImageAction, updateImageAction } from "@/actions";
import PopperButton from "./PopperButton";

const EditPhoto = ({
  image,
  isHeader,
  albumId,
}: {
  image: ImageDocument;
  isHeader: boolean;
  albumId: string;
}) => {
  const overlay = useRef(null);
  const router = useRouter();
  const date = new Date(image.dateTaken!);
  const [selectedDate, setSelectedDate] = useState<any>(
    `${date.getFullYear()}-${(date.getMonth() + 1)
      .toString()
      .padStart(2, "0")}-${date.getDate().toString().padStart(2, "0")}`
  );
  const [desc, setDesc] = useState(image.description || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [header, setHeader] = useState(isHeader);

  return (
    <div
      className="fixed w-full h-lvh top-0 left-0 bg-black/10 flex justify-center items-center z-50"
      ref={overlay}
      onMouseDown={(e) => {
        if (e.button !== 0) return;
        if (e.target === overlay.current && !loading) router.back();
      }}
    >
      <div className="bg-white w-[500px] h-[90vh] rounded shadow-md pt-4 pb-8 px-8 flex flex-col items-center relative">
        <h1 className="text-4xl font-bold mb-6">Edit Photo</h1>
        <img
          src={`https://api.picturedate.xyz/v1/storage/buckets/images/files/${image.$id}/preview?width=450&project=main`}
          alt="Image preview"
          className="w-64 h-64 object-cover rounded-lg shadow origin-bottom hover:scale-[1.4] duration-300"
        />
        <div className="flex items-center mt-4">
          <input
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
            }}
            type="date"
            className="bg-sky-400/40 px-4 py-1 rounded"
          />
          <button
            onClick={async () => {
              if (header) return;
              setHeader(true);
              if (!(await setHeaderImageAction(albumId, image.$id))) {
                setHeader(false);
                alert("Failed to set as header");
              }
            }}
            className={`ml-2 relative before:text-black ${
              header
                ? "before:content-['Currently_set_as_header']"
                : "before:content-['Click_to_set_as_header']"
            } before:absolute before:left-1/2 before:-translate-y-full before:-translate-x-1/2 before:text-base before:pointer-events-none before:bg-orange-400 before:px-3 before:py-0.5 before:rounded-full before:text-nowrap before:duration-150 before:opacity-0 hover:before:opacity-100 before:top-0 hover:before:-top-2.5`}
            disabled={header}
          >
            <img
              src={`/icons/${!header ? "notheader" : "header"}.svg`}
              alt="Header"
              className="filterorange w-10 h-10"
            />
          </button>
        </div>

        <textarea
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          maxLength={250}
          className="resize-none w-full h-40 ml-2 px-3 py-2 mt-4 bg-black/5 rounded-lg placeholder-black/40 text-xl border-none outline-none focus:ring-2 focus:ring-sky-500/80 duration-200 selection:bg-sky-500/60 selection:text-white/60"
          placeholder="Describe your photo here (5-30 words)"
        ></textarea>
        <p className="text-red-500 w-full">{error}</p>

        <div className="flex-1"></div>
        <div className="flex">
          <button
            disabled={loading}
            className="bg-sky-400 px-4 py-1 text-lg rounded-full shadow font-bold hover:bg-sky-400/80 mr-2"
            onClick={async () => {
              if (!selectedDate || selectedDate === "") {
                alert("Please select a date");
                return;
              }

              if (desc.length > 0) {
                let wordCount = desc.split(" ").length;
                if (wordCount < 5 || wordCount > 30) {
                  setError("Description must be between 5 and 30 words");
                  return;
                }
              }
              setError("");
              setLoading(true);
              if (
                await updateImageAction(
                  image.$id,
                  selectedDate,
                  desc.length > 0 ? desc : undefined
                )
              ) {
                router.back();
              }
              setLoading(false);
            }}
          >
            Save
          </button>
          <button
            className="bg-red-400 px-4 py-1 text-lg rounded-full shadow font-bold hover:bg-red-400/80"
            disabled={loading}
            onClick={() => {
              router.back();
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditPhoto;
