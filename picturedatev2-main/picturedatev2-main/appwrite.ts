import "server-only";
import { cookies } from "next/headers";
import {
  Account,
  AppwriteException,
  Client,
  Databases,
  ID,
  Models,
  Permission,
  Query,
  Role,
  Storage,
} from "node-appwrite";
import {
  AlbumDocument,
  GameLogDocument,
  ImageDocument,
  UserDocument,
} from "./types";
import { ResponseCookie } from "next/dist/compiled/@edge-runtime/cookies";
import { InputFile } from "node-appwrite/file";

export function getAdminClient() {
  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT!)
    .setKey(process.env.APPWRITE_API_KEY!);
  return client;
}

export function getClient() {
  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT!);
  const session = cookies().get("a_session_main");
  if (session) {
    client.setSession(session.value);
  }
  return client;
}

export async function createJWT() {
  const client = getClient();
  const account = new Account(client);
  try {
    const { jwt } = await account.createJWT();
    return jwt;
  } catch {
    return null;
  }
}

export async function signOut() {
  const client = getClient();
  const account = new Account(client);
  await account.deleteSession("current");
  cookies().delete("a_session_main");
}

// export function isLoggedInHeaders() {
//   const h = headers();
//   return h.get("X-PictureDate-SignedIn") === "true";
// }

export async function getAccount() {
  const client = getClient();
  const account = new Account(client);
  try {
    return await account.get();
  } catch (e) {
    return null;
  }
}

export async function getExplore(text?: string) {
  const databases = new Databases(getAdminClient());
  const albums = text
    ? ((await databases.listDocuments("main", "albums", [
        Query.and([
          Query.equal("published", true),
          Query.or([
            Query.search("title", text),
            Query.search("description", text),
            Query.search("publisher", text),
          ]),
        ]),
      ])) as Models.DocumentList<AlbumDocument>)
    : ((await databases.listDocuments("main", "albums", [
        Query.equal("published", true),
      ])) as Models.DocumentList<AlbumDocument>);
  return albums.documents;
}

// export async function searchExplore(text: string) {
//   const databases = new Databases(getAdminClient());
//   const albums = (await databases.listDocuments("main", "albums", [
//     Query.and([
//       Query.equal("published", true),
//       Query.or([
//         Query.search("title", text),
//         Query.search("description", text),
//         Query.search("publisher", text),
//       ]),
//     ]),
//   ])) as Models.DocumentList<AlbumDocument>;
//   return albums.documents;
// }

export async function createAlbum(name: string) {
  const account = await getAccount();
  if (!account)
    return { success: false, message: "Please log in before doing this" };

  const databases = new Databases(getAdminClient());
  const userDoc = (await databases.getDocument(
    "main",
    "users",
    account.$id
    //  [Query.select(["premium", "albums"])]
  )) as UserDocument;
  // const userDoc = (await databases.getDocument("main", "users", account.$id, [
  //   Query.select(["premium", "albums"]),
  // ])) as UserDocument;
  if (!userDoc.premium! && userDoc.albums!.length >= 1)
    return {
      success: false,
      message:
        "You exceeded the album limit for the free plan. Upgrade to Premium to create more than 1 album.",
    };
  for (const album of userDoc.albums!)
    if (album.title === name)
      return {
        success: false,
        message: "You already have an album with this name!",
      };
  const albumDoc = await databases.createDocument(
    "main",
    "albums",
    ID.unique(),
    { user: userDoc.$id, images: [], title: name }
  );
  return { success: true, albumId: albumDoc.$id };
}

