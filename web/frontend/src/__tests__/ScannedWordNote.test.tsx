import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SCANNED_LOOK_MAX_PAGES, ScannedWordNote } from "../components/tools/ScannedWordNote";

describe("taranmış PDF → Word açıklaması", () => {
  it("sınır içinde aslına benzeyen görünümü anlatır", () => {
    render(<ScannedWordNote language="tr" pages={50} />);
    expect(screen.getByRole("note").textContent).toMatch(/aslına benzeyen görünümü korumaya çalışırız/);
  });

  it("sınırı aşan belgede sade yerleşim verileceğini ve ne yapılabileceğini söyler", () => {
    render(<ScannedWordNote language="tr" pages={51} />);
    const text = screen.getByRole("note").textContent ?? "";
    expect(text).toMatch(/51 sayfa/);
    expect(text).toMatch(/sade bir yerleşimle/);
    expect(text).toMatch(/parçalara bölüp/);
  });

  it("sunucudaki sayfa sınırıyla aynıdır", () => {
    const engine = readFileSync(resolve(__dirname, "../../../../src/pdf_hybrid_scan.py"), "utf-8");
    expect(engine).toMatch(new RegExp(`_PRODUCT_MAX_PAGES = ${SCANNED_LOOK_MAX_PAGES}\\b`));
    const gate = readFileSync(resolve(__dirname, "../../../backend/app/core/mem_gate.py"), "utf-8");
    expect(gate).toMatch(new RegExp(`SCAN_LOOK_MAX_PAGES = ${SCANNED_LOOK_MAX_PAGES}\\b`));
  });
});
