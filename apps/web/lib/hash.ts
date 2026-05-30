/**
 * Hash utilities — runs entirely in the browser using SubtleCrypto.
 * No file content is ever sent to any server.
 */

export async function generateContentHash(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  return bufferToHex(hashBuffer);
}

export async function generateStringHash(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const buffer = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  return bufferToHex(hashBuffer);
}

export function generateMetadataHash(metadataJson: string): Promise<string> {
  return generateStringHash(metadataJson);
}

function bufferToHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  return (
    "0x" +
    Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
  );
}

export function canonicalizeMetadata(metadata: Record<string, unknown>): string {
  // Sort keys for deterministic serialization
  const sorted = Object.keys(metadata)
    .sort()
    .reduce(
      (acc, key) => {
        acc[key] = metadata[key];
        return acc;
      },
      {} as Record<string, unknown>
    );
  return JSON.stringify(sorted);
}

export function shortHash(hash: string, chars = 8): string {
  if (!hash) return "";
  const clean = hash.startsWith("0x") ? hash.slice(2) : hash;
  return `0x${clean.slice(0, chars)}…${clean.slice(-4)}`;
}
