/**
 * Çerez kutusu tek ortak yerden çizilir; ziyaret kaydı gerçek adresi (kişisel veri olmadan) taşır
 * ve onay olmadan hiçbir istek gitmez.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { CookieConsentGate } from "../components/common/CookieConsentGate";
import { PAGE_VIEW_SETTLE_MS, useAnalyticsTracking } from "../hooks/useAnalyticsTracking";
import { useCookieConsent } from "../hooks/useCookieConsent";
import { toTrackedPath } from "../lib/trackedPath";

describe("toTrackedPath", () => {
  it.each([
    "/",
    "/pricing",
    "/blog",
    "/en/blog",
    "/blog/pdf-sikistirma-rehberi-2026",
    "/tools/udf-to-pdf",
    "/en/tools/udf-to-pdf",
    "/tools/belge-tara",
    "/legal/on-bilgilendirme",
    "/admin/dashboard",
    "/nbadmin",
  ])("%s olduğu gibi kalır", (path) => expect(toTrackedPath(path)).toBe(path));

  it("sorgu, # ve sondaki / atılır", () => {
    expect(toTrackedPath("/login-success?token=abc.def")).toBe("/login-success");
    expect(toTrackedPath("/pricing/#plan")).toBe("/pricing");
  });

  it("kimlik ve anahtar parçaları gizlenir", () => {
    expect(toTrackedPath("/imzala/AbC123_def456-GHI789")).toBe("/imzala/:id");
    expect(toTrackedPath("/invite/kisa")).toBe("/invite/:id");
    expect(toTrackedPath("/workspace/8f14e45f-ceea-467a-9af0-1b2c3d4e5f60")).toBe("/workspace/:id");
    expect(toTrackedPath("/hesap/12345")).toBe("/hesap/:id");
    expect(toTrackedPath("/x/ali@ornek.com")).toBe("/x/:id");
  });
});

describe("çerez onayı ve ziyaret kaydı", () => {
  const fetchMock = vi.fn(() => Promise.resolve(new Response(null, { status: 202 })));

  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, "", "/tools/udf-to-pdf?token=gizli");
    document.documentElement.lang = "tr";
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockClear();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  /** App'teki gibi: ayrı bir useCookieConsent kopyası ölçümü açıp kapatır. */
  const useAppLikeTracking = () => {
    const { prefs } = useCookieConsent();
    useAnalyticsTracking({ enabled: prefs.analytics, view: "workspace", language: "tr" });
  };
  const settle = () => act(async () => void vi.advanceTimersByTime(PAGE_VIEW_SETTLE_MS));
  const sentPaths = () =>
    (fetchMock.mock.calls as unknown as Array<[string, RequestInit]>).map((c) => JSON.parse(String(c[1].body)).path);

  it("onaysız hiçbir şey gitmez; kutudan kabul edilince gerçek yol gider", async () => {
    renderHook(useAppLikeTracking);
    render(<CookieConsentGate />);
    await settle();
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /Tümünü Kabul Et/i }));
    await settle();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(sentPaths()).toEqual(["/tools/udf-to-pdf"]);

    await act(async () => window.history.pushState({}, "", "/blog"));
    await settle();
    expect(sentPaths()).toEqual(["/tools/udf-to-pdf", "/blog"]);
  });

  it("yalnız zorunlu seçilirse hiçbir şey gitmez", async () => {
    renderHook(useAppLikeTracking);
    render(<CookieConsentGate />);
    fireEvent.click(screen.getByRole("button", { name: /Yalnızca Zorunlu/i }));
    await act(async () => window.history.pushState({}, "", "/blog"));
    await settle();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(document.documentElement.classList.contains("nb-cookie-open")).toBe(false);
  });
});
