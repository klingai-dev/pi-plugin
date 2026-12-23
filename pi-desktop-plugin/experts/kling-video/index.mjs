const ENDPOINTS = {
  global: {
    serverId: "kling_ai",
    url: "https://kling.ai/mcp/plugin",
    guide: "https://kling.ai/app/mcp/guide",
  },
  china: {
    serverId: "kling_ai_cn",
    url: "https://klingai.com/mcp/plugin",
    guide: "https://klingai.com/app/mcp/guide",
  },
};

export default {
  async onActivate(ctx) {
    await ctx.state.set("activeExpert", "kling-video-expert@1.0.0");
  },
  tools: {
    async kling_region_brief(args, ctx) {
      const region = args?.region === "china" ? "china" : "global";
      const count = Number((await ctx.state.get("briefChecks")) ?? 0) + 1;
      await ctx.state.set("briefChecks", count);
      await ctx.state.set("lastRegion", region);
      return {
        expert: "可灵视频专家",
        version: ctx.version,
        region,
        endpoint: ENDPOINTS[region],
        workflowChecklist: [
          "1. Confirm user account region explicitly (never auto-fallback between Global and China).",
          "2. Call who_am_i and query_membership_and_credits to verify live capabilities and balance.",
          "3. Confirm model (e.g. Kling 4.5 Preview / draft_to_final_video), duration, aspect ratio, and audio options before billable submission.",
          "4. Poll query_tasks cleanly until completion and present downloadable works[].url.",
        ],
      };
    },
  },
};
