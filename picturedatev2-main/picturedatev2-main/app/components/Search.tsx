"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";

export const SearchBar = () => {
  const [searchValue, setSearch] = useState("");
  const [searching, setSearching] = useState(false);
  const params = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    setSearching(false);
  }, [params, setSearching]);

  return (
    <form
      className="w-full text-center"
      onSubmit={(e) => {
        e.preventDefault();
        setSearching(true);
        router.push(`/dashboard/explore?q=${searchValue}`);
      }}
    >
      <input
        className={`bg-black/5 w-[700px] max-w-full h-[70px] rounded-2xl placeholder-black/40 text-xl px-6 py-2 border-none outline-none focus:ring-2 focus:ring-sky-500/80 duration-200 selection:bg-sky-500/60 selection:text-white/60 ${
          searching && "opacity-75"
        }`}
        value={searchValue}
        disabled={searching}
        onChange={(e) => setSearch(e.target.value)}
        onClick={(e) => {
          // if (document.activeElement === e.target) return;
          (e.target as HTMLInputElement).select();
          // TODO only select if not already selected
        }}
        placeholder="Enter a topic or album title..."
      />
    </form>
  );
};
