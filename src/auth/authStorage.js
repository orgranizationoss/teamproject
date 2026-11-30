const AUTH_STORAGE_KEY = "campus-stage-demo-auth";

export function readAuth(storage = globalThis.localStorage) {
  if (!storage) return false;

  try {
    return storage.getItem(AUTH_STORAGE_KEY) === "signed-in";
  } catch {
    return false;
  }
}

export function writeAuth(storage = globalThis.localStorage) {
  storage?.setItem(AUTH_STORAGE_KEY, "signed-in");
}

export function clearAuth(storage = globalThis.localStorage) {
  storage?.removeItem(AUTH_STORAGE_KEY);
}
