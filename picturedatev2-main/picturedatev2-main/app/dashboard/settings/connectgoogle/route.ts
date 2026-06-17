import { indexLibrary } from "@/actionsGoogle";
import { connectGooglePhotos, getGooglePhotosToken } from "@/appwrite";
import { redirect } from "next/navigation";

// function getEmail(idToken: string) {
//   const base64Url = idToken.split(".")[1];
//   const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
//   const jsonPayload = decodeURIComponent(
//     atob(base64)
//       .split("")
//       .map(function (c) {
//         return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
//       })
//       .join("")
//   );

//   const decodedToken = JSON.parse(jsonPayload);
//   const email = decodedToken.email;
//   return email;
// }

export async function GET(req: Request) {
  let currentToken = await getGooglePhotosToken();
  if (currentToken) {
    redirect("/dashboard/settings");
  }
  let url = new URL(req.url);
  const res = await fetch(
    `https://oauth2.googleapis.com/token?code=${url.searchParams.get(
      "code"
    )}&client_id=${process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}&client_secret=${
      process.env.GOOGLE_CLIENT_SECRET
    }&grant_type=authorization_code&redirect_uri=http://localhost:3000/dashboard/settings/connectgoogle`,
    {
      method: "POST",
    }
  );
  const json = await res.json();
  console.log(json.scope);
  if (json.scope !== "https://www.googleapis.com/auth/photoslibrary.readonly")
    redirect("/dashboard/settings");

  await connectGooglePhotos(json.refresh_token);
  indexLibrary();
  redirect("/dashboard/settings");
}
