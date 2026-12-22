export function ImageCredit({ attribution, as: Tag = "figcaption" }: { attribution?: string; as?: "figcaption" | "footer" }) {
  if (!attribution?.trim() || attribution === "Quelle nicht angegeben") return null;
  return <Tag className="image-credit">
    {attribution.split(/(https?:\/\/(?:[^\s()<>]+|\([^\s()<>]*\))+)/g).map((part, index) =>
      index % 2 === 0 ? part : (
        <a key={index} href={part}>{part.startsWith("https://creativecommons.org/") ? "Lizenzdetails" : "Originalquelle"}</a>
      )
    )}
  </Tag>;
}
