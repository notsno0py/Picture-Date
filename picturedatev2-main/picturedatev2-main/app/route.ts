import { getAccount } from "@/appwrite";
import { redirect } from "next/navigation";

export async function GET(req: Request) {
  const account = await getAccount();

  if (!account) {
    redirect("/welcome");
  } else {
    redirect("/dashboard");
  }
}
