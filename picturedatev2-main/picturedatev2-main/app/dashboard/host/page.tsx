import CreatedAlbum, {
  AlbumWrapper,
  LibraryAlbum,
} from "@/app/components/CreatedAlbum";
import NewAlbumButton from "@/app/components/NewAlbumButton";
import PopperButton from "@/app/components/PopperButton";
import Separator, { SeparatorLegacy } from "@/app/components/Separator";
import { getUser } from "@/appwrite";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import RemoteControl from "./RemoteControl";

const HostDashboardPage = async () => {
  const { account, doc } = (await getUser())!;

  const isHosting = await (
    await fetch(
      `${process.env.NEXT_PUBLIC_LIVE_SERVER}/ishosting?userid=${account.$id}`
    )
  ).json();

  if (isHosting) return <RemoteControl />;

  const albums = doc.albums || [];

  return (
    <div className="text-center w-full px-8 flex flex-col items-center pb-4">
      <div className="flex flex-col items-center bg-black/20 rounded-lg py-4 mb-4 text-white w-full">
        <h1 className="text-4xl font-bold mb-6">Let&apos;s get it rolling!</h1>
        <h2 className="text-xl mb-2">Select an album</h2>
        <NewAlbumButton />
      </div>
      <div className="w-full flex items-start flex-wrap gap-5 bg-black/20 p-4 rounded-lg flex-1 ">
        {albums.length > 0 ? (
          // albums.slice(0, 2).map((a) => <AlbumWrapper album={a} key={a.$id} />)
          albums.slice(0, 2).map((a) => <LibraryAlbum album={a} key={a.$id} />)
        ) : (
          <div className="-mt-8"></div>
        )}
      </div>
    </div>
  );
};

export default HostDashboardPage;
