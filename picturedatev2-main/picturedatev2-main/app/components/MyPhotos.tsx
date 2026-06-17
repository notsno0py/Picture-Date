"use client";
import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import EXIF from "exif-js";
import { useDropzone } from "react-dropzone";
import {
  addImageToAlbumAction,
  clearForImageUploadAction,
  deleteImageFromDatabaseAction,
  uploadImageAction,
} from "@/actions";
import { SeparatorLegacy } from "./Separator";
import { parseDate } from "@/utils";
import { ImageDocument } from "@/types";
import { useRouter } from "next/navigation";
import ProgressBar from "./ProgressBar";
import Image from "next/image";

const MyPhotos = ({ albumId }: { albumId: string }) => {
  const [uploaderr, setUploadErr] = useState("");
  const [uploading, setUploading] = useState(false);
  const [photos, setPhotos] = useState<string[] | null>(null);
  const [clearForUpload, setClearForUpload] = useState<number>(0);
  const [progress, setProgress] = useState<null | [number, number]>(null);
  // const [waitingForDate, setWaitingForDate] = useState<any>(null);
  // const [selectedDate, setSelectedDate] = useState<any>("");

  const [waiting, setWaiting] = useState<
    null | { file: File; date: string | null }[]
  >(null);
  const deleted = useRef<string[]>([]);

  const overlay = useRef(null);
  const router = useRouter();

  const addImage = useCallback(async () => {}, []);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length > clearForUpload) {
        if (clearForUpload === 0) {
          setUploadErr(
            "We're sorry, but you have reached the upload limit. If you believe this is an error, please contact us!"
          );
        } else {
          setUploadErr(
            "We're sorry, but you only have " +
              clearForUpload +
              " image slots left in your upload limit, try uploading less files. If you believe this is an error, please contact us!"
          );
        }
        return;
      }

      const waiting: { file: File; date: any }[] = [];
      let hasSomethingBro = false;

      for (const file of acceptedFiles) {
        if (!file) {
          waiting.push({ file: file, date: null });
          continue;
        } else {
          hasSomethingBro = true;
          waiting.push({ file: file, date: "" });
        }
      }
      if (!hasSomethingBro) {
        setUploadErr(
          "Only image files with the following extensions are accepted: .png, .jpeg, .jpg, .gif"
        );
        return;
      }
      setUploadErr("");
      setUploading(true);
      try {
        for (const image of waiting) {
          if (image.date === null) continue;
          const buffer = await image.file.arrayBuffer();
          let date = EXIF.readFromBinaryFile(buffer).DateTimeOriginal;
          if (date) {
            image.date = parseDate(date).toISOString().split("T")[0];
          }
        }

        // TODO: ONE ONLY
        if (
          waiting.length === 1 &&
          waiting[0].date !== null &&
          waiting[0].date !== ""
        ) {
        }

        setWaiting(waiting);

        // const formData = new FormData();
        // formData.append("file", acceptedFiles[0]);
        // formData.append("date", parseDate(date).toISOString());
        // const res = await uploadImageAction(formData);
        // setUploading(false);
        // if (!res.success) setUploadErr(res.message!);
        // setPhotos((prev) => (prev ? [...prev, res.id!] : [res.id!]));
      } catch (e) {
        console.error(e);
        setUploadErr("Upload failed.");
      }
    },
    [clearForUpload, setClearForUpload]
  );

  const { acceptedFiles, getRootProps, getInputProps, isDragActive, open } =
    useDropzone({
      onDrop,
      accept: {
        "image/png": [".png"],
        "image/jpeg": [".jpeg", ".jpg"],
        "image/gif": [".gif"],
      },
      multiple: true,
    });

  const fetchPhotos = useCallback(async () => {
    const { clear, images } = await clearForImageUploadAction();
    setClearForUpload(clear);
    setPhotos(images.map((i) => i.$id));
  }, [setPhotos, setClearForUpload]);

  useEffect(() => {
    fetchPhotos();
  }, [fetchPhotos]);

  useEffect(() => {
    if (!waiting) {
      let d = deleted.current;
      setPhotos((o) => {
        if (!o) return o;
        return [...o].filter((i) => !d.includes(i));
      });
      deleted.current = [];
    }
  }, [waiting, setPhotos]);

  return (
    <div
      className="fixed w-full h-lvh top-0 left-0 bg-black/10 flex justify-center items-center z-50"
      ref={overlay}
      onClick={(e) => {
        if (e.target === overlay.current) router.back();
      }}
    >
      <div className="bg-white w-[95vw] lg:w-[85vw] h-[90vh] rounded shadow-md pt-4 pb-8 px-8 md:px-12 lg:px-28 flex flex-col relative">
        <div
          onClick={() => {
            router.back();
          }}
          className="absolute cursor-pointer right-2 top-2 material-symbols-outlined text-4xl bg-red-400 rounded-full size-12 flex items-center justify-center scale-75"
        >
          close
        </div>
        <h1 className="text-4xl font-bold mb-6">My Photos</h1>
        <div
          className={`flex justify-center ${
            uploading && waiting ? "flex-1" : ""
          }`}
        >
          {uploading ? (
            waiting ? (
              <div className="h-full w-full relative">
                <div
                  onClick={async () => {
                    let toUpload = [...waiting];
                    setWaiting(null);
                    let total = toUpload.filter((i) => i.date !== null).length;
                    if (total > 1) {
                      setProgress([0, total]);
                    }
                    let uploaded = 0;
                    let failed = false;
                    for (const image of toUpload) {
                      if (image.date === null) continue;
                      try {
                        const date = new Date(image.date).toISOString();
                        const formData = new FormData();
                        formData.append("file", image.file);
                        formData.append("date", date);
                        const res = await uploadImageAction(formData);

                        if (!res.success) {
                          setUploading(false);
                          setUploadErr(res.message!);
                          failed = true;
                          break;
                        }
                        const res2 = await addImageToAlbumAction(
                          albumId,
                          res.id!
                        );
                        if (!res2) {
                          setUploadErr(
                            "Failed to add one or more images to the album, uploading anyways."
                          );
                          failed = true;
                        }

                        uploaded++;
                        setProgress([uploaded, total]);
                        setPhotos((prev) =>
                          prev ? [...prev, res.id!] : [res.id!]
                        );
                      } catch {
                        setUploading(false);
                        setUploadErr("Upload failed for one or more files.");
                        failed = true;
                        break;
                      }
                    }
                    setUploading(false);
                    if (!failed) {
                      router.back();
                    }
                  }}
                  className={`absolute right-10 bottom-5 z-10 px-6 py-2 rounded-full text-2xl font-bold shadow-lg ${
                    waiting.filter((i) => i.date === "").length === 0
                      ? "cursor-pointer animate-bounce bg-green-400"
                      : "cursor-default bg-red-300"
                  }`}
                >
                  Upload
                  {waiting.filter((i) => i.date === "").length === 0 && "!"}
                </div>
                <div className="flex absolute left-0 top-0 justify-center items-start flex-wrap overflow-y-auto h-full w-full gap-12 content-start pb-14">
                  {waiting.map((image, _i) => {
                    if (image.date === null) {
                      return <div key={_i}>bad file</div>;
                    } else {
                      return (
                        <div className="flex items-center" key={_i}>
                          <img
                            src={URL.createObjectURL(image.file)}
                            alt="Image preview"
                            className="w-48 h-48 object-cover rounded-lg shadow mr-8 z-50 duration-300" //  origin-top hover:scale-[3]
                          />
                          <div className="flex flex-col items-center">
                            <h1 className="font-bold mb-1 text-2xl">
                              Your file is ready to be uploaded
                            </h1>

                            <h2 className="font-medium mb-2 text-xl">
                              Please provide the date the photo was taken on:
                            </h2>
                            <div className="flex">
                              <input
                                value={image.date}
                                onChange={(e) =>
                                  setWaiting((o) => {
                                    const n = [...o!];
                                    n[_i].date = e.target.value;
                                    return n;
                                  })
                                }
                                type="date"
                                className={`${
                                  image.date === ""
                                    ? "bg-sky-400/40"
                                    : "bg-green-400/70"
                                } px-4 py-1 rounded`}
                              />
                              <button
                                className="ml-2 bg-red-400 px-4 py-1 rounded-full shadow font-bold hover:bg-red-400/80"
                                onClick={() => {
                                  if (waiting.length === 1) {
                                    setUploading(false);
                                    setWaiting(null);
                                    return;
                                  }
                                  setWaiting((o) => {
                                    const n = [...o!];
                                    n.splice(_i, 1);
                                    return n;
                                  });
                                }}
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    }
                  })}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                {progress && progress[1] > 1 ? (
                  <div>
                    <h1 className="font-bold mb-2 text-xl">
                      Your files are being uploaded...
                    </h1>
                    <ProgressBar max={progress[1]} value={progress[0]} />
                  </div>
                ) : (
                  <>
                    <h1 className="font-bold mb-2 text-xl">
                      Your file is being uploaded...
                    </h1>
                    <img
                      src="/loading.gif"
                      alt="Loading"
                      className="w-[50px] animate-spin"
                    />
                  </>
                )}
              </div>
            )
          ) : (
            <div
              {...getRootProps()}
              className={`border-dashed border-2 rounded w-[500px] h-[200px] flex flex-col justify-center cursor-default items-center border-sky-500 ${
                isDragActive ? "bg-sky-300" : "bg-sky-200"
              }`}
            >
              <input {...getInputProps()} />

              {isDragActive ? (
                <div>Drop here!</div>
              ) : (
                <>
                  <button className="bg-sky-400 rounded-[100px] py-3 px-8 font-bold text-xl mb-2 shadow shadow-black/30 hover:bg-sky-500">
                    Upload image
                  </button>
                  <div className="hidden md:block">
                    or drag & drop an image here
                  </div>
                  <div className="px-7 text-red-600 font-bold">{uploaderr}</div>
                </>
              )}
            </div>
          )}
        </div>

        {!(uploading && waiting) && (
          <>
            <SeparatorLegacy />
            <div className="flex-1 overflow-auto pt-1 -mt-1">
              {photos === null ? (
                [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((i) => (
                  <PhotoSkeleton key={i} />
                ))
              ) : photos.length > 0 ? (
                photos.map((p) => (
                  <Photo
                    id={p}
                    key={p}
                    albumId={albumId}
                    onDelete={() => {
                      deleted.current.push(p);
                      // console.log(deleted.current);
                    }}
                  />
                ))
              ) : (
                <div>You haven&apos;t imported any photos yet.</div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export const Photo = ({
  id,
  albumId,
  onDelete,
}: {
  id: string;
  albumId: string;
  onDelete: any;
}) => {
  //   const [photo, setPhoto] = useState<string | null>(null);
  //   useEffect(() => {
  //     const fetchPhoto = async () => {
  //         setPhoto()
  //       const res = await storage.getFileDownload("images", id);
  //       setPhoto(res.href);
  //     };
  //     fetchPhoto();
  //   }, []);

  //   if (!photo) return <PhotoSkeleton />;
  const img = useRef(null);
  const router = useRouter();

  const [confirmDelete, setConfirmDelete] = useState(0);
  const button = useRef<HTMLDivElement>(null);

  return (
    <div
      className={`inline-block relative w-[135px] h-[135px] lg:h-[175px] lg:w-[175px] rounded shadow mx-1 duration-300 ${
        confirmDelete === 2
          ? ""
          : "hover:shadow-xl group/img hover:-translate-x-0.5 hover:-translate-y-0.5 ease-in-out"
      }`}
      onClick={async (e) => {
        if (confirmDelete === 2) return;
        if (e.target === button.current) return;
        const res = await addImageToAlbumAction(albumId, id);
        if (res) {
          router.back();
        } else {
          alert("Failed to add image to album");
        }
      }}
    >
      <Image
        ref={img}
        src={`https://api.picturedate.xyz/v1/storage/buckets/images/files/${id}/preview?width=450&project=main`}
        alt="Album Photo"
        className="object-cover w-full h-full rounded"
        width={450}
        height={450}
      />
      <div
        className={`absolute top-0 left-0 w-full h-full justify-center items-center flex opacity-0 font-bold text-3xl duration-300 rounded ${
          confirmDelete === 2
            ? "opacity-100 text-red-500 bg-black/65"
            : "cursor-pointer group-hover/img:opacity-100 text-sky-400 bg-black/40"
        }`}
      >
        {confirmDelete === 2 ? (
          <div className="material-symbols-outlined text-8xl select-none">
            delete
          </div>
        ) : (
          <img
            src="/icons/add_circle.svg"
            alt="Add to album"
            className="filtersky400 h-[80px]"
          />
        )}
        <div
          ref={button}
          onClick={async () => {
            if (confirmDelete === 1) {
              // delete
              setConfirmDelete(3);
              const res = await deleteImageFromDatabaseAction(albumId, id);
              if (res.status) {
                onDelete();
                setConfirmDelete(2);
                // setTimeout(() => {
                //   router.back();
                // }, 500);
              } else {
                setConfirmDelete(0);
                if (!res.status && res.message) {
                  setTimeout(() => {
                    alert(res.message);
                  }, 100);
                }
              }
            } else if (confirmDelete === 0) {
              setConfirmDelete(1);
            }
          }}
          className={`absolute bottom-2 right-2 drop-shadow material-symbols-outlined select-none text-4xl ${
            confirmDelete === 2 ? "bg-green-500" : "bg-red-500 hover:bg-red-600"
          } text-black rounded-full size-12 flex items-center justify-center scale-75`}
        >
          {confirmDelete === 1
            ? "question_mark"
            : confirmDelete === 0
            ? "delete"
            : confirmDelete === 3
            ? "hourglass_top"
            : "check"}
        </div>
      </div>
    </div>
  );
};

const PhotoSkeleton = () => {
  return (
    <div className="w-[175px] h-[175px] rounded animate-skeleton inline-block mx-1"></div>
  );
};

export default MyPhotos;
