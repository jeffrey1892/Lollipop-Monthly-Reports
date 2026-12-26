import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This app lives in a subfolder of another project; keep Next.js from treating the parent as the root.
  outputFileTracingRoot: process.cwd(),
  turbopack: { root: process.cwd() },
  // pptxgenjs is bundled (not external): its ESM build fails to load as an external module on newer Node runtimes.
  serverExternalPackages: ["postgres", "nodemailer"],
};

export default nextConfig;