export async function publishAlbum(albumId: string, desc: string) {
  if (desc.length > 250) return false;
  if (desc.length < 10) return false;
  const account = await getAccount();
  if (!account) return false;
  const client = getAdminClient();
  const databases = new Databases(client);
  const storage = new Storage(client);
  try {
    const album = (await databases.getDocument(
      "main",
      "albums",
      albumId
    )) as AlbumDocument;
    if (!album) return false;
    if (album.user!.$id !== account.$id) return false;
    if (!album.images) return false;
    if (album.images.length < 5) return false;
    if (album.published) return false;
    for (const image of album.images!) {
      if (image.albums) {
        if (image.albums.filter((a) => a.published).length === 0) {
          await storage.updateFile("images", image.$id, undefined, [
            Permission.read(Role.any()),
            Permission.read(Role.user(account.$id)),
          ]);
        }
      } else {
        await storage.updateFile("images", image.$id, undefined, [
          Permission.read(Role.any()),
          Permission.read(Role.user(account.$id)),
        ]);
      }
    }
    await databases.updateDocument("main", "albums", albumId, {
      published: true,
      description: desc,
      publisher: account.email.split("@")[0],
    } as AlbumDocument);
    return true;
  } catch (e) {
    return false;
  }
}

export async function setSession(secret: string) {
  let o: Partial<ResponseCookie> = {
    httpOnly: true,
    secure: true,
    sameSite: "lax", // SET TO LAX IF OAUTH2 LOGIN REDIRECTS TO LOGIN PAGE (old: strict)
    path: "/",
    expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
  };
  if (process.env.NODE_ENV !== "development") {
    o["domain"] = ".picturedate.xyz";
  }
  cookies().set("a_session_main", secret, o);
}

export async function loginWithEmailAndPassword(
  email: string,
  password: string
) {
  const account = new Account(getAdminClient());
  try {
    const session = await account.createEmailPasswordSession(email, password);
    setSession(session.secret);
    return { success: true };
  } catch (e) {
    if (e instanceof AppwriteException) {
      // @ts-ignore
      return { success: false, type: e.type };
    }
    return { success: false, type: "unknown" };
  }
}

export async function addImageToAlbum(albumId: string, imageId: string) {
  const account = await getAccount();
  if (!account) return false;
  const databases = new Databases(getAdminClient());
  try {
    const album = (await databases.getDocument(
      "main",
      "albums",
      albumId
    )) as AlbumDocument;
    if (!album) return false;
    if (album.user!.$id !== account.$id) return false;
    if (album.published) return false;
    await databases.updateDocument("main", "albums", albumId, {
      images: album.images ? [...album.images, imageId] : [imageId],
      headerImage: album.headerImage || imageId,
    });
    return true;
  } catch {
    return false;
  }
}

export async function getGameLogs() {
  const account = await getAccount();
  if (!account) return [];
  if (!account.labels.includes("admin")) return [];
  const databases = new Databases(getAdminClient());
  try {
    const logs = (await databases.listDocuments("main", "gameLogs", [
      Query.orderDesc("$createdAt"),
      Query.limit(10),
      Query.select(["code", "host", "$createdAt", "$id"]),
    ])) as Models.DocumentList<GameLogDocument>;
    return logs.documents;
  } catch {
    return [];
  }
}

export async function getGameLog(id: string) {
  const account = await getAccount();
  if (!account) return null;
  if (!account.labels.includes("admin")) return null;
  const databases = new Databases(getAdminClient());
  try {
    const logs = (await databases.getDocument(
      "main",
      "gameLogs",
      id
    )) as GameLogDocument;
    return logs;
  } catch {
    return null;
  }
}

export async function deleteImageFromAlbum(albumId: string, imageId: string) {
  const account = await getAccount();
  if (!account) return false;
  const databases = new Databases(getAdminClient());
  try {
    const album = (await databases.getDocument(
      "main",
      "albums",
      albumId
    )) as AlbumDocument;
    if (!album) return false;
    if (album.user!.$id !== account.$id) return false;
    if (!album.images) return false;
    if (album.published) return false;
    const newImages = album.images!.filter((i) => i.$id !== imageId);
    await databases.updateDocument("main", "albums", albumId, {
      images: newImages,
      headerImage: newImages[0] ? newImages[0].$id : null,
    });
    return true;
  } catch {
    return false;
  }
}

