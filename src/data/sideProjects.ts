export interface SideProject {
  name: string;
  intro: string;
  details: string;
  writtenIn: string;
  repo: string;
}

export const cacheParty: SideProject = {
  name: "CacheParty",
  intro:
    "When everyone in the house wants the same game, it should only come in from the internet once. CacheParty keeps a copy and hands it out at the speed of the local network.",
  details:
    "It is one program that takes the place of lancache. In benchmarks with 50 computers asking at once, new downloads started in 50 to 135 milliseconds. Lancache took about 500.",
  writtenIn: "Go",
  repo: "https://github.com/antiremy/CacheParty",
};

export const pax: SideProject = {
  name: "PAX planner for AI",
  intro:
    "This lets an AI assistant design a wardrobe in IKEA's own PAX planner. It sets the room size, places frames, doors and shelves, and comes back with a picture and a priced shopping list.",
  details:
    "The planner checks every piece as it goes in, so the assistant can't invent a wardrobe that doesn't fit together. It is unofficial and not tied to IKEA.",
  writtenIn: "TypeScript",
  repo: "https://github.com/antiremy/ikea-pax-mcp",
};

export const t2Kernel: SideProject = {
  name: "Proxmox on T2 Macs",
  intro:
    "Macs with Apple's T2 chip need extra drivers before Proxmox can use their fans, sound and internal USB. This builds the Proxmox kernel with the patches from the t2linux project.",
  details:
    "I made it for a 2018 Mac mini. It looks for a new kernel every day and builds it, and the Mac picks it up as a normal update.",
  writtenIn: "Shell",
  repo: "https://github.com/antiremy/t2linux-proxmox",
};
