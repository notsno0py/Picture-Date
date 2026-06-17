import { AlbumDocument } from "@/types";
import React from "react";
import PopperButton from "./PopperButton";
import Link from "next/link";
import { deleteAlbumAction, login, logout } from "@/actions";

const CreatedAlbum = ({
  slim,
  image,
  small,
  title,
  subtitle,
  published,
  children,
  downButtons,
  disabled,
}: {
  slim?: boolean;
  image?: string;
  small?: boolean;
  title: string;
  subtitle: string;
  published?: boolean;
  children?: React.ReactNode;
  downButtons?: boolean;
  disabled?: boolean;
}) => {
  return (
    <div
      className={`text-start rounded-lg flex flex-col justify-center shrink-0 bg-white shadow-md overflow-hidden relative ${
        downButtons ? "md:pr-16 h-auto md:h-[5.25rem]" : "h-[5.25rem] pr-16"
      }  my-0 ${
        // was my-2
        slim ? "" : "w-[500px] max-w-full"
      }`}
    >
      <div
        className={`flex items-center ${
          downButtons ? "h-[5.25rem] md:h-auto" : ""
        }`}
      >
        <img
          src={
            image ||
            "https://static-00.iconduck.com/assets.00/no-image-icon-2048x2048-2t5cx953.png"
          }
          alt="Album Image"
          className={`object-cover ${
            small ? "h-[80%] w-[4.2rem] ml-2" : "h-[100%] w-[5.25rem]"
          }`}
        />
        <div className="overflow-hidden ml-2">
          <div className="flex items-center">
            <h1 className="font-bold">{title}</h1>
            {disabled && (
              <>
                {" "}
                <span className="material-symbols-outlined text-red-500 ml-2">
                  close
                </span>
                <h1 className="font-bold text-red-500">Disabled</h1>
              </>
            )}
            {published !== undefined && (
              <div
                className={`material-symbols-outlined text-[20px] ml-1 ${
                  published ? "text-green-500" : "text-black"
                }`}
              >
                {published ? "public" : "lock"}
              </div>
            )}
          </div>

          <h2 className="text-nowrap overflow-hidden text-ellipsis">
            {subtitle}
          </h2>
        </div>

        <div
          className={`ml-auto absolute right-2 top-0 h-full justify-center items-center flex-row-reverse ${
            downButtons ? "hidden md:flex" : "flex"
          }`}
        >
          {children}
        </div>
      </div>
      {downButtons && (
        <div className="items-center flex flex-row-reverse md:hidden px-3 justify-center gap-6 py-2 w-full border-t-[1px] border-black/30">
          {children}
        </div>
      )}
    </div>
  );
};

export const LibraryAlbum = ({ album }: { album: AlbumDocument }) => {
  return (
    <div className="size-[240px] bg-red-400 relative rounded-lg group">
      <img
        className="absolute top-0 left-0 w-full h-full object-cover rounded-lg"
        src={
          album.headerImage
            ? `https://api.picturedate.xyz/v1/storage/buckets/images/files/${album.headerImage}/preview?width=500&project=main`
            : undefined
        }
        alt=""
      />
      <div className="absolute left-2 bottom-2 z-10 cursor-default text-white font-bold bg-black/60 px-2 py-1 rounded text-sm max-w-[80%] text-left group-hover:bg-transparent duration-300 origin-bottom-left group-hover:scale-110 ">
        {album.title}
      </div>

      <div className="absolute top-0 left-0 w-full h-full bg-black/50 rounded-lg duration-300 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white">
        <Link
          href={`/host?mode=album&albumid=${album.$id}`}
          className="scale-[1.4]"
        >
          <PopperButton
            src="/icons/arrow_circle_right.svg"
            text="Host"
            className="filterblue"
          />
        </Link>
        <div className="absolute top-2 right-2 p-2 bg-black/30 rounded flex flex-col h-[40px] gap-2 group/e overflow-hidden hover:h-[148px] duration-300 cursor-default hover:scale-125 origin-top-right">
          <div className="material-symbols-outlined aspect-square mb-2">
            more_vert
          </div>
          <div className="material-symbols-outlined aspect-square text-orange-400 duration-300 hover:-translate-y-[1px] cursor-pointer">
            edit
          </div>
          <div className="material-symbols-outlined aspect-square text-red-400 duration-300 hover:-translate-y-[1px] cursor-pointer">
            delete
          </div>
          <div className="material-symbols-outlined aspect-square text-green-400 duration-300 hover:-translate-y-[1px] cursor-pointer">
            globe
          </div>
        </div>
      </div>
    </div>
  );
};

export const AlbumWrapper = ({
  album,
  extraButtons,
}: {
  album: AlbumDocument;
  extraButtons?: boolean;
}) => {
  const date = new Date(album.$createdAt);
  return (
    <CreatedAlbum
      downButtons={extraButtons}
      key={album.$id}
      title={album.title!}
      published={extraButtons ? (album.published ? true : false) : undefined}
      subtitle={`${album.images!.length} photos | ${date.getDate()}/${
        date.getMonth() + 1
      }/${date.getFullYear()}`}
      image={
        album.headerImage
          ? `https://api.picturedate.xyz/v1/storage/buckets/images/files/${album.headerImage}/preview?width=200&project=main`
          : undefined
      }
    >
      <Link href={`/host?mode=album&albumid=${album.$id}`}>
        <PopperButton
          src="/icons/arrow_circle_right.svg"
          text="Host"
          className="filterblue"
        />
      </Link>
      {extraButtons &&
        (!album.published ? (
          <>
            <Link href={`/dashboard/library/edit/${album.$id}`}>
              <PopperButton
                src="/icons/edit_circle.svg"
                text="Edit"
                className="filterorange"
              />
            </Link>
            <PopperButton
              src="/icons/cancel_circle.svg"
              text="Delete"
              className="filterred"
              confirm={true}
              action={deleteAlbumAction}
              actionData={album.$id}
            />
            <Link href={`/dashboard/library/publish/${album.$id}`}>
              <PopperButton
                src="/icons/publish.svg"
                text="Publish"
                className="filtergreen2"
              />
            </Link>
          </>
        ) : (
          <PopperButton
            src="/icons/cancel_circle.svg"
            text="Delete"
            className="filterred"
            confirm={true}
            action={deleteAlbumAction}
            actionData={album.$id}
          />
        ))}
    </CreatedAlbum>
  );
};

export default CreatedAlbum;
