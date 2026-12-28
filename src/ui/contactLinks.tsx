const contactLinks = [
  {
    label: "remington@arneson.dev",
    href: "mailto:remington@arneson.dev",
    event: "Email link",
  },
  {
    label: "GitHub",
    href: "https://github.com/antiremy",
    event: "GitHub button",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/remington-arneson",
    event: "LinkedIn button",
  },
];

export default function ContactLinks() {
  return contactLinks.map(({ label, href, event }) => (
    <a key={href} href={href} data-umami-event={event} className="link py-2.5">
      {label}
    </a>
  ));
}
