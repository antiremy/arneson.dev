// Months are "YYYY-MM"; `end` is the last month worked and is omitted for a
// current role.
export interface Role {
  title: string;
  start: string;
  end?: string;
}

export interface Experience {
  company: string;
  // Used where the timeline's columns are too narrow for the full name.
  shortName?: string;
  description: string;
  link: string;
  // Employers sit in the timeline's left column, own companies in the right.
  own: boolean;
  // Newest first.
  roles: Role[];
}

export const experiences: Experience[] = [
  {
    company: "Rocket",
    description: "Services one in six mortgages in America.",
    link: "https://www.rocket.com/",
    own: false,
    roles: [
      { title: "Senior Software Engineer I", start: "2026-08" },
      { title: "Software Engineer II", start: "2024-10", end: "2026-07" },
    ],
  },
  {
    company: "Ultimate Kronos Group",
    shortName: "UKG",
    description: "HR and workforce management.",
    link: "https://www.ukg.com/",
    own: false,
    roles: [
      { title: "Senior Software Engineer", start: "2023-06", end: "2024-09" },
    ],
  },
  {
    company: "Monitr",
    description:
      "Tracked thousands of products at more than 200 retailers, with restock alerts in under a second.",
    link: "/monitr",
    own: true,
    roles: [{ title: "Founder and CEO", start: "2021-10", end: "2023-06" }],
  },
  {
    company: "Wrath",
    description:
      "Invite-only checkout automation for limited sneaker releases. Started as a Chrome extension for Shopify stores and grew to cover every major retailer running drops.",
    link: "/wrath",
    own: true,
    roles: [{ title: "CTO and developer", start: "2018-02", end: "2021-07" }],
  },
  {
    company: "Capital One",
    description: "The fourth-largest credit card issuer in America.",
    link: "https://www.capitalone.com/",
    own: false,
    roles: [
      { title: "Software Engineer", start: "2019-08", end: "2020-11" },
      { title: "Data Analyst", start: "2018-08", end: "2019-07" },
    ],
  },
];
