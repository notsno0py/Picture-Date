"use server";
import {
  addImageToAlbum,
  createAlbum,
  createJWT,
  createRecovery,
  deleteAlbum,
  deleteImageFromAlbum,
  deleteImageFromDatabase,
  disconnectGooglePhotos,
  getAlbum,
  getGooglePhotosToken,
  getImageClearance,
  getUser,
  loginWithEmailAndPassword,
  publishAlbum,
  setHeaderImage,
  setProgress,
  signOut,
  signupWithEmailAndPassword,
  updateGooglePhotosTokens,
  updateImage,
  updateRecovery,
  uploadImage,
} from "@/appwrite";
import { errorMessages, randomInt, sleep } from "@/utils";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function login(state: { error: string }, formData: FormData) {
  const email = formData.get("email");
  const password = formData.get("password");
  if (typeof email !== "string" || typeof password !== "string")
    return { error: "Invalid email or password" };
  const res = await loginWithEmailAndPassword(email, password);
  if (res.success) {
    return redirect("/dashboard/host");
  } else {
    return { error: errorMessages[res.type!] || res.type };
  }
}

export async function disconnectGooglePhotosAction(formData: FormData) {
  const res = await disconnectGooglePhotos();
  if (res) revalidatePath("/dashboard/settings");
  return res;
}

export async function getAlbumAction(id: string) {
  return await getAlbum(id);
}

export async function publishAlbumAction(albumId: string, desc: string) {
  const res = await publishAlbum(albumId, desc);
  if (res) redirect("/dashboard/library");
  return res;
}

export async function updateImageAction(
  imageId: string,
  date: Date,
  description?: string
) {
  return await updateImage(imageId, date, description);
}

export async function addImageToAlbumAction(albumId: string, imageId: string) {
  const res = await addImageToAlbum(albumId, imageId);
  if (res) revalidatePath("/dashboard/library/edit/" + albumId);
  return res;
}

export async function setHeaderImageAction(albumId: string, imageId: string) {
  if (await setHeaderImage(albumId, imageId)) {
    revalidatePath("/dashboard/library/edit/" + albumId);
    return true;
  } else {
    return false;
  }
}

export async function deleteImageFromAlbumAction({
  albumId,
  imageId,
}: {
  albumId: string;
  imageId: string;
}) {
  const res = await deleteImageFromAlbum(albumId, imageId);
  if (res) revalidatePath("/dashboard/library/edit/" + albumId);
  return res;
}

export async function uploadImageAction(formData: FormData) {
  const res = await uploadImage(
    formData.get("file") as File,
    new Date(formData.get("date") as string)
  );
  if (!res)
    return {
      success: false,
      message: "Upload failed. Make sure all files are under 8MB.",
    };
  return { success: true, id: res };
}

export async function createJWTAction() {
  return await createJWT();
}

export async function clearForImageUploadAction() {
  return await getImageClearance();
}

export async function createAlbumAction(
  state: { error: string },
  formData: FormData
) {
  const albumName = formData.get("albumName") as string;
  if (!albumName) return { error: "Please fill out the album name" };
  if (albumName.length > 24)
    return { error: "Album name must be less than 25 characters" };
  const res = await createAlbum(albumName);
  if (res.success) {
    redirect("/dashboard/library/edit/" + res.albumId);
  } else {
    return { error: res.message! };
  }
}

export async function deleteAlbumAction(albumId: string) {
  const res = await deleteAlbum(albumId);
  if (res) revalidatePath("/dashboard/library");
  return res;
}

export async function deleteImageFromDatabaseAction(
  sourceAlbum: string,
  imageId: string
) {
  const res = await deleteImageFromDatabase(imageId);
  if (res.status) revalidatePath("/dashboard/library/edit/" + sourceAlbum);
  return res;
}

export async function logout() {
  await signOut();
  redirect("/login");
}

export async function signup(
  state: { email: string | null; pass: string | null; cpass: string | null },
  formData: FormData
) {
  const email = formData.get("email");
  const password = formData.get("password");
  const cpassword = formData.get("cpassword");
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    typeof cpassword !== "string"
  )
    return { email: "Invalid credentials", pass: "", cpass: "" };
  if (password !== cpassword)
    return { email: null, pass: null, cpass: "Passwords do not match" };
  const res = await signupWithEmailAndPassword(email, password);
  if (res.success) {
    await sleep(1000);
    redirect("/dashboard/host");
  } else {
    if (res.type === "user_already_exists") {
      return {
        email: errorMessages[res.type] || res.type,
        pass: null,
        cpass: null,
      };
    } else if (res.type == "general_argument_invalid") {
      return {
        email: null,
        pass: errorMessages[res.type] || res.type,
        cpass: null,
      };
    }
    return { email: errorMessages[res.type!] || res.type, pass: "", cpass: "" };
  }
}

export async function forgotPassword(
  state: { state: string },
  formData: FormData
) {
  const email = formData.get("email");
  if (typeof email !== "string") return { state: "error" };
  try {
    const res = await createRecovery(email);
    return { state: res ? "success" : "error" };
  } catch {
    return { state: "error" };
  }
}

export async function forgotPasswordConfirm(
  state: { state: string },
  formData: FormData
) {
  const password = formData.get("password") as string;
  const cpassword = formData.get("cpassword") as string;
  const userId = formData.get("userId") as string;
  const secret = formData.get("secret") as string;
  if (!password || !cpassword || !userId || !secret)
    return { state: "Please fill out every field" };
  if (password !== cpassword) return { state: "Password do not match" };
  try {
    const res = await updateRecovery(userId, secret, password);
    if (!res.success) {
      return {
        state: errorMessages[res.message!] || "Couldn't update password",
      };
    }
    redirect("/login");
  } catch {
    return { state: "Couldn't update password" };
  }
}

export async function getProgress() {
  const user = await getUser();
  if (!user) return -1;
  return user.doc.progress || 0;
}
