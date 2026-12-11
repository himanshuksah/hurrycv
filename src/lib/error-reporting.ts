export function reportRuntimeError(error: unknown, context: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;

  const details = {
    source: "react_error_boundary",
    route: window.location.pathname,
    ...context,
  };

  console.error("Application error", details, error);
}