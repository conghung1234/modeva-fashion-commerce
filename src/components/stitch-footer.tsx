import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SiteFooter } from "./brand";

/** Keep the existing contact source and disclosures intact. */
export function StitchFooter() {
  return <><section className="stitch-footer-prelude" aria-label="Khám phá cùng MODEVA"><div className="container stitch-footer-prelude-inner"><div><p className="eyebrow">KHÁM PHÁ MODEVA</p><h2>Phong cách riêng.<br />Cảm hứng mỗi ngày.</h2><nav aria-label="Khám phá cửa hàng"><Link href="/san-pham">Tất cả thiết kế</Link><Link href="/?selection=women#selection-title">Thời trang Nữ</Link><Link href="/?selection=men#selection-title">Thời trang Nam</Link><Link href={`/san-pham?q=${encodeURIComponent("liền thân")}`}>Bộ liền thân độc lạ</Link><Link href="/#cau-chuyen">Lookbook</Link><Link href="/#chon-size">Hướng dẫn chọn size</Link><Link href="/van-hanh">Vận hành</Link></nav></div><div><p className="eyebrow">MODEVA MEMBERS</p><h2>Mỗi lần ghé lại,<br />thêm một cảm hứng.</h2><p>Lưu thông tin liên hệ, sổ địa chỉ và theo dõi đơn hàng trong tài khoản của bạn.</p><Link className="text-link" href="/dang-ky">Tham gia MODEVA <ArrowUpRight size={17} aria-hidden="true" /></Link></div></div></section><SiteFooter /></>;
}
