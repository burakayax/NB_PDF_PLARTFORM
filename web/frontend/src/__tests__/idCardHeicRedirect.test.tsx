// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { IdCardSheetTool } from "../components/tools/IdCardSheetTool";
import { OPEN_PHOTO_TOOL_EVENT, takePhotoHandoff } from "../lib/photoNext";

afterEach(() => vi.unstubAllGlobals());

describe("kimlik tek sayfa: tarayıcının açamadığı HEIC", () => {
  it("Resim Dönüştürücü'ye yönlendirir ve fotoğrafı yeniden yüklemeden taşır", async () => {
    vi.stubGlobal("createImageBitmap", vi.fn().mockRejectedValue(new DOMException("The source image could not be decoded.", "InvalidStateError")));
    const { container } = render(<IdCardSheetTool language="tr" />);
    const heic = new File([new Uint8Array(8)], "kimlik.heic", { type: "image/heic" });
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [heic] } });

    const kutu = await screen.findByTestId("heic-yonlendirme");
    expect(kutu.textContent).toContain("HEIC");

    const acildi = vi.fn();
    window.addEventListener(OPEN_PHOTO_TOOL_EVENT, (e) => acildi((e as CustomEvent).detail));
    fireEvent.click(screen.getByRole("button", { name: "Resim Dönüştürücü" }));
    await waitFor(() => expect(acildi).toHaveBeenCalledWith({ slug: "resim-donusturucu", count: 1 }));
    expect(takePhotoHandoff("resim-donusturucu")).toEqual([heic]);
  });
});
