import { describe, it, expect, beforeEach } from "vitest";
import {
  CV_HANDOFF_TTL_MS,
  clearCvPhotoHandoff,
  listenCvPhoto,
  peekCvPhotoHandoff,
  saveCvPhotoHandoff,
  sendPhotoToOpenCv,
} from "../lib/cvPhotoHandoff";
import { photoWarnings } from "../components/tools/cv/CvForm";

const IMG = "data:image/jpeg;base64,AAAA";

describe("CV fotoğraf aktarımı (sessionStorage)", () => {
  beforeEach(() => sessionStorage.clear());

  it("kaydedilen fotoğraf okunur, okumak silmez, temizleyince gider", () => {
    expect(saveCvPhotoHandoff(IMG)).toBe(true);
    expect(peekCvPhotoHandoff()?.src).toBe(IMG);
    expect(peekCvPhotoHandoff()?.src).toBe(IMG);
    clearCvPhotoHandoff();
    expect(peekCvPhotoHandoff()).toBeNull();
  });

  it("30 dakikadan eski aktarım geçersizdir ve silinir", () => {
    saveCvPhotoHandoff(IMG);
    expect(peekCvPhotoHandoff(Date.now() + CV_HANDOFF_TTL_MS + 1000)).toBeNull();
    expect(peekCvPhotoHandoff()).toBeNull();
  });

  it("görsel olmayan içerik reddedilir", () => {
    sessionStorage.setItem("nb_cv_photo_handoff", JSON.stringify({ src: "javascript:alert(1)", at: Date.now(), from: "x" }));
    expect(peekCvPhotoHandoff()).toBeNull();
  });
});

describe("CV fotoğrafı kanal aktarımı (açık CV sekmesi)", () => {
  it("dinleyici varsa fotoğraf iletilir ve alındı yanıtı gelir", async () => {
    let got = "";
    const stop = listenCvPhoto((s) => { got = s; });
    expect(await sendPhotoToOpenCv(IMG)).toBe(true);
    expect(got).toBe(IMG);
    stop();
  });

  it("dinleyen yoksa false döner (yedek yola geçilir)", async () => {
    expect(await sendPhotoToOpenCv(IMG)).toBe(false);
  });

  it("görsel olmayan veri dinleyiciye ulaşmaz", async () => {
    let got = "";
    const stop = listenCvPhoto((s) => { got = s; });
    expect(await sendPhotoToOpenCv("javascript:alert(1)")).toBe(false);
    expect(got).toBe("");
    stop();
  });
});

describe("CV fotoğrafı uyarıları", () => {
  it("dengeli fotoğraf uyarı çıkarmaz", () => {
    expect(photoWarnings({ w: 900, h: 1200, bytes: 400_000 }, 0.8, true)).toEqual([]);
  });
  it("çok geniş, çok büyük ve düşük çözünürlüklü fotoğraf uyarılır", () => {
    expect(photoWarnings({ w: 6000, h: 2000, bytes: 8_000_000 }, 0.8, true).length).toBe(2);
    expect(photoWarnings({ w: 200, h: 250, bytes: 20_000 }, 0.8, true).length).toBe(1);
  });
});
