import Seo from '@/components/Seo';
import HowItGoes from '@/components/sections/HowItGoes';
import Limits from '@/components/sections/Limits';
import Questions from '@/components/sections/Questions';
import Reviews from '@/components/sections/Reviews';
import Tour from '@/components/sections/Tour';
import YourRoom from '@/components/sections/YourRoom';
import { personGraph, DEFAULT_OG_ALT, SITE_DESCRIPTION } from '@/lib/seo';
import { TITLE } from '@/lib/site';

export default function Home() {
  return (
    <>
      <Seo
        title={`Zeeshan Hameed | ${TITLE}`}
        description={`${SITE_DESCRIPTION} See the products I've shipped.`}
        path="/"
        ogImageAlt={DEFAULT_OG_ALT}
        jsonLd={personGraph()}
      />
      <Tour />
      <Limits />
      <HowItGoes />
      <Reviews />
      <Questions />
      <YourRoom />
    </>
  );
}
