export interface ClaudeBatchCommunity {
  satIso: string;
  batch: string;
  link: string;
}

export interface ClaudeOnlineWeekendInfo {
  targetTimestamp: number;
  satIso: string;
  satDateText: string;
  sunDateText: string;
  rangeText: string;
  shortRangeText: string;
  dateRange: string;
  year: number;
  fullDisplay: string;
  badgeDisplay: string;
  batchName: string;
  whatsappCommunityLink: string;
}

// Weekly Saturday schedule for Claude Masterclass Online WhatsApp Communities.
// Automatically switches to the next Saturday's batch every Saturday at 5:00 PM IST.
// Dec 26-27, 2026 (Christmas weekend) skipped: Claude Batch-5 runs for Jan 2-3, 2027 and switches to Batch-6 after Jan 2 5:00 PM IST.
export const CLAUDE_ONLINE_BATCH_SCHEDULE: ClaudeBatchCommunity[] = [
  { satIso: "2026-12-19", batch: "Claude Batch-4", link: "https://chat.whatsapp.com/LEKhjOr8FHyLQ1NnGw6PSw" },
  { satIso: "2027-01-02", batch: "Claude Batch-5", link: "https://chat.whatsapp.com/HbPA8hjbhDHKd02NbVVMiZ" },
  { satIso: "2027-01-09", batch: "Claude Batch-6", link: "https://chat.whatsapp.com/KQ8SzBxs9O0I5c542IVnwo" },
  { satIso: "2027-01-16", batch: "Claude Batch-7", link: "https://chat.whatsapp.com/BiMxHpV5SKu36EPwybXjx1" },
  { satIso: "2027-01-23", batch: "Claude Batch-8", link: "https://chat.whatsapp.com/J1JDzZa9yuK68Wh0PcL1vl" },
  { satIso: "2027-01-30", batch: "Claude Batch-9", link: "https://chat.whatsapp.com/DhT6g78uPomF42Pd1gZNtj" },
  { satIso: "2027-02-06", batch: "Claude Batch-10", link: "https://chat.whatsapp.com/LZvmhCy4pEc1YuT8fTg3OB" },
  { satIso: "2027-02-13", batch: "Claude Batch-11", link: "https://chat.whatsapp.com/FzjSCfQFn5R8IGNzZJVMbd" },
  { satIso: "2027-02-20", batch: "Claude Batch-12", link: "https://chat.whatsapp.com/DXshZGw72e8GoBBhsq5ozD" },
  { satIso: "2027-02-27", batch: "Claude Batch-13", link: "https://chat.whatsapp.com/Il485r2dVpS6faRgNurKQi" },
  { satIso: "2027-03-06", batch: "Claude Batch-14", link: "https://chat.whatsapp.com/LUnkJPFodfaJAyIl4Cvgb5" },
  { satIso: "2027-03-13", batch: "Claude Batch-15", link: "https://chat.whatsapp.com/GbMzeuqBddd1lGyeX2iA7T" }
];

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const FULL_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function getOrdinalSuffix(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

export function getActiveClaudeOnlineBatch(nowDate?: Date): ClaudeOnlineWeekendInfo {
  const nowMs = nowDate ? nowDate.getTime() : Date.now();
  const istNow = new Date(nowMs + IST_OFFSET_MS);

  // Baseline minimum Saturday: January 2, 2027 @ 5:30 PM IST (skipping Dec 26-27 Christmas weekend)
  const minSatIst = new Date(Date.UTC(2027, 0, 2, 17, 30, 0));

  const currentDay = istNow.getUTCDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
  let daysUntilSat = (6 - currentDay + 7) % 7;

  // Saturday 5:00 PM (17:00) IST cutoff: automatically roll over to next Saturday & Sunday
  if (currentDay === 6 && istNow.getUTCHours() >= 17) {
    daysUntilSat = 7;
  } else if (currentDay === 0) {
    daysUntilSat = 6;
  }

  let nextSatIst = new Date(
    Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate() + daysUntilSat, 17, 30, 0)
  );
  if (nextSatIst.getTime() < minSatIst.getTime()) {
    nextSatIst = minSatIst;
  }
  const nextSunIst = new Date(nextSatIst.getTime() + 24 * 60 * 60 * 1000);

  const satY = nextSatIst.getUTCFullYear();
  const satMIdx = nextSatIst.getUTCMonth();
  const satD = nextSatIst.getUTCDate();
  const sunMIdx = nextSunIst.getUTCMonth();
  const sunD = nextSunIst.getUTCDate();

  const satIso = `${satY}-${String(satMIdx + 1).padStart(2, "0")}-${String(satD).padStart(2, "0")}`;

  const satM = FULL_MONTHS[satMIdx];
  const sunM = FULL_MONTHS[sunMIdx];
  const satShort = SHORT_MONTHS[satMIdx];
  const sunShort = SHORT_MONTHS[sunMIdx];

  const satOrd = getOrdinalSuffix(satD);
  const sunOrd = getOrdinalSuffix(sunD);

  const isSameMonth = satMIdx === sunMIdx;
  const formattedRange = isSameMonth ? `${satM} ${satOrd} & ${sunOrd}` : `${satM} ${satOrd} & ${sunM} ${sunOrd}`;
  const shortRange = isSameMonth ? `${satM} ${satOrd} & ${sunOrd}` : `${satShort} ${satOrd} & ${sunShort} ${sunOrd}`;
  const rawDateRange = isSameMonth ? `${satM} ${satOrd} & ${sunOrd}, ${satY}` : `${satM} ${satOrd} & ${sunM} ${sunOrd}, ${satY}`;
  const dateRange = `${rawDateRange} (Tentative)`;
  const fullDisplay = `${rawDateRange} (Saturday & Sunday — Tentative)`;

  const matched =
    CLAUDE_ONLINE_BATCH_SCHEDULE.find((b) => b.satIso === satIso) ||
    CLAUDE_ONLINE_BATCH_SCHEDULE[CLAUDE_ONLINE_BATCH_SCHEDULE.length - 1];

  return {
    targetTimestamp: nextSatIst.getTime() - IST_OFFSET_MS,
    satIso,
    satDateText: `Day 1: Saturday, ${satM} ${satOrd} (Tentative)`,
    sunDateText: `Day 2: Sunday, ${sunM} ${sunOrd} (Tentative)`,
    rangeText: formattedRange,
    shortRangeText: `${shortRange} (Tentative)`,
    dateRange,
    year: satY,
    fullDisplay,
    badgeDisplay: fullDisplay,
    batchName: matched.batch,
    whatsappCommunityLink: matched.link,
  };
}
