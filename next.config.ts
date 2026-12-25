import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Since 16.3 `next dev` writes an AGENTS.md into the repo root on every run. This
  // repo's agent guidance is CLAUDE.md, which points at the bundled Next.js docs, so
  // both managed blocks are off (this one, and experimental.agentUpgrade below).
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    serverActions: {
      // The public form accepts attachments up to 10 MB (MAX_FILE_SIZE); Next's
      // 1 MB default made every larger upload fail with 413 (BL-11 / 008 T005).
      bodySizeLimit: "11mb",
    },
  },
};

export default nextConfig;
