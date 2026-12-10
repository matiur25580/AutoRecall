export function hasMongoCredentials(value: string): boolean {
  try {
    const uri = new URL(value);
    return (
      (uri.protocol === "mongodb:" || uri.protocol === "mongodb+srv:") &&
      uri.username.length > 0 &&
      uri.password.length > 0 &&
      uri.pathname.length > 1
    );
  } catch {
    return false;
  }
}
