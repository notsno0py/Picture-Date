import { disconnectGooglePhotosAction } from "@/actions";
import { getGooglePhotosToken, getUser } from "@/appwrite";
import React from "react";
import IndexingProgressBar from "./IndexingProgressBar";
import { indexLibrary, indexLibraryAndRefreshAction } from "@/actionsGoogle";

const Settings = async () => {
  const googleConnected = await getGooglePhotosToken();

  return (
    <div className="flex flex-col max-h-full w-full px-8 items-center pb-8">
      <h1 className="text-4xl font-bold mb-6 text-center">Settings</h1>
      <div className="w-[800px] bg-white rounded-xl shadow-md p-6 flex-1">
        <h1 className="text-3xl font-bold mb-4">Account</h1>
        <h2 className="font-bold text-xl">Google Photos</h2>
        <h3>
          * This setting does not affect the way you log in. Any Google account
          can be used here.
        </h3>
        <div className="inline-block">
          {googleConnected ? (
            googleConnected.index ? (
              <div>
                {googleConnected.index === "error" && (
                  <>
                    <div className="text-red-500 font-bold text-3xl mt-3">
                      Unfortunately, an error occurred while indexing your
                      library.{" "}
                      <span className="">
                        You can't start games using Google Photos until your
                        library is indexed.
                      </span>{" "}
                      <span className="font-normal text-xl text-blue-600 underline">
                        What is indexing?
                      </span>
                    </div>
                    <form action={indexLibraryAndRefreshAction}>
                      <button
                        className={`flex items-center text-2xl font-bold py-2 px-4 rounded shadow-md mt-2 bg-sky-400 cursor-pointer duration-300 group`}
                      >
                        Try again
                      </button>
                    </form>
                  </>
                )}
                <form action={disconnectGooglePhotosAction}>
                  <button
                    className={`flex items-center text-2xl font-bold py-2 px-4 rounded-xl shadow-md mt-2 bg-[#f00] cursor-pointer hover:-translate-x-0.5 hover:-translate-y-0.5 duration-300 group`}
                  >
                    <img
                      src="/photos.png"
                      alt="Google Photos"
                      width={40}
                      height={40}
                      className="mr-2 group-hover:rotate-[360deg] duration-700 ease-out"
                    />{" "}
                    Disconnect
                  </button>
                </form>
              </div>
            ) : (
              <div>
                {/* <div className="border-solid border-2 border-green-500 p-2 rounded-xl">
                  <img
                    src="/icons/info.svg"
                    alt="Info"
                    className="filtergreen500 w-10 h-10"
                  />
                  <div>
                    <h1 className="text-green-500 font-bold text-3xl">
                      Connection successful! Your library is currently being
                      indexed.{" "}
                      <span className="">
                        You can't start games using Google Photos until this
                        process is complete.
                      </span>{" "}
                      <span className="font-normal text-xl text-blue-600 underline">
                        What is indexing?
                      </span>
                    </h1>
                  </div>
                </div> */}

                <div className="text-green-500 font-bold text-3xl mt-3">
                  Connection successful! Your library is currently being
                  indexed.{" "}
                  <span className="">
                    You can't start games using Google Photos until this process
                    is complete.
                  </span>{" "}
                  <span className="font-normal text-xl text-blue-600 underline">
                    What is indexing?
                  </span>
                </div>
                <h1 className="text-black text-xl font-bold mt-3">
                  Indexing progress:
                </h1>
                <IndexingProgressBar />
              </div>
            )
          ) : (
            <a
              href={`/dashboard/host/disabled`} //https://accounts.google.com/o/oauth2/v2/auth?scope=https://www.googleapis.com/auth/photoslibrary.readonly&response_type=code&redirect_uri=http://localhost:3000/dashboard/settings/connectgoogle&client_id=${process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}&access_type=offline
            >
              <div
                className={`flex items-center text-2xl font-bold py-2 px-4 rounded-xl shadow-md mt-2 bg-sky-400 cursor-pointer hover:-translate-x-0.5 hover:-translate-y-0.5 duration-300 group`}
              >
                <img
                  src="/photos.png"
                  alt="Google Photos"
                  width={40}
                  height={40}
                  className="mr-2 group-hover:rotate-[360deg] duration-700 ease-out"
                />{" "}
                Connect Photos
              </div>
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
