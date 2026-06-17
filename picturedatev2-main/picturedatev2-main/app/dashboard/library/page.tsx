import { getAlbums } from "@/appwrite";
import { redirect } from "next/navigation";
import CreatedAlbum, { AlbumWrapper } from "@/app/components/CreatedAlbum";
import NewAlbumButton from "@/app/components/NewAlbumButton";

const LibraryDashboardPage = async () => {
  const albums = await getAlbums();

  return (
    <div className="flex flex-col max-h-full pb-4 w-full">
      <h1 className="text-4xl font-bold mb-6 text-center">My Library</h1>
      <div className="flex justify-center w-full">
        <NewAlbumButton />
      </div>
      <div className="px-0 flex flex-col items-center gap-2 pb-4">
        {albums ? (
          albums.length > 0 ? (
            albums.map((a) => (
              <AlbumWrapper album={a} key={a.$id} extraButtons={true} />
            ))
          ) : (
            <div>You have no albums. Click the button above to create one!</div>
          )
        ) : (
          <>
            {/* <CreatedAlbumSkeleton />
            <CreatedAlbumSkeleton />
            <CreatedAlbumSkeleton />
            <CreatedAlbumSkeleton />
            <CreatedAlbumSkeleton /> */}
          </>
        )}
      </div>
    </div>
  );
};

export default LibraryDashboardPage;
