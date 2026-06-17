import { getUser } from "@/appwrite";
import Link from "next/link";
import { redirect } from "next/navigation";
import React from "react";
import Publish from "./Publish";

const PublishPage = async ({ params }: { params: { id: string } }) => {
  const { doc } = (await getUser())!;
  const albums = doc.albums || [];
  const album = albums.find((a) => a.$id === params.id);

  if (
    !album ||
    !album.images ||
    album.images.length === 0 ||
    !album.headerImage ||
    !album.title ||
    album.published
  ) {
    return redirect("/dashboard/library");
  }

  return (
    <Publish
      albumId={album.$id}
      title={album.title!}
      header={album.headerImage!}
      images={album.images!.map((i) => i.$id)}
    />
  );
};

export default PublishPage;
