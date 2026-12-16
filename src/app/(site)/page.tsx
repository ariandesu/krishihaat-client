import { FarmerStory } from '@/components/home/farmer-story';
import { HarvestBoard } from '@/components/home/harvest-board';
import { Hero } from '@/components/home/hero';
import { HowItWorks } from '@/components/home/how-it-works';
import { OpenBatches } from '@/components/home/open-batches';
import { SeasonCalendar } from '@/components/home/season-calendar';
import { getBatches, getCrops } from '@/lib/server-api';
import type { Batch } from '@/lib/types';

/** Every open batch that still has kilos, page by page, for the season calendar. */
async function getAllAvailableBatches(): Promise<Batch[]> {
  const first = await getBatches({ available: 'true', limit: '50', page: '1' });
  const batches = [...first.batches];
  for (let page = 2; page <= first.totalPages; page += 1) {
    batches.push(...(await getBatches({ available: 'true', limit: '50', page: String(page) })).batches);
  }
  return batches;
}

export default async function HomePage() {
  const [next, latest, crops, available] = await Promise.allSettled([
    getBatches({ available: 'true', limit: '5' }),
    getBatches({ available: 'true', sort: 'newest', limit: '6' }),
    getCrops(),
    getAllAvailableBatches(),
  ]);
  const nextBatches = next.status === 'fulfilled' ? next.value.batches : null;
  return (
    <main>
      <Hero nextBatch={nextBatches?.[0] ?? null} />
      <HarvestBoard batches={nextBatches} />
      <OpenBatches batches={latest.status === 'fulfilled' ? latest.value.batches : null} />
      <HowItWorks batches={nextBatches ?? []} />
      <SeasonCalendar
        crops={crops.status === 'fulfilled' ? crops.value : null}
        batches={available.status === 'fulfilled' ? available.value : null}
      />
      <FarmerStory />
    </main>
  );
}
