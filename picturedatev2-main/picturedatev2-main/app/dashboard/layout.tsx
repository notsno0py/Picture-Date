import React from "react";
import Navbar from "../components/Navbar";
import SidebarItem from "../components/SidebarItem";
import MobileSidebar from "../components/MobileSidebar";

const DashboardLayout = async ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="h-lvh flex flex-col overflow-hidden bg-sky-950">
      <Navbar dashboard={true} dark={true} />
      <MobileSidebar />
      <div className="flex flex-1 bg-sky-950 min-h-1">
        <div className="w-[300px] px-2 py-1 hidden md:flex items-center">
          <div className="flex flex-col w-full mb-[100px] bg-black/20 p-3 rounded-xl gap-2">
            <SidebarItem link="/dashboard/host" text="Host" />
            <SidebarItem link="/dashboard/library" text="Library" />
            <SidebarItem link="/dashboard/explore" text="Explore" />
            <SidebarItem link="/dashboard/settings" text="Settings" />
          </div>
        </div>
        <div className="flex-1 flex justify-center overflow-x-hidden relative">
          <div className="pt-4 px-4 md:px-0 w-full flex justify-center">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
