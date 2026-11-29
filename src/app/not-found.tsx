import { LoadImage } from "@/components/LoadImage";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { asset } from "@/lib/site";
import { btnCoral } from "@/lib/ui";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-5 pt-30 pb-15 text-center">
      <div>
        <LoadImage src={asset("/images/not-found.webp")} alt="" width={640} height={640} className="mx-auto mb-5 w-[min(320px,70vw)]" />
        <h1 className="display text-[clamp(40px,7vw,80px)] text-navy-2">Page not found</h1>
        <p className="mt-3.5 mb-6 text-muted">That skill or page doesn&apos;t exist. It may have been renamed.</p>
        <Link href="/skills/" className={btnCoral}>Browse all skills <FiArrowRight /></Link>
      </div>
    </main>
  );
}
