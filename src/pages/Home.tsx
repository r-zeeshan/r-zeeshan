import { useState } from 'react';
import Seo from '@/components/Seo';
import Hero from '@/components/sections/Hero';
import Stages from '@/components/sections/Stages';
import SelectedWork from '@/components/sections/SelectedWork';
import HomeAbout from '@/components/sections/HomeAbout';
import GetInTouch from '@/components/sections/GetInTouch';
import { personGraph, DEFAULT_OG_ALT, SITE_DESCRIPTION } from '@/lib/seo';
import { TITLE } from '@/lib/site';

export default function Home() {
  // The product shown in the work switcher. The hero's "Shipped" list sets it too.
  const [active, setActive] = useState(0);
  return (
    <>
      <Seo
        title={`Zeeshan Hameed | ${TITLE}`}
        description={`${SITE_DESCRIPTION} See the products I've shipped.`}
        path="/"
        ogImageAlt={DEFAULT_OG_ALT}
        jsonLd={personGraph()}
      />
      <Hero onPick={setActive} />
      <Stages />
      <SelectedWork active={active} setActive={setActive} />
      <HomeAbout />
      <GetInTouch />
    </>
  );
}
