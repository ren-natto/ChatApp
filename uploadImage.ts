import { storage } from "./firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export async function uploadImage(uri: string) {
  const response = await fetch(uri);
  const blob = await response.blob();

  const filename = `images/${Date.now()}.jpg`;
  const storageRef = ref(storage, filename);

  await uploadBytes(storageRef, blob);

  const url = await getDownloadURL(storageRef);
  return url;
}
