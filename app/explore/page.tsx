import Link from "next/link";
import { Explore } from "@/components/explore/Explore";

export default function ExplorePage() {
  return (
    <main className="mx-auto min-h-dvh max-w-3xl px-4 pb-16 text-paper sm:px-8">
      <title>Explore · Margo</title>
      <Link className="my-6 inline-block text-body text-fog hover:text-paper" href="/">← Margo</Link>
      <Explore />
    </main>
  );
}
