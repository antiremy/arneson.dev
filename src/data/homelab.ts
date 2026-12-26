// Everything the site says about the homelab lives here. The drawings and the
// VRAM total are derived from it, so swapping a card or a model is an edit to
// this file only.
//
// \u00a0 keeps a number and its unit on one line; \u2060 does the same after a
// hyphen.

export interface Spec {
  label: string;
  // Names that appear in `links` below are linked automatically.
  text: string;
}

export interface Machine {
  name: string;
  // Under the drawing on the home page.
  caption: string;
  // Above the spec list on the homelab page.
  intro: string;
  specs: Spec[];
}

// Drawn left to right in the rig.
export const gpus = [
  { name: "RTX 3090", vram: 24, size: "large" },
  { name: "RTX 3090", vram: 24, size: "large" },
  { name: "RTX 3080 20 GB", vram: 20, size: "medium" },
  { name: "RTX 3080 20 GB", vram: 20, size: "medium" },
  { name: "RTX 3060", vram: 12, size: "small" },
  { name: "RTX 3060", vram: 12, size: "small" },
] as const;

export const diskCount = 9;

const totalVram = gpus.reduce((sum, { vram }) => sum + vram, 0);

export const network: Machine = {
  name: "Network and VMs",
  caption:
    "UniFi gateway, 24-port switch, two access points. The small box is an Intel N100 running Proxmox, with about 20 VMs and containers on it.",
  intro:
    "The N100 box is the smallest machine here and carries most of the VMs.",
  specs: [
    { label: "Gateway", text: "UniFi Cloud Gateway Fiber" },
    { label: "Switch", text: "USW Pro Max 24" },
    { label: "Wi-Fi", text: "Two U6 In-Wall access points" },
    { label: "Small box", text: "Intel N100, 32\u00a0GB of RAM" },
    { label: "Runs", text: "Proxmox, about 20 VMs and containers" },
  ],
};

export const localAi: Machine = {
  name: "Local AI",
  caption: `AMD EPYC, 512\u00a0GB of RAM and six graphics cards with ${totalVram}\u00a0GB of VRAM. Four run Qwen3.8-Flash-Next. The other two run a smaller model as reviewer and researcher.`,
  intro:
    "Six graphics cards, two models. The four bigger cards share the main one, and the 3060s run a smaller one that reviews and researches.",
  specs: [
    { label: "CPU", text: "AMD EPYC" },
    { label: "Memory", text: "512\u00a0GB of 8-channel DDR4" },
    {
      label: "GPUs",
      text: `Two RTX 3090s, two RTX 3080s modded to 20\u00a0GB, two RTX 3060s. ${totalVram}\u00a0GB of VRAM in total`,
    },
    {
      label: "Main model",
      text: "Qwen3.8-Flash-Next at Q6 on Strata, across the 3090s and 3080s",
    },
    {
      label: "Reviewer",
      text: "Qwen4-35B-A3B on the 3060s, which also does research",
    },
    { label: "Interface", text: "Open WebUI" },
  ],
};

export const storage: Machine = {
  name: "Storage",
  caption: "Unraid on an i5-\u206013500. Nine disks, over 100\u00a0TB.",
  intro: "Files, media and backups all end up on these nine disks.",
  specs: [
    { label: "CPU", text: "Intel i5-13500" },
    { label: "Array", text: "Nine disks, over 100\u00a0TB" },
    { label: "Cache", text: "NVMe and SSD" },
    { label: "Backups", text: "Time Machine and Duplicacy" },
    { label: "Runs", text: "Unraid" },
  ],
};

export const services = [
  {
    group: "Apps",
    names: ["Nextcloud", "Immich", "Paperless-ngx", "FreshRSS"],
  },
  { group: "Smart home", names: ["Home Assistant", "Homebridge", "Scrypted"] },
  { group: "Monitoring", names: ["Prometheus", "Grafana", "Loki", "InfluxDB"] },
  {
    group: "Hosting",
    names: ["Ghost", "Umami", "Zoraxy", "Cloudflare tunnel", "GitHub runners"],
  },
];

export const links: Record<string, string> = {
  Proxmox: "https://www.proxmox.com/en/products/proxmox-virtual-environment",
  Strata: "https://github.com/Niko1221/Strata",
  "Qwen4-35B-A3B": "https://huggingface.co/Qwen/Qwen4-35B-A3B",
  "Open WebUI": "https://openwebui.com",
  Unraid: "https://unraid.net",
  "Time Machine": "https://support.apple.com/en-us/104984",
  Duplicacy: "https://duplicacy.com",
  Nextcloud: "https://nextcloud.com",
  Immich: "https://immich.app",
  "Paperless-ngx": "https://docs.paperless-ngx.com",
  FreshRSS: "https://freshrss.org",
  "Home Assistant": "https://www.home-assistant.io",
  Homebridge: "https://homebridge.io",
  Scrypted: "https://www.scrypted.app",
  Prometheus: "https://prometheus.io",
  Grafana: "https://grafana.com",
  Loki: "https://grafana.com/oss/loki/",
  InfluxDB: "https://www.influxdata.com",
  Ghost: "https://ghost.org",
  Umami: "https://umami.is",
  Zoraxy: "https://zoraxy.arozos.com",
  "Cloudflare tunnel":
    "https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/",
  "GitHub runners":
    "https://docs.github.com/en/actions/hosting-your-own-runners",
};
