import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { editorialHref, editorialProducts, retiredEditorialIds } from "@/lib/editorial-catalogue";

/** These are editorial references supplied with Stitch, never SKU/price evidence. */
export function EditorialImage({ image, alt, priority = false, sizes = "(max-width: 767px) 100vw, 50vw" }: { image: string; alt: string; priority?: boolean; sizes?: string }) {
  return <Image src={`/stitch/${image}`} alt={alt} fill sizes={sizes} priority={priority} style={{ objectFit: "cover" }} />;
}

export function EditorialShoppingLinks({image}:{image:string}) {
  const items = editorialProducts.filter(p=>p.image===image&&!retiredEditorialIds.has(p.id));
  if (!items.length) return null;
  return <span className="editorial-shopping-links">{items.map(p=><Link key={p.id} href={`/san-pham/${p.id}`}>{p.name} <ArrowUpRight size={14} aria-hidden="true" /></Link>)}</span>;
}

export function StitchHero() {
  return <section className="stitch-hero" aria-labelledby="hero-title">
    <EditorialImage image="image_1.png" alt="Hai người mẫu trong không gian kiến trúc đá, ảnh cảm hứng thời trang" sizes="100vw" priority />
    <div className="stitch-hero-shade" />
    <div className="container stitch-hero-content"><p className="eyebrow">CHIẾN DỊCH THU ĐÔNG 2026</p><h1 id="hero-title">Nghệ Thuật Của<br />Sự Tĩnh Lặng</h1><p className="stitch-hero-description">Những phom dáng thanh lịch, sắc độ trung tính và cảm hứng từ vẻ đẹp vượt thời gian.</p><Link className="button stitch-light-button" href="/san-pham" aria-label="Mua sắm ngay">Khám phá ngay</Link><p className="stitch-image-credit">Ảnh cảm hứng AI · Khám phá sản phẩm thực tế trong bộ sưu tập</p></div>
  </section>;
}

export function StitchCategoryStories() {
  return <section className="container stitch-categories" aria-label="Cảm hứng thời trang Nam và Nữ">
    {[
      { image: "image_2.png", title: "Thời Trang Nữ", choice: "women", alt: "Người mẫu nữ mặc sơ mi trắng và quần màu cát" },
      { image: "image_3.png", title: "Thời Trang Nam", choice: "men", alt: "Người mẫu nam mặc blazer và quần tông than" }
    ].map(item => <div key={item.image}><Link href={`/?selection=${item.choice}#selection-title`} className="stitch-category"><EditorialImage image={item.image} alt={`${item.alt}, ảnh cảm hứng AI`} /><span className="stitch-category-shade" /><span className="stitch-category-copy"><span><span className="eyebrow">BỘ SƯU TẬP</span><span className="stitch-category-title">{item.title}</span></span><span className="stitch-underlined">Khám phá</span></span></Link><EditorialShoppingLinks image={item.image} /></div>)}
  </section>;
}

export function StitchEditorial() {
  return <section className="stitch-editorial-band" aria-labelledby="editorial-title"><div className="container stitch-editorial-grid"><figure className="stitch-editorial-photo"><EditorialImage image="image_7.png" alt="Người mẫu ngồi trong không gian đá vôi, ảnh cảm hứng AI" sizes="(max-width: 767px) 100vw, 60vw" /></figure><div className="stitch-editorial-copy"><p className="eyebrow">CẢM HỨNG KIẾN TRÚC</p><h2 id="editorial-title">Hình Khối<br />Thuần Khiết</h2><p>Lấy cảm hứng từ kiến trúc đá vôi Địa Trung Hải. Đường nét giản lược, sắc màu ấm áp và những khoảng lặng dành cho phong cách riêng.</p><Link href={editorialHref("image_7.png")} className="button button-secondary">Xem bộ sưu tập</Link><p className="stitch-image-credit">Ảnh AI minh họa phong cách.</p></div></div></section>;
}

export function StitchStyleStory() {
  const inspirations = [
    { image: "editorial-coat.jpg", title: "Sắc Cát Ấm Áp", hint: "Lớp áo khoác, điểm nhấn cho ngày mới", query: "áo khoác" },
    { image: "image_4.png", title: "Trắng Và Than", hint: "Một cách kết hợp nhẹ nhàng, tinh tế", query: "sơ mi" },
    { image: "image_5.png", title: "Phom Dáng Tối Giản", hint: "Đường nét gọn gàng và sắc trung tính", query: "blazer" },
    { image: "image_6.png", title: "Nhịp Điệu Tự Nhiên", hint: "Thoải mái trong từng chuyển động", query: "quần" }
  ];
  return <section className="container stitch-style-story" aria-labelledby="style-story-title"><figure className="stitch-style-photo"><span className="stitch-style-image"><EditorialImage image="image_8.png" alt="Người mẫu dạo phố với áo khoác màu camel, ảnh cảm hứng AI" /></span><figcaption><EditorialShoppingLinks image="image_8.png" /></figcaption></figure><div className="stitch-style-copy"><p className="eyebrow">GỢI Ý PHỐI ĐỒ</p><h2 id="style-story-title">Mặc Theo Phong Cách</h2><p>Bốn góc nhìn cho những ngày giao mùa. Khám phá sản phẩm trong bộ sưu tập, chọn đúng màu và size trước khi thêm vào giỏ.</p><div className="stitch-style-links">{inspirations.map(item => <Link href={editorialHref(item.image)} key={item.image} className="stitch-style-item"><span className="stitch-style-thumbnail"><EditorialImage image={item.image} alt={`Ảnh cảm hứng AI: ${item.title}`} sizes="72px" /></span><span><strong>{item.title}</strong><span>{item.hint}</span></span><ArrowUpRight size={20} aria-hidden="true" /></Link>)}</div></div></section>;
}

export function StitchLookbook() {
  return <section className="container stitch-lookbook" id="cau-chuyen" aria-labelledby="lookbook-title"><div className="stitch-section-heading"><div><p className="eyebrow">TẠP CHÍ THỜI TRANG</p><h2 id="lookbook-title">Lookbook Thu Đông</h2></div><p>Ghi lại chuyển động nhẹ nhàng của phom dáng và ánh sáng tự nhiên qua từng khung hình. Ảnh cảm hứng AI.</p></div><div className="stitch-lookbook-grid">{[
    { image: "image_9.png", title: "Chuyển Động Và Ánh Sáng", className: "lookbook-tall" },
    { image: "image_10.png", title: "Chi Tiết Tinh Giản", className: "lookbook-detail" },
    { image: "image_11.png", title: "Một Nhịp Bước Thảnh Thơi", className: "lookbook-walk" }
  ].map((item, i) => <figure key={item.image} className={item.className}><Link href={editorialHref(item.image)} className="stitch-lookbook-image"><EditorialImage image={item.image} alt={`${item.title}, ảnh cảm hứng AI`} sizes="(max-width: 767px) 100vw, 40vw" /></Link><figcaption><h3>{item.title}</h3><span>Tấm 0{i + 1}</span></figcaption><EditorialShoppingLinks image={item.image} /></figure>)}</div></section>;
}
