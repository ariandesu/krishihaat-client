import { Fragment } from 'react';
import { SlideUpText } from '@/components/motion/slide-up-text';
import { FarmImage } from '@/components/shared/farm-image';
import { MONTHS } from '@/lib/constants';
import { dateParts } from '@/lib/format';
import type { Batch, Crop } from '@/lib/types';
import { cn } from '@/lib/utils';
import { LiveNotice } from './live-notice';

const MONTHS_LONG = MONTHS;
const MONTHS_SHORT = MONTHS.map((month) => month.slice(0, 3));

// Longest names first so "March" wins over "Mar".
const MONTH_PATTERN = new RegExp(
  [...MONTHS_LONG, ...MONTHS_SHORT].sort((a, b) => b.length - a.length).join('|'),
  'i',
);

/** Reads a season such as "May to July" as its first and last months, 1 to 12. Null when no month is named. */
function parseSeason(season: string): { start: number; end: number } | null {
  const found = [...season.matchAll(new RegExp(MONTH_PATTERN, 'gi'))]
    .map((match) => {
      const token = match[0].toLowerCase();
      const index = MONTHS_LONG.findIndex((month) => month.toLowerCase() === token);
      return index >= 0 ? index + 1 : MONTHS_SHORT.findIndex((month) => month.toLowerCase() === token) + 1;
    })
    .filter((month) => month > 0);
  if (found.length === 0) return null;
  return { start: found[0]!, end: found[found.length - 1]! };
}

/** The column (0 to 11) a month falls in, counting from the current month. */
const columnOf = (month: number, current: number) => (month - current + 12) % 12;

/** Season columns grouped into runs, so a season over the new year becomes two bars. */
function seasonBars(start: number, end: number, current: number): { left: number; width: number }[] {
  const length = ((end - start + 12) % 12) + 1;
  const columns = Array.from({ length }, (_, step) => columnOf(((start - 1 + step) % 12) + 1, current)).sort((a, b) => a - b);
  const bars: { left: number; width: number }[] = [];
  for (const column of columns) {
    const last = bars[bars.length - 1];
    if (last && column === last.left + last.width) last.width += 1;
    else bars.push({ left: column, width: 1 });
  }
  return bars;
}

const percent = (twelfths: number) => `${Number(((twelfths * 100) / 12).toFixed(1))}%`;

/**
 * What gets picked, and when. Columns start at the current month in Asia/Dhaka.
 * A bar is bright when an open batch of the crop still has kilos left, and faded otherwise.
 */
export function SeasonCalendar({ crops, batches }: { crops: Crop[] | null; batches: Batch[] | null }) {
  const current = Number(new Intl.DateTimeFormat('en-GB', { month: 'numeric', timeZone: 'Asia/Dhaka' }).format(new Date())) || 1;
  const columns = Array.from({ length: 12 }, (_, index) => ((current - 1 + index) % 12) + 1);
  const failed = crops === null || batches === null;

  return (
    <section className="kh-tint" style={{ paddingBlock: 'clamp(64px,8cqw,112px)' }}>
      <div className="kh-wrap kh-col kh-g48">
        <div className="kh-col kh-g16 kh-ctr">
          <h2 className="kh-h2"><SlideUpText inView>What gets picked, and when</SlideUpText></h2>
          <p className="kh-lead kh-mut" style={{ maxWidth: '34em' }}>Bright bars have batches open to book. Faded bars are in season, but sold out or not listed yet.</p>
        </div>
        {failed ? (
          <LiveNotice />
        ) : crops.length === 0 ? (
          <p className="kh-lead kh-mut">No crop seasons are listed right now.</p>
        ) : (
          <>
          <ul className="kh-sr">{crops.map((crop) => <li key={crop._id}>{crop.name}, picked from {crop.season}</li>)}</ul>
          <div className="kh-cal" aria-hidden="true">
            <span className="kh-c kh-mut kh-sm">Crop</span>
            {columns.map((month) => (
              <span key={month} className={cn('kh-m', month === current && 'kh-now')}>
                <span>{MONTHS_SHORT[month - 1]![0]}<b>{MONTHS_SHORT[month - 1]!.slice(1)}</b></span>
              </span>
            ))}
            {crops.map((crop) => {
              const season = parseSeason(crop.season);
              const cropBatches = batches.filter((batch) => (batch.cropId === crop._id || batch.cropName === crop.name) && batch.availableKg > 0);
              const open = cropBatches.length > 0;
              const earliest = cropBatches.sort((a, b) => a.harvestDate.localeCompare(b.harvestDate))[0];
              const earliestText = earliest ? `From ${dateParts(earliest.harvestDate).day} ${dateParts(earliest.harvestDate).month}` : '';
              return (
                <Fragment key={crop._id}>
                  <span className="kh-c">
                    <span className="relative size-[42px] flex-none overflow-hidden rounded-[12px]"><FarmImage src={crop.image} alt="" sizes="42px" /></span>
                    {crop.name}
                  </span>
                  <span className="kh-lane">
                    {season && seasonBars(season.start, season.end, current).map((bar, index) => (
                      <i key={index} className={open ? undefined : 'kh-p'} style={{ left: percent(bar.left), width: percent(bar.width) }}>
                        {index === 0 ? (open ? earliestText : 'Sold out') : ''}
                      </i>
                    ))}
                  </span>
                </Fragment>
              );
            })}
          </div>
          </>
        )}
      </div>
    </section>
  );
}
