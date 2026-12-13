import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || "0fgwsh5n",
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  studioHost: "jsbyma",
});
