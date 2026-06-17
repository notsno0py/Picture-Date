import AlbumImage from "@/app/components/AlbumImage";
import EditPhoto from "@/app/components/EditPhoto";
import MyPhotos from "@/app/components/MyPhotos";
import { SeparatorLegacy } from "@/app/components/Separator";
import { getUser } from "@/appwrite";
import { ImageDocument } from "@/types";
import Link from "next/link";
import { redirect } from "next/navigation";
import React from "react";

export const fetchCache = "force-no-store";

const Edit = async ({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
}) => {
  const { doc } = (await getUser())!;
  const albums = doc.albums || [];
  const album = albums.find((a) => a.$id === params.id);

  // console.log(await test(album!.images![5].$id));

  if (album && album.published) return redirect("/dashboard/library");

  return (
    <div className="text-center max-w-[80%]">
      <h1 className="text-4xl font-bold mb-6">
        {album ? album.title : "Album not found"}
      </h1>

      {album && (
        <Link href={`/dashboard/library/edit/${params.id}?import=true`}>
          <button className="bg-sky-400 px-16 py-4 rounded-[100px] font-bold text-2xl shadow-md hover:-translate-x-1 hover:-translate-y-1 ease-in-out duration-300 hover:shadow-lg">
            Import images
          </button>
        </Link>
      )}

      <SeparatorLegacy />
      {album ? (
        album.images ? (
          album.images.length > 0 ? (
            album.images.map((i: ImageDocument) => (
              <AlbumImage key={i.$id} id={i.$id} albumId={params.id} />
            ))
          ) : (
            <div>
              This album is empty! Import some images by clicking the button
              above.
            </div>
          )
        ) : (
          <>...</>
        )
      ) : (
        <>
          <div>
            This album doesn&apos;t exist. You can create one in your library!
          </div>
          <Link href="/dashboard/library">
            <button className="bg-sky-400 px-10 py-3 rounded-[100px] font-bold text-xl shadow-md mt-3">
              Go to Library
            </button>
          </Link>
        </>
      )}

      {searchParams.import === "true" && <MyPhotos albumId={params.id} />}
      {searchParams.image &&
        album?.images?.find((i) => i.$id === searchParams.image) && (
          <EditPhoto
            image={album?.images?.find((i) => i.$id === searchParams.image)!}
            isHeader={album.headerImage === searchParams.image}
            albumId={album.$id}
          />
        )}
    </div>
  );
};

export default Edit;
