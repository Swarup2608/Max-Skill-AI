import { Glyph } from "@/components/Decor";
import { Featured } from "@/components/home/Featured";
import { GuidesCta } from "@/components/home/GuidesCta";
import { Hero } from "@/components/home/Hero";
import { Library } from "@/components/home/Library";
import { Services } from "@/components/home/Services";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <div className="relative overflow-hidden rounded-b-[60px] bg-navy text-white">
        <Glyph speed={0.15} style={{ width: 520, height: 520, right: -120, top: 120 }} />
        <Glyph speed={-0.1} style={{ width: 420, height: 420, left: -140, top: 820 }} />
        <Services />
        <Library />
        <div className="h-30" />
      </div>
      <Featured />
      <GuidesCta />
    </main>
  );
}
