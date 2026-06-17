import { getGameLog } from "@/appwrite";
import React from "react";

const GameLog = async ({ params }: { params: { id: string } }) => {
  const log = await getGameLog(params.id);
  if (!log) return <div>Log not found</div>;
  return (
    <div className="whitespace-pre-line">{JSON.parse(log.logs).join("\n")}</div>
  );
};

export default GameLog;
