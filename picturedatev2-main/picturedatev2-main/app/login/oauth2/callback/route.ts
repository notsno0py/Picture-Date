import { getAdminClient, setSession } from "@/appwrite";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";
import { Account, Databases } from "node-appwrite";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const secret = url.searchParams.get("secret");
  const userId = url.searchParams.get("userId");
  if (!secret || !userId) return redirect("/login");
  const client = getAdminClient();
  const account = new Account(client);
  const databases = new Databases(client);
  const session = await account.createSession(userId, secret);
  try {
    await databases.getDocument("main", "users", session.userId);
  } catch {
    // WHEN UPDATING THIS REMEMBER ALSO EMAIL AND PASSWORD @ appwrite.ts
    await databases.createDocument("main", "users", session.userId, {
      premium: false,
    });
  }
  setSession(session.secret);
  console.log("Redirecting to dash");
  redirect("/dashboard/host");
}
