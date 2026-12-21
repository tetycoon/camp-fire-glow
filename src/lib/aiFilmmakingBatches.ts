// ============================================================================
// AI FILMMAKING — AUTOMATIC WEEKLY BATCH SCHEDULE & 100-WEEK WHATSAPP LINKS
// Cutoff: Every Sunday at 9:00 AM IST automatically rolls over to next Sunday
// Anchor: Sunday, 20th Dec 2026 = AI-Film Making Batch-102
// ============================================================================

export const DEFAULT_FILMMAKING_WHATSAPP_LINK = 'https://chat.whatsapp.com/Cea4hy25YmYKy8jEU2aovh';

// Paste your upcoming 100 weekly WhatsApp Community links below by Batch number.
// Any batch left as '' automatically falls back to DEFAULT_FILMMAKING_WHATSAPP_LINK.
export const AI_FILMMAKING_BATCH_LINKS: Record<number, string> = {
  102: 'https://chat.whatsapp.com/Cea4hy25YmYKy8jEU2aovh', // 20th Dec 2026 (AI-Film Making Batch-102)
  103: 'https://chat.whatsapp.com/IAK1ChP77r94gLpKTv4LOG', // 27th Dec 2026 (AI-Film Making Batch-103)
  104: 'https://chat.whatsapp.com/LQ5FsQwWGWrCgvQMsgz6ee', // 3rd Jan 2027 (AI-Film Making Batch-104)
  105: 'https://chat.whatsapp.com/Gf5N790qqWh7Pb0a1NcDAv', // 10th Jan 2027 (AI-Film Making Batch-105)
  106: 'https://chat.whatsapp.com/Hkb7oc93KNDL1Z2FOrfCis', // 17th Jan 2027 (AI-Film Making Batch-106)
  107: 'https://chat.whatsapp.com/DZHqmLi1Ms3GPp08WMrdd1', // 24th Jan 2027 (AI-Film Making Batch-107)
  108: 'https://chat.whatsapp.com/J3cLoTEYAvM2SADvYW8UmR', // 31st Jan 2027 (AI-Film Making Batch-108)
  109: 'https://chat.whatsapp.com/CyWWKB4Ab472QcZirWqI2U', // 7th Feb 2027 (AI-Film Making Batch-109)
  110: 'https://chat.whatsapp.com/JvROoRHWbFVKpH5kusWGnb', // 14th Feb 2027 (AI-Film Making Batch-110)
  111: 'https://chat.whatsapp.com/GSYqsDJ4rs8FaypyTBYydR', // 21st Feb 2027 (AI-Film Making Batch-111)
  112: 'https://chat.whatsapp.com/ImBy1oU7vrJ9XtTN5Of35K', // 28th Feb 2027 (AI-Film Making Batch-112)
  113: '', // 7th Mar 2027
  114: '', // 14th Mar 2027
  115: '', // 21st Mar 2027
  116: '', // 28th Mar 2027
  117: '', // 4th Apr 2027
  118: '', // 11th Apr 2027
  119: '', // 18th Apr 2027
  120: '', // 25th Apr 2027
  121: '', // 2nd May 2027
  122: '', // 9th May 2027
  123: '', // 16th May 2027
  124: '', // 23rd May 2027
  125: '', // 30th May 2027
  126: '', // 6th Jun 2027
  127: '', // 13th Jun 2027
  128: '', // 20th Jun 2027
  129: '', // 27th Jun 2027
  130: '', // 4th Jul 2027
  131: '', // 11th Jul 2027
  132: '', // 18th Jul 2027
  133: '', // 25th Jul 2027
  134: '', // 1st Aug 2027
  135: '', // 8th Aug 2027
  136: '', // 15th Aug 2027
  137: '', // 22nd Aug 2027
  138: '', // 29th Aug 2027
  139: '', // 5th Sep 2027
  140: '', // 12th Sep 2027
  141: '', // 19th Sep 2027
  142: '', // 26th Sep 2027
  143: '', // 3rd Oct 2027
  144: '', // 10th Oct 2027
  145: '', // 17th Oct 2027
  146: '', // 24th Oct 2027
  147: '', // 31st Oct 2027
  148: '', // 7th Nov 2027
  149: '', // 14th Nov 2027
  150: '', // 21st Nov 2027
  151: '', // 28th Nov 2027
  152: '', // 5th Dec 2027
  153: '', // 12th Dec 2027
  154: '', // 19th Dec 2027
  155: '', // 26th Dec 2027
  156: '', // 2nd Jan 2028
  157: '', // 9th Jan 2028
  158: '', // 16th Jan 2028
  159: '', // 23rd Jan 2028
  160: '', // 30th Jan 2028
  161: '', // 6th Feb 2028
  162: '', // 13th Feb 2028
  163: '', // 20th Feb 2028
  164: '', // 27th Feb 2028
  165: '', // 5th Mar 2028
  166: '', // 12th Mar 2028
  167: '', // 19th Mar 2028
  168: '', // 26th Mar 2028
  169: '', // 2nd Apr 2028
  170: '', // 9th Apr 2028
  171: '', // 16th Apr 2028
  172: '', // 23rd Apr 2028
  173: '', // 30th Apr 2028
  174: '', // 7th May 2028
  175: '', // 14th May 2028
  176: '', // 21st May 2028
  177: '', // 28th May 2028
  178: '', // 4th Jun 2028
  179: '', // 11th Jun 2028
  180: '', // 18th Jun 2028
  181: '', // 25th Jun 2028
  182: '', // 2nd Jul 2028
  183: '', // 9th Jul 2028
  184: '', // 16th Jul 2028
  185: '', // 23rd Jul 2028
  186: '', // 30th Jul 2028
  187: '', // 6th Aug 2028
  188: '', // 13th Aug 2028
  189: '', // 20th Aug 2028
  190: '', // 27th Aug 2028
  191: '', // 3rd Sep 2028
  192: '', // 10th Sep 2028
  193: '', // 17th Sep 2028
  194: '', // 24th Sep 2028
  195: '', // 1st Oct 2028
  196: '', // 8th Oct 2028
  197: '', // 15th Oct 2028
  198: '', // 22nd Oct 2028
  199: '', // 29th Oct 2028
  200: '', // 5th Nov 2028
  201: '', // 12th Nov 2028
};

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const ANCHOR_SUNDAY_UTC_MS = Date.UTC(2026, 11, 20); // Dec 20, 2026 = Batch 102
const ANCHOR_BATCH_NUMBER = 102;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
// Skipped Sundays (no session conducted -> rolls forward to next Sunday, keeping same batch/WA link)
const SKIPPED_SUNDAYS_UTC_MS = new Set<number>([Date.UTC(2026, 11, 27)]); // Dec 27, 2026 skipped -> Jan 3, 2027

