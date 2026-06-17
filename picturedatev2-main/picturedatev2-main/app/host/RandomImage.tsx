import React from "react";

const RandomImage = ({ url, onClick }: { url: string; onClick: any }) => {
  return (
    <div
      onClick={() => {
        if (url != null) onClick();
      }}
      className={`w-40 h-40 relative m-1 duration-300 ${
        url != null &&
        "group hover:-translate-x-0.5 hover:-translate-y-0.5 cursor-pointer"
      }`}
    >
      <img
        alt="Photo"
        src={
          url === null
            ? "https://www.onwebchat.com/img/spinner.gif"
            : url + "=h400"
        }
        className="object-cover w-full h-full rounded-xl shadow-lg group-hover:shadow-black/40 duration-300"
      />
      <div className="absolute left-0 top-0 w-full h-full bg-black/50 rounded-xl duration-300 ease-in-out flex items-center justify-center opacity-0 group-hover:opacity-100">
        <img alt="Replace" src="/replace.svg" className="w-20 h-20" />
      </div>
    </div>
  );
};

export default RandomImage;
