import { deleteImageFromAlbumAction } from "@/actions";
import PopperButton from "./PopperButton";
import Link from "next/link";

const AlbumImage = ({ id, albumId }: { id: string; albumId: string }) => {
  return (
    <div className="bg-white inline-block p-3 shadow rounded m-1">
      <img
        src={`https://api.picturedate.xyz/v1/storage/buckets/images/files/${id}/preview?width=450&project=main`}
        alt="Album Image"
        className="w-48 h-48 object-cover mb-2"
      />
      <div className="flex justify-center gap-1">
        <div>
          <PopperButton
            src="/icons/cancel_circle.svg"
            text="Delete"
            className="filterred"
            opacity={true}
            always={true}
            confirm={true}
            action={deleteImageFromAlbumAction}
            actionData={{ albumId, imageId: id }}
          />
        </div>
        <Link href={`/dashboard/library/edit/${albumId}?image=${id}`}>
          <PopperButton
            src="/icons/edit_circle.svg"
            text="Edit"
            className="filterorange"
            opacity={true}
            always={true}
          />
        </Link>
      </div>
    </div>
  );
};

export default AlbumImage;
