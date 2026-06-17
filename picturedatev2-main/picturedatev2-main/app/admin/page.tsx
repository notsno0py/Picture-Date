import { getAccount, getGameLogs } from "@/appwrite";
import { redirect } from "next/navigation";

import React from "react";

const AdminPage = async () => {
  const logs = await getGameLogs();

  return (
    <div className="p-4 w-full h-full flex flex-col">
      <h1 className="text-6xl font-bold mb-10">PictureDate! Admin</h1>
      <div className="flex flex-col flex-1 gap-2 w-[800px]">
        {logs.map((log, _i) => (
          <a
            key={_i}
            href={`/admin/log/${log.$id}`}
            className="rounded-full bg-green-400/50 px-4 py-2 flex"
          >
            Game Log: {log.code} <span className="w-10"></span> Host: {log.host}
            <span className="w-10"></span>{" "}
            {new Date(log.$createdAt).toLocaleDateString()}{" "}
            {new Date(log.$createdAt).toLocaleTimeString()}{" "}
            <span className="w-10"></span>{" "}
            <span className="font-bold">CLICK TO VIEW</span>
          </a>
        ))}
      </div>
    </div>
  );
};

export default AdminPage;
