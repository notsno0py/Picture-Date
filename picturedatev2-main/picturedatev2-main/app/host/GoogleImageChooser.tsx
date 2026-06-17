import { getProgress } from "@/actions";
import React, { useEffect, useState, useCallback } from "react";
import ProgressBar from "../components/ProgressBar";
import Image from "next/image";
import {
  getAlbums,
  replacePhoto,
  selectRandomPhotosFromAlbum,
  selectRandomPhotosFromLibrary,
} from "@/actionsGoogle";
import RandomImage from "./RandomImage";
import { motion } from "framer-motion";

export const MAX_IMAGES = 3000;

const GoogleImageChooser = ({
  confirm,
  mode,
}: {
  confirm: any;
  mode: "google" | "googlealbum";
}) => {
  const [progress, setProgress] = useState(0);
  const [amount, setAmount] = useState(15);
  const [images, setImages] = useState<{ url: any; date: any }[]>([]);
  const [albums, setAlbums] = useState<any[]>([]);
  const [selectedAlbum, setSelectedAlbum] = useState<any | null>(null);
  const [spareImages, setSpareImages] = useState<any[]>([]);

  const choosePhotos = useCallback(async (amount: number) => {
    let interval: NodeJS.Timeout | null = null;
    setTimeout(() => {
      interval = setInterval(async () => {
        const res = await fetch("/host/progress");
        const progress = await res.text();
        setProgress(Number.parseInt(progress));
      }, 2000);
    }, 1000);
    try {
      const res = await selectRandomPhotosFromLibrary(amount);
      if (!res.success) throw new Error();
      setImages(res.images!);
      console.log(res);
      setProgress(amount);
      if (interval) clearInterval(interval);
    } catch {
      alert(
        "Failed to import photos from Google Photos. Please try again later."
      );
      if (interval) clearInterval(interval);
    }
  }, []);

  const choosePhotosFromAlbum = useCallback(
    async (albumId: string, amount: number, total: number) => {
      let interval: NodeJS.Timeout | null = null;
      setTimeout(() => {
        interval = setInterval(async () => {
          const res = await fetch("/host/progress");
          const progress = await res.text();
          setProgress(Number.parseInt(progress));
        }, 2000);
      }, 1000);
      try {
        const res = await selectRandomPhotosFromAlbum(albumId, amount);
        if (!res.success) throw new Error();
        setImages(res.images!);
        setSpareImages(res.spareImages!);
        console.log(res);
        setProgress(total);
        if (interval) clearInterval(interval);
      } catch {
        alert(
          "Failed to import photos from Google Photos Album. Please try again later."
        );
        if (interval) clearInterval(interval);
      }
    },
    []
  );

  const getGoogleAlbums = useCallback(async () => {
    const res = await getAlbums();
    if (!res.success) return alert("Failed to fetch albums");
    console.log(res);
    setAlbums(res.albums!);
  }, []);

  useEffect(() => {
    // if problem - remove dependencies and then check
    if (mode === "google") {
      if (images.length === 0) choosePhotos(amount);
    } else {
      if (albums.length === 0) getGoogleAlbums();
    }
  }, [albums, amount, choosePhotos, getGoogleAlbums, images, mode]);

  return (
    <div className="fixed left-0 top-0 w-full h-full bg-black/10 flex justify-center items-center">
      <div className="bg-white w-[85%] h-[90%] rounded shadow-md pt-4 pb-8 flex flex-col items-center justify-center relative overflow-hidden">
        {/* TODO: Custom images amount */}
        {images.length > 0 ? (
          <>
            <h1 className="font-bold text-5xl text-center">
              Select {amount} photos{" "}
            </h1>
            <h2 className="text-2xl font-medium text-center">
              Click on a photo to replace it
            </h2>
            <div className="flex-1"></div>
            <div className="flex flex-wrap justify-center max-w-[1000px] overflow-y-auto py-4">
              {images.map((image, i) => (
                <RandomImage
                  url={image.url}
                  key={i}
                  onClick={async () => {
                    if (mode === "googlealbum" && spareImages.length === 0)
                      return alert(
                        "Cannot replace photo. You can try refreshing the page to try again."
                      );
                    setImages((prev) => {
                      const newImages = [...prev];
                      newImages[i] = {
                        url: null,
                        date: null,
                      };
                      return newImages;
                    });
                    if (mode === "google") {
                      const res = await replacePhoto();
                      if (!res.success) return alert("Failed to replace photo");
                      setImages((prev) => {
                        const newImages = [...prev];
                        newImages[i] = res.image!;
                        return newImages;
                      });
                    } else {
                      setSpareImages((prev) => {
                        const newImages = [...prev];
                        const randomIndex = Math.floor(
                          Math.random() * newImages.length
                        );
                        const newImage = newImages[randomIndex];
                        setImages((prev2) => {
                          const newImages2 = [...prev2];
                          newImages2[i] = newImage;
                          return newImages2;
                        });
                        newImages.splice(randomIndex, 1);
                        return newImages;
                      });
                    }
                  }}
                />
              ))}
            </div>
            <div className="flex-1"></div>
          </>
        ) : mode === "google" ? (
          <>
            <h1 className="font-bold text-2xl mb-3 text-center">
              Please wait, importing photos from Google...
            </h1>
            <ProgressBar value={progress} max={15} />
          </>
        ) : selectedAlbum ? (
          <>
            <h1 className="font-bold text-2xl mb-3 text-center">
              Please wait, importing photos from Google...
            </h1>
            <ProgressBar value={progress} max={selectedAlbum.mediaItemsCount} />
          </>
        ) : (
          <>
            <h1 className="font-bold text-5xl text-center">Select an album</h1>
            <div className="flex-1 flex items-center justify-center">
              <div className="flex w-full flex-wrap justify-center items-center gap-3 px-8">
                {albums
                  .filter((a) => a.mediaItemsCount)
                  .map((album, i) => (
                    <GoogleAlbum
                      key={i}
                      image={album.coverPhotoBaseUrl}
                      title={album.title}
                      amount={album.mediaItemsCount}
                      choose={() => {
                        setSelectedAlbum(album);
                        choosePhotosFromAlbum(
                          album.id,
                          amount,
                          album.mediaItemsCount
                        );
                      }}
                    />
                  ))}
              </div>
            </div>
          </>
        )}
        {images.length > 0 && (
          <motion.div
            animate={{
              opacity: !images.map((i) => i.url).includes(null) ? 1 : 0,
            }}
            transition={{
              duration: 0.2,
              ease: "easeOut",
            }}
            onClick={() =>
              confirm(
                images,
                selectedAlbum ? selectedAlbum.title : null,
                selectedAlbum ? selectedAlbum.coverPhotoBaseUrl : null
              )
            }
            className={`h-[100px] w-[230px] absolute ${
              !images.map((i) => i.url).includes(null)
                ? "right-[-155px]"
                : "right-[-210px]"
            } top-[50% - 50px] bg-sky-400 rounded-full flex hover:right-[5px] hover:flex-row-reverse pl-3 hover:pr-3 duration-300 ease-in-out items-center justify-between group/start cursor-pointer`}
          >
            <div className="h-full absolute left-[8px] flex items-center group-hover/start:left-[158px] duration-300 group-hover/start:duration-300 ease-in-out">
              <span className="material-symbols-outlined text-6xl">
                arrow_forward
              </span>
            </div>

            <span className="text-4xl font-bold flex-1 text-center duration-100 group-hover/start:duration-500 opacity-0 group-hover/start:opacity-100 pr-10">
              Confirm
            </span>
          </motion.div>
        )}
      </div>
    </div>
  );
};

