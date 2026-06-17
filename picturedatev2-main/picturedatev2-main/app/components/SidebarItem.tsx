"use client";
import { usePathname, useRouter } from "next/navigation";
import React from "react";

const SidebarItem = ({
  link,
  text,
  click,
}: {
  link: string;
  text: string;
  click?: any;
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const ls = link.split("?")[0].split("/");
  const ps = pathname.split("/");
  const selected =
    pathname.startsWith(link) && ps[ls.length - 1] === ls[ls.length - 1];

  return (
    <div
      onClick={() => {
        router.push(link);
        router.refresh();
        if (click) click();
      }}
      className={`my-2 py-3 px-4 md:my-1 md:py-5 md:px-3 duration-300 rounded cursor-pointer hover:pl-5 md:hover:pl-4 text-2xl md:text-xl ${
        selected ? "bg-sky-500 cursor-default text-white" : "bg-sky-200"
      }`}
    >
      {text}
    </div>
  );
};

export default SidebarItem;
