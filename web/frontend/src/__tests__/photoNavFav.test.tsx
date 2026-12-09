import { describe, expect, it, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PhotoToolsNav } from "../components/dashboard/WorkspaceMediaNav";
import { FavoriteStar } from "../components/dashboard/DashboardSidebar";
import { useFavoriteTools } from "../hooks/useFavoriteTools";

function Harness() {
  const { isFavorite, toggleFavorite } = useFavoriteTools();
  return <PhotoToolsNav language="tr" query="" activeSlug={null} onOpen={() => {}} fav={{ isFavorite, toggle: toggleFavorite, Star: FavoriteStar }} />;
}

describe("fotoğraf araç listesi favorileri", () => {
  beforeEach(() => localStorage.clear());
  it("yıldıza basınca Favoriler bölümü çıkar", () => {
    render(<Harness />);
    fireEvent.click(screen.getByText("Boyut & Dosya"));
    const star = screen.getAllByRole("button", { name: /favorilere ekle/ })[0];
    fireEvent.click(star);
    expect(screen.getByText("★ Favoriler")).toBeTruthy();
  });
});