export async function deleteImageFromDatabase(imageId: string) {
  const account = await getAccount();
  if (!account) return { status: false };
  const databases = new Databases(getAdminClient());
  const storage = new Storage(getAdminClient());
  try {
    const image = (await databases.getDocument(
      "main",
      "images",
      imageId
    )) as ImageDocument;
    if (!image) return { status: false };
    if (image.user!.$id !== account.$id) return { status: false };
    if (image.albums) {
      for (const album of image.albums) {
        if (album.published)
          return {
            status: false,
            message:
              "This image is inside a published album. Please delete or unpublish all published albums associated with this image.",
          };
      }
    }
    await storage.deleteFile("images", imageId);
    await databases.deleteDocument("main", "images", imageId);
    return { status: true };
  } catch {
    return { status: false };
  }
}

export async function uploadImage(file: File, dateTaken: Date) {
  try {
    const { clear } = await getImageClearance();
    if (!clear) return false;
    const account = await getAccount();
    if (!account) return false;
    const storage = new Storage(getAdminClient());
    const uploadedFile = await storage.createFile(
      "images",
      ID.unique(),
      InputFile.fromBuffer(file, file.name),
      [Permission.read(Role.user(account.$id))]
    );
    const databases = new Databases(getAdminClient());
    await databases.createDocument("main", "images", uploadedFile.$id, {
      dateTaken: dateTaken,
      user: account.$id,
    });
    return uploadedFile.$id;
  } catch (e) {
    console.error(e);
    return false;
  }
}

export async function signupWithEmailAndPassword(
  email: string,
  password: string
) {
  const client = getAdminClient();
  const account = new Account(client);
  const databases = new Databases(client);
  try {
    const user = await account.create(ID.unique(), email, password);
    // WHEN UPDATING THIS REMEMBER ALSO OAUTH2 @ login/oauth2/callback/route.ts
    // TODO: CHANGE PREMIUM TO FALSE BRO
    databases.createDocument("main", "users", user.$id, {
      premium: true,
    });
    await loginWithEmailAndPassword(email, password);
    return { success: true };
  } catch (e) {
    if (e instanceof AppwriteException) {
      // @ts-ignore
      return { success: false, type: e.type };
    }
    return { success: false, type: "unknown" };
  }
}

export async function createRecovery(email: string) {
  const account = new Account(getAdminClient());
  try {
    await account.createRecovery(
      email,
      "https://picturedate.xyz/login/reset/confirm"
    );
    return true;
  } catch {
    return false;
  }
}

export async function updateRecovery(
  userId: string,
  secret: string,
  password: string
) {
  const account = new Account(getAdminClient());
  try {
    await account.updateRecovery(userId, secret, password);
    return { success: true };
  } catch (e) {
    if (e instanceof AppwriteException) {
      // @ts-ignore
      return { success: false, message: e.type };
    }
    return { success: false };
  }
}

export async function getAlbum(albumId: string) {
  const databases = new Databases(getAdminClient());
  try {
    const album = (await databases.getDocument(
      "main",
      "albums",
      albumId
    )) as AlbumDocument;
    const account = await getAccount();
    if (!account) return null;
    if (album.user!.$id !== account.$id) return null;
    return album;
  } catch {
    return null;
  }
}

export async function getPublicAlbum(albumId: string) {
  const databases = new Databases(getAdminClient());
  try {
    const album = (await databases.getDocument(
      "main",
      "albums",
      albumId
    )) as AlbumDocument;
    if (!album.published) return null;
    return album;
  } catch {
    return null;
  }
}

export async function getImageClearance() {
  const user = await getUser();
  if (!user) return { clear: 0, images: [] };
  const images = user.doc.images || [];
  if (user.doc.premium) return { clear: 20, images: images };
  if (images.length >= 10) return { clear: 0, images: user.doc.images || [] };
  return { clear: 10 - images.length, images: user.doc.images || [] };
}

export async function connectGooglePhotos(token: string) {
  const account = await getAccount();
  if (!account) return false;
  const databases = new Databases(getAdminClient());
  try {
    await databases.updateDocument("main", "users", account.$id, {
      googlePhotos: JSON.stringify({
        refresh: token,
        access: null,
        index: null,
        lastIndexed: null,
      }),
    });
    return true;
  } catch {
    return false;
  }
}

export async function disconnectGooglePhotos() {
  const account = await getAccount();
  if (!account) return false;
  const databases = new Databases(getAdminClient());
  try {
    await databases.updateDocument("main", "users", account.$id, {
      googlePhotos: null,
    });
    return true;
  } catch {
    return false;
  }
}

