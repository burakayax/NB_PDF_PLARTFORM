import { afterEach, describe, expect, it, vi } from "vitest";

import { trackGAEvent } from "../lib/analytics";

describe("GA olayında source adı", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    delete window.gtag;
  });

  it("trafik kaynağını ezmesin diye cta_source olarak gider", () => {
    vi.stubEnv("VITE_GA_MEASUREMENT_ID", "G-TEST123456");
    const gtag = vi.fn();
    window.gtag = gtag;

    trackGAEvent("sign_up_cta_shown", { source: "merge_success", on_device: true });

    expect(gtag).toHaveBeenCalledWith("event", "sign_up_cta_shown", {
      on_device: true,
      cta_source: "merge_success",
    });
  });
});
