import { isIP } from "node:net";
import type { NextFunction, Request, Response } from "express";

/**
 * Ziyaretçinin IP'si. Render servisleri Cloudflare arkasında yayınlar; Cloudflare `CF-Connecting-IP` başlığını
 * istemcinin yazdığı değerin ÜSTÜNE kendi gördüğü adresle yazar. X-Forwarded-For'un en solu ise istemci
 * tarafından uydurulabilir. İstek gerçekten Cloudflare'den geçmişse (`Cdn-Loop: cloudflare`) req.ip bu
 * adres olur; aksi halde Express'in mevcut davranışı DEĞİŞMEZ. Kapatmak için: TRUST_CF_HEADER=0.
 * (PDF sunucusundaki web/backend/app/core/client_ip.py ile aynı kural.)
 */
export function cloudflareClientIp(headers: Record<string, string | string[] | undefined>): string | null {
  if (["0", "false", "no"].includes((process.env.TRUST_CF_HEADER ?? "").trim().toLowerCase())) return null;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
  if (!one(headers["cdn-loop"]).toLowerCase().includes("cloudflare")) return null;
  const ip = one(headers["cf-connecting-ip"]);
  return isIP(ip) ? ip : null;
}

export function cloudflareIpMiddleware(request: Request, _response: Response, next: NextFunction) {
  const ip = request.app.get("trust proxy") ? cloudflareClientIp(request.headers) : null;
  if (ip) Object.defineProperty(request, "ip", { value: ip, configurable: true, enumerable: true });
  next();
}
