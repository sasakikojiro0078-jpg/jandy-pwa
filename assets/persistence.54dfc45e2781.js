/** Request persistent storage only from a chosen control (or the existing install event).
 * Browser persistence does not substitute for a downloaded backup, particularly on Safari.
 */
export async function requestPersistence(storage) {
  try {
    if (await storage?.persisted?.()) return "granted";
    if (typeof storage?.persist !== "function") return "unavailable";
    return await storage.persist() ? "granted" : "not-granted";
  } catch {
    return "unavailable";
  }
}