export async function getGooglePhotosToken() {
  const account = await getAccount();
  if (!account) return null;
  const databases = new Databases(getAdminClient());
  const userDoc = (await databases.getDocument("main", "users", account.$id, [
    Query.select(["googlePhotos"]),
  ])) as UserDocument;
  return userDoc.googlePhotos
    ? (JSON.parse(userDoc.googlePhotos) as {
        refresh: string;
        access: string | null;
        index: any | null;
        lastIndexed: number | null;
      })
    : null;
}

export async function setProgress(progress: number) {
  const account = await getAccount();
  if (!account) return false;
  const databases = new Databases(getAdminClient());
  try {
    await databases.updateDocument("main", "users", account.$id, {
      progress: progress,
    });
    return true;
  } catch {
    return false;
  }
}

export async function updateGooglePhotosTokens(
  refresh: string,
  access: string
) {
  const account = await getAccount();
  if (!account) return false;
  const databases = new Databases(getAdminClient());
  let o = await getGooglePhotosToken();
  if (o) {
    o.refresh = refresh;
    o.access = access;
  } else {
    o = { refresh: refresh, access: access, index: null, lastIndexed: null };
  }
  try {
    await databases.updateDocument("main", "users", account.$id, {
      googlePhotos: JSON.stringify(o),
    });
    return true;
  } catch {
    return false;
  }
}

export async function updateGooglePhotosIndex(index: any) {
  const account = await getAccount();
  if (!account) return false;
  const databases = new Databases(getAdminClient());
  let o = await getGooglePhotosToken();
  if (!o) return false;
  o.index = index;
  o.lastIndexed = Date.now();
  try {
    await databases.updateDocument("main", "users", account.$id, {
      googlePhotos: JSON.stringify(o),
    });
    return true;
  } catch {
    return false;
  }
}

export async function updateImage(
  imageId: string,
  date: Date,
  description?: string
) {
  const account = await getAccount();
  if (!account) return false;
  const databases = new Databases(getAdminClient());
  try {
    const image = (await databases.getDocument(
      "main",
      "images",
      imageId
    )) as ImageDocument;
    if (!image) return false;
    if (image.user!.$id !== account.$id) return false;
    await databases.updateDocument("main", "images", imageId, {
      dateTaken: date,
      description: description,
    });
    return true;
  } catch {
    return false;
  }
}

export async function setHeaderImage(albumId: string, imageId: string) {
  const account = await getAccount();
  if (!account) return false;
  const databases = new Databases(getAdminClient());
  try {
    const album = (await databases.getDocument(
      "main",
      "albums",
      albumId
    )) as AlbumDocument;
    if (!album) return false;
    if (album.user!.$id !== account.$id) return false;
    if (album.published) return false;
    if (album.images!.filter((i) => i.$id === imageId).length === 0)
      return false;
    await databases.updateDocument("main", "albums", albumId, {
      headerImage: imageId,
    } as AlbumDocument);
    return true;
  } catch {
    return false;
  }
}

export async function getAlbums() {
  const account = await getAccount();
  if (!account) return [];
  const databases = new Databases(getAdminClient());
  const userDoc = (await databases.getDocument(
    "main",
    "users",
    account.$id
  )) as UserDocument;
  return userDoc.albums || [];
}

export async function getUser() {
  const account = await getAccount();
  if (!account) return null;
  const databases = new Databases(getAdminClient());
  const doc = (await databases.getDocument(
    "main",
    "users",
    account.$id
  )) as UserDocument;
  return { account, doc };
}

export async function deleteAlbum(albumId: string) {
  const account = await getAccount();
  if (!account) return false;
  const databases = new Databases(getAdminClient());
  try {
    const album = (await databases.getDocument(
      "main",
      "albums",
      albumId
    )) as AlbumDocument;
    if (!album) return false;
    if (album.user!.$id !== account.$id) return false;
    // if (album.published) return false;
    await databases.deleteDocument("main", "albums", albumId);
    return true;
  } catch {
    return false;
  }
}
