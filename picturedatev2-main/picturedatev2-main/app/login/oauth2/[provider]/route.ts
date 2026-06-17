import { getClient } from "@/appwrite";
import { redirect } from "next/navigation";
import { Account, OAuthProvider } from "node-appwrite";

const PROVIDERS = ["google"];

export async function GET(
  req: Request,
  { params }: { params: { provider: string } }
) {
  if (!PROVIDERS.includes(params.provider)) return redirect("/login");
  const client = getClient();
  const account = new Account(client);
  const res = await account.createOAuth2Token(
    params.provider as OAuthProvider,
    "https://picturedate.xyz/login/oauth2/callback",
    "https://picturedate.xyz/login/oauth2/fail" // "https://pictureda+te.xyz/login/oauth2/callback" "http://10.100.102.6:3000/login/oauth2/callback"
  );
  return redirect(res);
}
