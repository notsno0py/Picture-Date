import Link from "next/link";
import React from "react";

const DisabledPage = () => {
  return (
    <div className="pt-4 text-center">
      <h1 className="text-red-500 font-bold text-5xl underline mb-4">
        Disabled. Why?
      </h1>
      <p
        className="
      max-w-[700px] text-3xl"
      >
        We once had the option to quickly start a game by simply logging into
        Google and it would automatically grab random photos from your library
        (or photos from a pre-existing Google album). Sadly this option is no
        longer available because Google had shut down parts of their API which
        enabled this feature. We hope you'll still have a great experience using
        the album editor!
      </p>
      <Link href="/dashboard/library/new">
        <button className="bg-sky-400 rounded-xl px-4 py-2 font-bold mt-6 text-2xl">
          Create a new album!
        </button>
      </Link>
    </div>
  );
};

export default DisabledPage;
