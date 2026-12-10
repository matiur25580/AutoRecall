function parseBooleanOption(value: string | undefined): boolean | null {
  if (value === undefined) return null;
  if (value.toLowerCase() === "true" || value === "1") return true;
  if (value.toLowerCase() === "false" || value === "0") return false;
  return null;
}

function readOption(uri: URL, name: string): string | undefined | null {
  const values = [...uri.searchParams.entries()]
    .filter(([key]) => key.toLowerCase() === name.toLowerCase())
    .map(([, value]) => value);
  if (values.length === 0) return undefined;
  const normalized = [...new Set(values.map((value) => value.toLowerCase()))];
  return normalized.length === 1 ? values[0] : null;
}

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

/**
 * MongoDB SRV URIs enable TLS by default. Standard MongoDB URIs must opt in.
 * Certificate and hostname verification remain enabled: explicitly insecure
 * TLS options are rejected even when TLS itself is enabled.
 */
export function hasSecureMongoTransport(value: string): boolean {
  try {
    const uri = new URL(value);
    if (uri.protocol !== "mongodb:" && uri.protocol !== "mongodb+srv:") return false;

    const tlsValue = readOption(uri, "tls");
    const sslValue = readOption(uri, "ssl");
    if (tlsValue === null || sslValue === null) return false;

    const tls = tlsValue === undefined ? null : parseBooleanOption(tlsValue);
    const ssl = sslValue === undefined ? null : parseBooleanOption(sslValue);
    if ((tlsValue !== undefined && tls === null) || (sslValue !== undefined && ssl === null)) {
      return false;
    }
    if (tls !== null && ssl !== null && tls !== ssl) return false;

    const enabled = tls ?? ssl ?? (uri.protocol === "mongodb+srv:");
    if (!enabled) return false;

    for (const option of [
      "tlsInsecure",
      "tlsAllowInvalidCertificates",
      "tlsAllowInvalidHostnames",
    ]) {
      const raw = readOption(uri, option);
      if (raw === null) return false;
      if (raw !== undefined && parseBooleanOption(raw) !== false) return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function isMongoTransportAllowed(value: string, nodeEnv: string): boolean {
  return nodeEnv !== "production" || hasSecureMongoTransport(value);
}
