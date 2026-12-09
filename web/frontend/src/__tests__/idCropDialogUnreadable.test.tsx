// @vitest-environment jsdom
import { render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { IdCropDialog } from "../components/tools/IdCropDialog";

afterEach(() => vi.unstubAllGlobals());

describe("kimlik kırpma penceresi: açılamayan fotoğraf", () => {
  it("createImageBitmap reddedince yakalanmamış hata atmaz, onUnreadable çağrılır", async () => {
    vi.stubGlobal("createImageBitmap", vi.fn().mockRejectedValue(new DOMException("The source image could not be decoded.", "InvalidStateError")));
    const onUnreadable = vi.fn();
    render(<IdCropDialog file={new File([new Uint8Array(8)], "kimlik.heic", { type: "image/heic" })} aspect={1.58} tr onCancel={() => {}} onDone={() => {}} onUnreadable={onUnreadable} />);
    await waitFor(() => expect(onUnreadable).toHaveBeenCalledTimes(1));
  });
});
