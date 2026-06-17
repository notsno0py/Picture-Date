import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function middleware(request: NextRequest) {
  if (
    request.url.endsWith("/host/game/emotes") ||
    request.url.endsWith("/host/game/accessories")
  )
    return NextResponse.next();
  const session = cookies().get("a_session_main");
  if (!session) return NextResponse.redirect(new URL("/login", request.url));
  const fallback: any = {};
  fallback["a_session_" + process.env.NEXT_PUBLIC_APPWRITE_PROJECT!] =
    session.value;
  const res = await fetch(
    process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT + "/account",
    {
      headers: {
        "X-Appwrite-Project": process.env.NEXT_PUBLIC_APPWRITE_PROJECT!,
        "Content-Type": "application/json",
        "X-Fallback-Cookies": JSON.stringify(fallback),
      },
    }
  );
  if (res.status !== 200)
    return NextResponse.redirect(new URL("/login", request.url));
  const headers = new Headers(request.headers);
  headers.set("x-url", request.url);
  headers.set("x-userId", (await res.json()).$id);
  return NextResponse.next({
    request: {
      headers: headers,
    },
  });
}

export const config = {
  matcher: ["/dashboard/:path*", "/host/:path*"],
};
