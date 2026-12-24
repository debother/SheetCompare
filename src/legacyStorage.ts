/** Written by versions before this change. Nothing in the app reads them any more. */
const LEGACY_KEYS = ['sheetcompare-language', 'sheetcompare-theme'] as const;

/**
 * Removes the two entries older versions left in the visitor's browser.
 * Only these keys: other entries on this origin are not ours to delete.
 */
export function removeLegacyPreferences(): void {
  for (const key of LEGACY_KEYS) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Storage can be blocked by browser settings. Then there is nothing to clean up.
    }
  }
}
