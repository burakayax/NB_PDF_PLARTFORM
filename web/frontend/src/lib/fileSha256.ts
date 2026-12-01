/** Dosyanın SHA-256 parmak izi (cihazda hesaplanır; sunucudakiyle aynı baytlar). */
export async function fileSha256(file: Blob): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}
