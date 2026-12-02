// @vitest-environment jsdom
import { cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DemoLockFrame } from "../components/demo/DemoScreens";
import { isDemoLocked } from "../lib/demoLock";

afterEach(cleanup);

function Page({ locked, onFile }: { locked: boolean; onFile: () => void }) {
  return (
    <DemoLockFrame locked={locked} overlay={<div data-testid="kart">Bu araç demo hesabınızda kapalı.</div>}>
      <div data-testid="yukleme-alani" onDrop={onFile}>
        <input data-testid="dosya" type="file" onChange={onFile} />
      </div>
    </DemoLockFrame>
  );
}

describe("demoda kapalı araç çerçevesi", () => {
  it("açık araçta hiçbir şey eklemez, kilit işareti kalkar", () => {
    const onFile = vi.fn();
    render(<Page locked={false} onFile={onFile} />);
    expect(screen.queryByTestId("kart")).toBeNull();
    expect(screen.queryByTestId("demo-lock-frame")).toBeNull();
    expect(isDemoLocked()).toBe(false);
    fireEvent.drop(screen.getByTestId("yukleme-alani"));
    expect(onFile).toHaveBeenCalledTimes(1);
  });

  it("kapalı araçta normal ekran dokunulmaz görünür, üstünde kart durur", () => {
    render(<Page locked onFile={vi.fn()} />);
    expect(screen.getByTestId("kart")).toBeTruthy();
    expect(screen.getByTestId("yukleme-alani")).toBeTruthy(); // ekran yine çizilir (soluk)
    expect(screen.getByTestId("yukleme-alani").closest("[inert]")).not.toBeNull();
    expect(screen.getByTestId("yukleme-alani").closest("[aria-hidden='true']")).not.toBeNull();
    expect(isDemoLocked()).toBe(true);
  });

  it("sürükle-bırak, dosya seçimi ve perdeye tıklama araca ulaşmaz; kart kapanmaz", () => {
    const onFile = vi.fn();
    render(<Page locked onFile={onFile} />);
    fireEvent.drop(screen.getByTestId("yukleme-alani"));
    fireEvent.change(screen.getByTestId("dosya"), { target: { files: [new File(["x"], "a.pdf")] } });
    expect(onFile).not.toHaveBeenCalled();
    const click = createEvent.click(screen.getByTestId("demo-lock-shield"));
    fireEvent(screen.getByTestId("demo-lock-shield"), click);
    expect(click.defaultPrevented).toBe(true);
    expect(screen.getByTestId("kart")).toBeTruthy();
  });

  it("kilit kalkınca işaret temizlenir", () => {
    const { unmount } = render(<Page locked onFile={vi.fn()} />);
    expect(isDemoLocked()).toBe(true);
    unmount();
    expect(isDemoLocked()).toBe(false);
  });
});
