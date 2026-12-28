"use client";
import { useState } from "react";
import { colorName } from "@/lib/product-colors";
import type { ProductImage } from "@/lib/product-media";
import { FashionImage } from "./fashion-image";

export function ProductGallery({ images, colorCode }: { images: ProductImage[]; colorCode: string }) {
  const [selected, setSelected] = useState(images[0]?.id ?? "");
  const active = images.find(m => m.id === selected) ?? images[0];
  const matching = active?.colorCode === colorCode;
  return <div className="detail-gallery" aria-label="Ảnh sản phẩm">
    <figure className="detail-main-image">
      {active ? <div className="product-image"><FashionImage key={active.id} src={active.src} panel={active.panel} alt={active.alt} priority /></div> : <p>Ảnh sản phẩm đang được chuẩn bị.</p>}
      <figcaption aria-live="polite">{active?.kind === "model" ? `Ảnh AI minh họa phom mặc · ${colorName(colorCode)}` : matching ? `Ảnh sản phẩm · ${colorName(colorCode)}` : "Ảnh gốc · Chưa có ảnh riêng cho màu đang chọn"}<span className="gallery-credit">{active?.credit}</span></figcaption>
    </figure>
    {images.length > 1 && <div className="gallery-thumbnails" role="group" aria-label="Chọn ảnh xem">
      {images.map(m => <button key={m.id} type="button" aria-pressed={active?.id === m.id} onClick={() => setSelected(m.id)}>
        <span className="gallery-thumbnail"><FashionImage src={m.src} panel={m.panel} alt="" /></span>
        <span>{m.kind === "model" ? "Người mẫu AI" : "Ảnh sản phẩm"}</span>
      </button>)}
    </div>}
    <p className="gallery-note">Ảnh AI giúp hình dung phom mặc; chi tiết và sắc độ có thể khác sản phẩm thực tế.</p>
  </div>;
}
