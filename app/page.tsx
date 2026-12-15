import { Garden } from "@/components/sections/Garden";
import { Guests } from "@/components/sections/Guests";
import { Hero } from "@/components/sections/Hero";
import { Ingredients } from "@/components/sections/Ingredients";
import { Menu } from "@/components/sections/Menu";
import { Story } from "@/components/sections/Story";
import { Visit } from "@/components/sections/Visit";
import { WhatsOn } from "@/components/sections/WhatsOn";
import { FEATURED, RING } from "@/lib/featured";
import { DISHES } from "@/lib/menu";

export default function Home() {
  return (
    <>
      <Hero dishes={RING} />
      <Story />
      <Menu groups={FEATURED} total={DISHES.length} />
      <Ingredients />
      <Garden />
      <WhatsOn />
      <Guests />
      <Visit />
    </>
  );
}
