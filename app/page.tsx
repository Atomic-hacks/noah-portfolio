import BottomNav from "@/components/landing/BottomNav";
import SectionPager from "@/components/landing/SectionPager";
import SiteFrame from "@/components/landing/SiteFrame";

export default function Home() {
  return (
    <main className="h-full w-full">
      {/* BottomNav lives inside the pager so it can read and drive the
          current slide through context. */}
      <SectionPager>
        <SiteFrame />
        <BottomNav />
      </SectionPager>
    </main>
  );
}
