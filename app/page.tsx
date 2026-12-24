import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Effects from "@/components/Effects";
import Walk from "@/components/Walk";
import AllWork from "@/components/AllWork";
import Record from "@/components/Record";
import Bunting from "@/components/Bunting";
import Contact from "@/components/Contact";
import { mumbaiWind } from "@/lib/weather";

export default async function Home() {
  const reading = await mumbaiWind();
  return (
    <>
      <a href="#work" className="skip">Skip to work</a>
      <Nav />
      <main>
        <Hero reading={reading} />
        <Effects />
        <Walk />
        <AllWork />
        <Record />
        <Bunting />
      </main>
      <Contact />
    </>
  );
}
