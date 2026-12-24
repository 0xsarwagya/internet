/** An error in the RFC 9457 format, as public/openapi.json describes it. */
export type Problem = {
  title: string;
  status: number;
  detail: string;
  code: "missing_parameter" | "not_found" | "method_not_allowed";
  resolution: string;
};

export const problemResponse = (problem: Problem, headers: Record<string, string> = {}) =>
  Response.json(problem, {
    status: problem.status,
    headers: { ...headers, "Content-Type": "application/problem+json", "X-Robots-Tag": "noindex" },
  });
