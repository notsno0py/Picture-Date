import React from "react";
import { redirect } from "next/navigation";
import GameSettings from "./GameSettings";
import { getAlbum, getPublicAlbum, getUser } from "@/appwrite";

const PregamePage = async ({ searchParams }: { searchParams: any }) => {
  const mode = searchParams.mode;
  if (!["album", "google", "googlealbum"].includes(mode))
    return redirect("/dashboard");
  const isPublic = searchParams.public ? true : false;

  let source;
  if (mode === "album") {
    if (isPublic) {
      source = await getPublicAlbum(searchParams.albumid);
    } else {
      const { doc } = (await getUser())!;
      const albums = doc.albums || [];
      source = albums.find((a) => a.$id === searchParams.albumid);
    }

    if (!source) return redirect("/dashboard/host");
    const images = source.images || [];
    if (images.length < 5) return redirect("/dashboard/host");
    source = {
      images: images.map((image) => ({
        url: `https://api.picturedate.xyz/v1/storage/buckets/images/files/${image.$id}/view?project=main`,
        date: image.dateTaken,
        desc: image.description,
      })),
      title: source.title,
      $createdAt: source.$createdAt,
      headerImage: source.headerImage,
    };
  } else if (mode === "google") {
    source = null;
  } else if (mode === "googlealbum") {
    source = null;
  }

  if (source === undefined) return redirect("/dashboard/host");

  return <GameSettings mode={mode} source={source} />;
};

export default PregamePage;
