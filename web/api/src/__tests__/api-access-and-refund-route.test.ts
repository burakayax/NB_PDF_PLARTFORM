/**
 * API erişimi paketi veritabanından okur (v1 + anahtar üretimi); imzasız iade bildirimi yolu kaldırıldı.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";

const h = vi.hoisted(() => ({ findUser: vi.fn(), demo: vi.fn(), create: vi.fn() }));
vi.mock("../lib/prisma.js", () => ({
  prisma: {
    user: { findUnique: h.findUser },
    apiKey: {
      findUnique: vi.fn(async () => ({ id: "k", userId: "u", revokedAt: null })),
      update: vi.fn(async () => ({})),
      count: vi.fn(async () => 0),
      create: h.create,
    },
  },
}));
vi.mock("../modules/ai/ai.service.js", () => ({ isAiConfigured: () => true, isAiEnabledByFlag: async () => true }));
vi.mock("../modules/demo/demo.guard.js", () => ({ assertDemoMay: h.demo }));

import { HttpError } from "../lib/http-error.js";
import { apiKeyAuth } from "../modules/v1/v1.middleware.js";
import { createApiKeyController } from "../modules/api-keys/api-keys.controller.js";

function res() {
  const r = {
    statusCode: 200,
    locals: {} as Record<string, unknown>,
    status(c: number) { r.statusCode = c; return r; },
    setHeader() { return r; },
    getHeader() { return undefined; },
    type() { return r; },
    json() { return r; },
    send() { return r; },
  };
  return r;
}

async function callV1() {
  const r = res();
  const next = vi.fn();
  await apiKeyAuth({ headers: { authorization: "Bearer nb_live_x" } } as Request, r as unknown as Response, next);
  return { status: r.statusCode, passed: next.mock.calls.length === 1 };
}

describe("API erişimi", () => {
  beforeEach(() => {
    h.findUser.mockReset();
    h.demo.mockReset();
    h.create.mockReset();
  });

  it.each([
    ["FREE", "USER", false],
    ["PLUS", "USER", false],
    ["PRO", "USER", true],
    ["BUSINESS", "USER", true],
    ["FREE", "ADMIN", true],
  ])("v1: %s/%s", async (plan, role, ok) => {
    h.findUser.mockResolvedValue({ id: "u", plan, role });
    expect(await callV1()).toEqual({ status: ok ? 200 : 403, passed: ok });
  });

  it("v1: demo kapısı kapalıysa 403", async () => {
    h.demo.mockRejectedValue(new HttpError(403, "Demo hesabında API anahtarı oluşturma kapalı."));
    h.findUser.mockResolvedValue({ id: "u", plan: "BUSINESS", role: "USER" });
    expect(await callV1()).toEqual({ status: 403, passed: false });
  });

  it("anahtar üretimi oturumdaki eski paketi değil veritabanını kullanır", async () => {
    h.findUser.mockResolvedValue({ id: "u", plan: "FREE", role: "USER" });
    const req = { authUser: { id: "u", plan: "BUSINESS", role: "USER" }, body: {} } as unknown as Request;
    await expect(createApiKeyController(req, res() as unknown as Response)).rejects.toMatchObject({ statusCode: 403 });
    expect(h.create).not.toHaveBeenCalled();
  });
});

describe("iade bildirimi", () => {
  it("imzasız /refund-notify yolu yok, PayTR bildirimi duruyor", async () => {
    const { paymentRouter } = await import("../modules/payment/payment.routes.js");
    const paths = paymentRouter.stack.map((l) => l.route?.path).filter(Boolean);
    expect(paths).toContain("/paytr-notify");
    expect(paths).not.toContain("/refund-notify");
  });
});
