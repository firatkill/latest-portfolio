import Tour from "@/components/tour/Tour";
import { featured, profile, tour } from "@/lib/content";
import { VIEW_KEY } from "@/lib/tour/stops.mjs";
import "./tour.css";

export const viewport = { themeColor: "#0d1022" };

// Someone who chose the plain version last time gets it again, unless the
// address points at a particular stop of the tour. This runs before the page
// is drawn, so there is no flash of the tour first.
const rememberedView = `try{if(localStorage.getItem(${JSON.stringify(VIEW_KEY)})==="plain"&&!location.hash){document.documentElement.style.visibility="hidden";location.replace("/plain")}}catch(e){}`;

export default function Home() {
  // The four middle stops are the featured projects, with the tour's extra copy.
  const stations = featured.map((project, i) => ({ ...project, ...tour.stations[i] }));
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: rememberedView }} />
      <Tour profile={profile} start={tour.start} stations={stations} summary={tour.summary} />
    </>
  );
}
