import ExploreAlbum from "@/app/components/ExploreAlbum";
import { SearchBar } from "@/app/components/Search";
import { getExplore } from "@/appwrite";
import { sleep } from "@/utils";
import Image from "next/image";
import React from "react";

const ExplorePage = async ({
  searchParams,
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) => {
  let query;
  if (searchParams && searchParams["q"]) {
    query = searchParams["q"] as string;
  }
  const data = await getExplore(query);

  return (
    <div className="flex flex-col max-h-full w-full px-8 items-center pb-8">
      <h1 className="text-4xl font-bold mb-6 text-center">Explore</h1>
      <SearchBar />

      <div className="w-full h-full mt-8 rounded-xl">
        {data.length > 0 ? (
          data.map((album) => <ExploreAlbum key={album.$id} album={album} />)
        ) : (
          <div className="w-full text-center">
            <div className="material-symbols-rounded text-8xl">info</div>
            <div className="text-3xl">No results found</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExplorePage;
