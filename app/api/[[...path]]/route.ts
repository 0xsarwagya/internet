import { problemResponse } from "@/lib/problem";
import { SITE } from "@/lib/site";

const reportMissing = () =>
  problemResponse({
    title: "Not Found",
    status: 404,
    detail: "No API endpoint has this address.",
    code: "not_found",
    resolution: `Use ${SITE.url}/api/v1/content, or read ${SITE.url}/openapi.json for every endpoint.`,
  });

export {
  reportMissing as GET,
  reportMissing as POST,
  reportMissing as PUT,
  reportMissing as PATCH,
  reportMissing as DELETE,
  reportMissing as OPTIONS,
};
