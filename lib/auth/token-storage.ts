const ACCESS_TOKEN_KEY = "accessToken";

function canUseLocalStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function getAccessToken() {
  return canUseLocalStorage() ? window.localStorage.getItem(ACCESS_TOKEN_KEY) : null;
}

export function setAccessToken(accessToken: string) {
  if (canUseLocalStorage()) {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  }
}

export function clearAccessToken() {
  if (canUseLocalStorage()) {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  }
}
