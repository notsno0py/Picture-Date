"use client";
import React, { useCallback, useRef, useState } from "react";
import SidebarItem from "./SidebarItem";

const MobileSidebar = () => {
  const [open, setOpen] = useState(false);
  const bg = useRef(null);

  const waitAndClose = useCallback(() => {
    setTimeout(() => {
      setOpen(false);
    }, 100);
  }, [setOpen]);

  return (
    <div className="block md:hidden">
      <div
        className="material-symbols-outlined md:hidden text-4xl fixed left-4 top-3 z-[2001] select-none cursor-pointer"
        onClick={() => {
          setOpen(!open);
        }}
      >
        menu
      </div>
      <h1
        className={`font-bold text-3xl fixed top-4 left-16 z-[2001] ${
          open ? "opacity-100" : "opacity-0"
        } duration-150`}
      >
        PictureDate!
      </h1>
      <div
        ref={bg}
        onClick={(e) => {
          if (e.target === bg.current) setOpen(false);
        }}
        className={`fixed left-0 top-0 w-full h-full bg-black/20 z-[2000] ${
          open ? "block" : "hidden"
        }`}
      ></div>
      <div
        className={`fixed top-0 duration-150 w-[75%] h-full bg-white pt-16 px-4 shadow-black/30 z-[2000] ${
          open ? "left-0 shadow-xl" : "-left-[75%]"
        }`}
      >
        <SidebarItem link="/dashboard/host" text="Host" click={waitAndClose} />
        <SidebarItem
          link="/dashboard/library"
          text="Library"
          click={waitAndClose}
        />
        <SidebarItem
          link="/dashboard/explore"
          text="Explore"
          click={waitAndClose}
        />
        <SidebarItem
          link="/dashboard/settings"
          text="Settings"
          click={waitAndClose}
        />
      </div>
    </div>
  );
};

export default MobileSidebar;
