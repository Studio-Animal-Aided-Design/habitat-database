export function ImageCredit({ attribution }: { attribution?: string }) {
  if (!attribution?.trim() || attribution === "Quelle nicht angegeben") return null;
  return <figcaption className="image-credit">
    {attribution.split(/(https?:\/\/(?:[^\s()<>]+|\([^\s()<>]*\))+)/g).map((part, index) =>
      index % 2 === 0 ? part : (
        <a key={index} href={part}>{part.startsWith("https://creativecommons.org/") ? "Lizenzdetails" : "Originalquelle"}</a>
      )
    )}
  </figcaption>;
}