const GoogleAlbum = ({
  image,
  title,
  amount,
  choose,
}: {
  image: string;
  title: string;
  amount: number;
  choose: any;
}) => {
  const valid = amount <= MAX_IMAGES && amount >= 5;
  return (
    <div
      className={`group flex-col inline-block w-[200px] my-3 ${
        valid && "cursor-pointer"
      }`}
      onClick={() => {
        if (amount > MAX_IMAGES) {
          alert(`There are too many photos in this album. >${MAX_IMAGES}`);
          return;
        } else if (amount < 5) {
          alert(`There are too few photos in this album. <5`);
          return;
        }
        choose();
      }}
    >
      <img
        className={`${
          valid &&
          "album-hover group-hover:outline-[3.5px] group-hover:outline-black group-hover:outline duration-75"
        }`}
        style={{
          height: "200px",
          width: "200px",
          borderRadius: "20px",
          objectFit: "cover",
        }}
        src={image}
        alt="catpicbooty"
      />
      <h2
        className="text-ellipsis w-full overflow-hidden text-nowrap"
        style={{
          textAlign: "center",
          marginTop: "12.5px",
          fontSize: "1.3em",
          fontWeight: "bold",
        }}
      >
        {title}
      </h2>
      <h5
        className="italic"
        style={{
          textAlign: "center",
          fontSize: "1em",
          color: valid ? "gray" : "red",
        }}
      >
        {amount} pictures
      </h5>
      {/* <h5
        className="italic"
        style={{
          textAlign: "center",
          fontSize: "1em",
          color: "gray",
        }}
      >
        september 9-11
      </h5> */}
    </div>
  );
};

export default GoogleImageChooser;
