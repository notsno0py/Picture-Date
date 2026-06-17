"use client";
import { createAlbumAction } from "@/actions";
import React from "react";
import { useFormState } from "react-dom";

const initialState = {
  error: "",
};

const NewAlbum = () => {
  const [state, formAction] = useFormState(createAlbumAction, initialState);

  return (
    <div className="h-full flex justify-center items-center relative overflow-visible">
      <h1 className="text-4xl font-bold mb-6 absolute top-0 text-nowrap">
        Create an Album
      </h1>
      <form className="text-center" action={formAction}>
        <input
          name="albumName"
          type="text"
          placeholder="Album Name"
          className="py-3 px-4 text-black text-3xl rounded-xl shadow-md shadow- outline-none focus:shadow-black/40 duration-300"
        />
        <br />
        {state && state.error !== "" && (
          <h1 className="text-red-500 mt-1 text-lg font-medium">
            {state.error}
          </h1>
        )}
        <button className="bg-sky-200 px-5 py-2 rounded-md hover:bg-sky-300 duration-300 text-sky-700 mt-6 scale-125 shadow">
          Create
        </button>
      </form>
    </div>
  );
};

export default NewAlbum;
