
const AUTH_PAGES = new Set([
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
]);

const BLOCKED_PARAMS = new Set([
  "access_token",
  "clear_access_token",
  "app_id",
  "app_base_url",
  "functions_version",
  "from_url",
  "returnTo",
]);

export function sanitizeReturnTo(raw) {
  if (typeof raw !== "string" || !raw.trim()) {
    return "/";
  }

  const value = raw.trim();

  // Разрешаваме само вътрешни пътища, не външни URL адреси.
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    value.includes("://")
  ) {
    return "/";
  }

  const queryIndex = value.indexOf("?");
  const pathname =
    queryIndex === -1 ? value : value.slice(0, queryIndex);

  const search =
    queryIndex === -1 ? "" : value.slice(queryIndex + 1);

  const normalizedPath = pathname.replace(/\/+$/, "") || "/";

  if (AUTH_PAGES.has(normalizedPath)) {
    return "/";
  }

  const params = new URLSearchParams(search);

  for (const param of BLOCKED_PARAMS) {
    params.delete(param);
  }

  const query = params.toString();

  return query
    ? `${normalizedPath}?${query}`
    : normalizedPath;
}

export function safeReturnTo(search) {
  if (typeof search === "string") {
    const params = new URLSearchParams(
      search.startsWith("?") ? search.slice(1) : search
    );

    return sanitizeReturnTo(
      params.get("returnTo") || params.get("from_url")
    );
  }

  if (search && typeof search === "object") {
    const value = search.returnTo || search.from_url;
    return sanitizeReturnTo(
      Array.isArray(value) ? value[0] : value
    );
  }

  return "/";
}

export function currentPath(pathname = "/", params = {}) {
  const query = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {
    if (BLOCKED_PARAMS.has(key) || value == null) return;

    if (Array.isArray(value)) {
      value.forEach((item) => query.append(key, String(item)));
    } else {
      query.set(key, String(value));
    }
  });

  const search = query.toString();

  return sanitizeReturnTo(
    search ? `${pathname}?${search}` : pathname
  );
}

// Expo Router използва вътрешни пътища, а не абсолютни browser URL адреси.
export function currentUrl(pathname = "/", params = {}) {
  return currentPath(pathname, params);
}

export function returnToSearch(returnTo) {
  const safePath = sanitizeReturnTo(returnTo);

  return safePath !== "/" ? { returnTo: safePath } : {};
}
