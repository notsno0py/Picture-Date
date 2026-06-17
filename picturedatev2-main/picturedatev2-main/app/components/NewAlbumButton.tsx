import Link from "next/link";
import React from "react";

const NewAlbumButton = () => {
  return (
    <Link href="/dashboard/library/new" className="max-w-full">
      <div className="inline-block border-dashed border-white/60 border-2 px-5 text-2xl w-[500px] max-w-full text-start rounded-lg mb-8">
        <span className="text-7xl align-middle mr-5 inline-block mb-3">+</span>
        Create a new album
      </div>
    </Link>
  );
};

export default NewAlbumButton;