function getOrdinalSuffix(day: number): string {
  if (day >= 11 && day <= 13) return 'th';
  switch (day % 10) {
    case 1: return 'st';
    case 2: return 'nd';
    case 3: return 'rd';
    default: return 'th';
  }
}

export interface FilmmakingSessionInfo {
  targetDate: Date;
  formattedDate: string;
  shortDate: string;
  compactDate: string;
  timeRange: string;
  batchNumber: number;
  batchLabel: string;
  batchName: string;
  whatsappCommunityLink: string;
}

export function getAiFilmmakingSessionInfo(nowMs: number = Date.now()): FilmmakingSessionInfo {
  const istNow = new Date(nowMs + IST_OFFSET_MS);
  const dayOfWeek = istNow.getUTCDay(); // 0 = Sunday
  const istHour = istNow.getUTCHours();

  // Cutoff: Sunday 9:00 AM IST -> rolls over to next Sunday
  const daysToAdd = dayOfWeek === 0 ? (istHour >= 9 ? 7 : 0) : 7 - dayOfWeek;

  let targetMidnightUtcMs = Date.UTC(
    istNow.getUTCFullYear(),
    istNow.getUTCMonth(),
    istNow.getUTCDate() + daysToAdd
  );
  while (SKIPPED_SUNDAYS_UTC_MS.has(targetMidnightUtcMs)) {
    targetMidnightUtcMs += WEEK_MS;
  }
  const targetUtc = new Date(targetMidnightUtcMs);

  const d = targetUtc.getUTCDate();
  const m = MONTHS_SHORT[targetUtc.getUTCMonth()];
  const y = targetUtc.getUTCFullYear();
  const ordinal = `${d}${getOrdinalSuffix(d)}`;

  let skippedCount = 0;
  SKIPPED_SUNDAYS_UTC_MS.forEach((s) => {
    if (targetMidnightUtcMs > s) skippedCount++;
  });
  const weeksDiff = Math.round((targetMidnightUtcMs - ANCHOR_SUNDAY_UTC_MS) / WEEK_MS) - skippedCount;
  const batchNumber = ANCHOR_BATCH_NUMBER + weeksDiff;

  const configuredLink = (AI_FILMMAKING_BATCH_LINKS[batchNumber] || '').trim();
  const whatsappCommunityLink = configuredLink || DEFAULT_FILMMAKING_WHATSAPP_LINK;

  return {
    targetDate: new Date(targetMidnightUtcMs + (10 * 60 * 60 * 1000) - IST_OFFSET_MS),
    formattedDate: `Sunday, ${ordinal} ${m} ${y}`,
    shortDate: `${ordinal} ${m} ${y}`,
    compactDate: `${ordinal} ${m}`,
    timeRange: '10:00 AM – 1:00 PM IST',
    batchNumber,
    batchLabel: `AI-Film Making Batch-${batchNumber}`,
    batchName: `${ordinal} ${m} ${y} • Morning 10:00 AM – 1:00 PM IST`,
    whatsappCommunityLink,
  };
}
