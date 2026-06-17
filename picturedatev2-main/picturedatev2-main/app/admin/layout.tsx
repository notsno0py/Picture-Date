import { getAccount } from "@/appwrite";
import { redirect } from "next/navigation";
import React from "react";

const layout = async ({ children }: { children: React.ReactNode }) => {
  const account = await getAccount();
  if (!account) redirect("/lol");
  if (!account.labels.includes("admin")) redirect("/lol");
  return children;
};

export default layout;
