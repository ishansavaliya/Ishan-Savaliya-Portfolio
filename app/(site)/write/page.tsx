import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Blog",
  robots: { index: false },
};

export default function WritePage() {
  // Old public bookmarks now open the reading list.
  redirect("/blog");
}
