"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";

/** Presentation only: links continue through the existing server auth guards. */
export function SiteNavigation({ brand, overlayBrand }: { brand: ReactNode; overlayBrand?: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  useEffect(() => { if (searchOpen) searchInput.current?.focus(); }, [searchOpen]);
  function close() { setMenuOpen(false); setSearchOpen(false); }
  return <header className={`stitch-header${pathname === "/" ? " stitch-header-overlay" : ""}`} onKeyDown={e => { if (e.key === "Escape") { close(); const id = searchOpen ? ".search-toggle" : ".mobile-menu-toggle"; e.currentTarget.querySelector<HTMLButtonElement>(id)?.focus(); } }}>
    <div className="stitch-header-inner container">
      <button className="icon-button mobile-menu-toggle" type="button" aria-label={menuOpen ? "Đóng menu" : "Mở menu"} aria-expanded={menuOpen} aria-controls="site-menu" onClick={() => { setMenuOpen(!menuOpen); setSearchOpen(false); }}><span aria-hidden="true">{menuOpen ? <X size={21} /> : <Menu size={21} />}</span></button>
      <nav className="stitch-desktop-nav" aria-label="Điều hướng chính"><Link href="/?selection=women#selection-title">Nữ</Link><Link href="/?selection=men#selection-title">Nam</Link><Link href="/san-pham">Bộ sưu tập</Link><Link href="/#cau-chuyen">Lookbook</Link></nav>
      {pathname === "/" ? overlayBrand ?? brand : brand}
      <div className="stitch-header-actions">
        <button className="icon-button search-toggle" type="button" aria-label={searchOpen ? "Đóng tìm kiếm" : "Mở tìm kiếm"} aria-expanded={searchOpen} aria-controls="site-search" onClick={() => { setSearchOpen(!searchOpen); setMenuOpen(false); }}><Search size={18} aria-hidden="true" /><span>Tìm kiếm</span></button>
        <Link href="/tai-khoan" className="account-link" aria-label="Tài khoản" onClick={close}><UserRound size={19} aria-hidden="true" /><span>Tài khoản</span></Link>
        <Link href="/gio-hang" className="header-cart" aria-label="Giỏ hàng" onClick={close}><ShoppingBag size={18} aria-hidden="true" /><span>Giỏ hàng</span></Link>
      </div>
    </div>
    <div className="stitch-header-panel" hidden={!searchOpen} id="site-search"><form className="header-search container" action="/san-pham" role="search"><label htmlFor="site-search-input">Bạn đang tìm thiết kế nào?</label><div><Search size={20} aria-hidden="true" /><input ref={searchInput} id="site-search-input" name="q" maxLength={80} type="search" aria-label="Tìm nhanh sản phẩm" placeholder="Tên sản phẩm, chất liệu…" /><button type="submit" className="text-button">Tìm kiếm →</button></div></form></div>
    <nav className="stitch-header-panel stitch-mobile-menu" id="site-menu" hidden={!menuOpen} aria-label="Menu cửa hàng" onKeyDown={e => { if (e.key === "Escape") close(); }}>
      <div className="container"><Link href="/" onClick={close}>Khám phá</Link><Link href="/san-pham" onClick={close}>Bộ sưu tập</Link><Link href="/#selection-title" onClick={close}>Lựa chọn Nam / Nữ</Link><Link href="/#cau-chuyen" onClick={close}>Lookbook</Link><Link href="/don-hang" onClick={close}>Đơn của bạn</Link><Link href="/thong-tin" onClick={close}>Thông tin &amp; chính sách</Link><Link href="/van-hanh" onClick={close}>Vận hành</Link></div>
    </nav>
  </header>;
}
