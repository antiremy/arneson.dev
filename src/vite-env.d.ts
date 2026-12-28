/// <reference types="vite/client" />

// The month the site was built, as "YYYY-MM"; set in vite.config.ts.
declare const __BUILD_MONTH__: string;

declare module "*?format=webp&as=metadata" {
  const image: import("./ui/images/image").ImageMetadata;
  export default image;
}
