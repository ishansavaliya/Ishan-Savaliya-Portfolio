export const COVER_LIMIT = 5 * 1024 * 1024;
export const COVER_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const COVER_FORMAT_ERROR = "Choose a JPG, PNG or WebP image.";
export const POST_SIZE_ERROR = "This post is too large to save. Shorten the text or replace embedded images with links. Your edits are still here.";

export function coverSizeError(size: number) {
  return "This image is " + (size / 1024 / 1024).toFixed(2) + " MB. Choose a cover of 5 MB or less.";
}

export function coverMatchesType(bytes: Uint8Array, type: string) {
  const starts = (...prefix: number[]) => prefix.every((value, i) => bytes[i] === value);
  switch (type) {
    case "image/jpeg": return starts(255, 216, 255);
    case "image/png": return starts(137, 80, 78, 71, 13, 10, 26, 10);
    case "image/webp": return starts(82, 73, 70, 70) && String.fromCharCode(...bytes.subarray(8, 12)) === "WEBP";
    default: return false;
  }
}

export function validatePost(form: FormData) {
  // Multipart text fields normalize line breaks to CRLF. Reserve space for action metadata and boundaries.
  const limit = 1024 * 1024 - 16 * 1024;
  let bytes = 0;
  for (const [name, value] of form) {
    if (typeof value !== "string") return "Upload your cover separately before saving.";
    if (value.length > limit) return POST_SIZE_ERROR;
    bytes += new Blob([name, value.replace(/\r\n?|\n/g, "\r\n")]).size;
    if (bytes > limit) return POST_SIZE_ERROR;
  }
  if (!String(form.get("title") ?? "").trim() || !String(form.get("body") ?? "").trim()) {
    return "Add a title and article body before saving.";
  }
  return "";
}
