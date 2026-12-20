import { decodeUrlHuman } from '#utils/getHumanReadableUrl';

import type { History } from 'webextension-polyfill';

type HistorySearchEntry = {
  item: History.HistoryItem;
  text: string;
};

export function createHistorySearchIndex(items: History.HistoryItem[]): HistorySearchEntry[] {
  return items
    .filter((item) => item.url && !item.url.startsWith('file:///'))
    .map((item) => ({
      item,
      text: `${item.title || ''}\n${item.url}\n${decodeUrlHuman(item.url!)}`
        .normalize('NFC')
        .toLowerCase(),
    }));
}

export function searchHistory(index: HistorySearchEntry[], query: string): History.HistoryItem[] {
  const terms = query.normalize('NFC').toLowerCase().split(/\s+/).filter(Boolean);
  const results: History.HistoryItem[] = [];

  // The browser supplies entries in reverse chronological order. Limit only after matching.
  for (const { item, text } of index) {
    if (terms.every((term) => text.includes(term))) results.push(item);
    if (results.length === 20) break;
  }

  return results;
}
