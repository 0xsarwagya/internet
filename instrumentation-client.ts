const projectToken = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const apiHost = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";

async function startAnalytics(token: string) {
  const { default: posthog } = await import("posthog-js");
  posthog.init(token, { api_host: apiHost, defaults: "2026-05-30", respect_dnt: true });
}

/** Analytics waits until the page is idle, and never loads for visitors who opted out. */
if (projectToken && navigator.doNotTrack !== "1") {
  const start = () => void startAnalytics(projectToken);
  if ("requestIdleCallback" in window) window.requestIdleCallback(start);
  else setTimeout(start, 2_000);
}
