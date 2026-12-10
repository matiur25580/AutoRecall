export const isSessionVersionCurrent = (tokenVersion: unknown, currentVersion: unknown): boolean => {
  const current = currentVersion === undefined ? 0 : currentVersion;
  if (!Number.isSafeInteger(current) || (current as number) < 0) return false;
  if (tokenVersion === undefined) return current === 0;
  return Number.isSafeInteger(tokenVersion) && (tokenVersion as number) >= 0 && tokenVersion === current;
};

export const nextSessionVersion = (currentVersion: unknown): number => {
  if (!Number.isSafeInteger(currentVersion) || (currentVersion as number) < 0) {
    throw new Error("Persisted session version is invalid");
  }
  const current = currentVersion as number;
  if (current >= Number.MAX_SAFE_INTEGER) throw new Error("Session version is exhausted");
  return current + 1;
};
