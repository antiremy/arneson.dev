import { links } from "../data/homelab";

const linkPattern = new RegExp(`(${Object.keys(links).join("|")})`);

// Turns any name listed in data/homelab.ts's `links` into a link.
export default function LinkedText({ text }: { text: string }) {
  return text.split(linkPattern).map((part, i) => {
    const href = links[part];
    if (!href) return part;
    return (
      <a
        key={i}
        href={href}
        data-umami-event={`Homelab link ${part}`}
        className="link"
      >
        {part}
      </a>
    );
  });
}
