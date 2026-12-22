const focalPoints: Partial<Record<string, { card: string; detail: string; fullbleed?: string }>> = {
  gartenrotschwanz: { card: "52% 12%", detail: "34% 16%" },
  grunspecht: { card: "47% 10%", detail: "30% 13%" },
  zauneidechse: { card: "83% 56%", detail: "88% 55%", fullbleed: "100% 55%" },
  "bartige-sandbiene": { card: "38% 46%", detail: "38% 46%" }
};

export function speciesPortraitFocus(slug: string, view: "card" | "detail" | "fullbleed") {
  if (view === "fullbleed") return focalPoints[slug]?.fullbleed;
  return focalPoints[slug]?.[view] ?? "50% 42%";
}
