import Link from "next/link";
import Header from "@/components/Header";

export default function NotFound() {
  return (
    <>
      <Header title="Not found" />
      <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
        <p className="text-lg font-bold text-text">This page doesn&apos;t exist</p>
        <Link href="/" className="text-accent hover:underline">
          Back to the feed
        </Link>
      </div>
    </>
  );
}
