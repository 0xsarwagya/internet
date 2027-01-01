import { isTrackingAllowed } from "@/lib/do-not-track";

const projectToken = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const apiHost = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";

const UMAMI_WEBSITE_ID = "653e877f-06b3-4d8d-8846-a2f56640629a";
const UMAMI_SCRIPTS = [
  "https://umami-production-2452a0be.up.railway.app/script.js",
  "https://umami-production-2452a0be.up.railway.app/recorder.js",
];

async function startPostHog(token: string) {
  const { default: posthog } = await import("posthog-js");
  posthog.init(token, { api_host: apiHost, defaults: "2026-05-30", respect_dnt: true });
}

/** PostHog waits until the page is idle. */
function schedulePostHog(token: string) {
  const start = () => void startPostHog(token);
  if ("requestIdleCallback" in window) window.requestIdleCallback(start);
  else setTimeout(start, 2_000);
}

function loadUmamiScript(source: string) {
  const script = document.createElement("script");
  script.src = source;
  script.dataset.websiteId = UMAMI_WEBSITE_ID;
  document.head.append(script);
}

/** Umami's recorder ignores Do Not Track, so neither tool loads for visitors who opted out. */
if (isTrackingAllowed(navigator.doNotTrack)) {
  UMAMI_SCRIPTS.forEach(loadUmamiScript);
  if (projectToken) schedulePostHog(projectToken);
}
