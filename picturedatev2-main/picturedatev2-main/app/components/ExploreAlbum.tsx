import { AlbumDocument } from "@/types";
import Image from "next/image";
import React from "react";
import PopperButton from "./PopperButton";
import Link from "next/link";

const ExploreAlbum = ({ album }: { album: AlbumDocument }) => {
  return (
    <div className="bg-black h-[450px] w-[350px] rounded-3xl relative overflow-hidden group">
      <Image
        fill={true}
        src={`https://api.picturedate.xyz/v1/storage/buckets/images/files/${album.headerImage}/preview?width=450&project=main`}
        alt="Album Image"
        className="opacity-80 rounded-3xl object-cover"
      />
      {/* <div className="absolute top-2 right-4 text-white font-bold text-lg drop-shadow">
        {album.images?.length} pictures
      </div> */}
      <div className="absolute top-0 left-0 w-full h-full backdrop-blur-sm fadetop p-6"></div>

      <div className="absolute top-0 left-0 w-full h-full p-6 group-hover:backdrop-blur-md duration-300 rounded-3xl ">
        <div className="w-full h-full relative top-[335px] group-hover:top-0 duration-300">
          <h1 className="text-white font-bold text-3xl overflow-hidden text-ellipsis text-nowrap max-w-full group-hover:text-wrap relative drop-shadow">
            {album.title}
          </h1>
          <h1 className="text-white font-bold text-xl overflow-hidden text-ellipsis text-nowrap max-w-full drop-shadow">
            {album.publisher}{" "}
            <span className="font-normal">
              • {album.images?.length} pictures
            </span>
          </h1>
          <p className="text-white opacity-0 group-hover:opacity-100 duration-300 mt-2">
            {album.description}
          </p>
          <div className="absolute right-4 bottom-6 scale-[2] text-sky-400">
            <Link href={`/host?mode=album&public=true&albumid=${album.$id}`}>
              <PopperButton
                src="/icons/arrow_circle_right.svg"
                text="Host"
                className="filterblue"
              />
            </Link>
          </div>
          {/* <h1 className="text-white font-bold mt-1">
            Pictures: {album.images?.length}
          </h1> */}
        </div>
      </div>
    </div>
  );
};

export default ExploreAlbum;
