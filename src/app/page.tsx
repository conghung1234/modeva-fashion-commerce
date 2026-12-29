import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, PackageCheck, Ruler } from "lucide-react";
import { CollectionPreview } from "@/components/collection-preview";
import { CollectionRecommendations } from "@/components/collection-recommendations";
import { EditorialCollection } from "@/components/editorial-collection";
import { StitchHero, StitchCategoryStories, StitchEditorial, StitchStyleStory, StitchLookbook } from "@/components/stitch-editorial";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export default async function HomePage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const query=await searchParams, selection=query.selection==="women"?"women":"men";
  return <div className="stitch-home"><StitchHero /><StitchCategoryStories />
    <section className="collection container" id="bo-suu-tap" aria-labelledby="collection-title"><div className="section-heading"><div><p className="eyebrow">THE EVERYDAY COLLECTION</p><h2 id="collection-title">Gợi ý nổi bật cho bạn</h2></div><nav className="category-pills" aria-label="Khám phá sản phẩm"><Link className="active" href="/san-pham">Tất cả</Link><Link href="/san-pham?q=linen">Sơ mi linen</Link><Link href="/san-pham?q=cotton">Áo thun cotton</Link></nav></div><Suspense fallback={<div className="product-grid featured-grid" aria-busy="true" aria-label="Đang tải bộ sưu tập"><div className="product-skeleton" /><div className="product-skeleton" /><div className="product-skeleton" /><div className="product-skeleton" /></div>}><CollectionPreview /></Suspense></section>
    <StitchEditorial /><StitchStyleStory />
    <Suspense fallback={<section className="container collection-discovery" aria-busy="true"><p>Đang tải gợi ý phong cách…</p></section>}><CollectionRecommendations initialSelection={selection}/></Suspense>

    <StitchLookbook />
    <Suspense fallback={<p className="container">Đang tải trang phục trong ảnh.</p>}><EditorialCollection /></Suspense>
    <section className="container service-strip" aria-label="Mua sắm cùng MODEVA"><div><PackageCheck aria-hidden="true" /><p><strong>Tình trạng hàng</strong><span>Kiểm tra theo từng size và màu</span></p></div><div><Ruler aria-hidden="true" /><p><strong>Chọn size phù hợp</strong><span>Bảng đo tại từng sản phẩm</span></p></div><div><ShieldCheck aria-hidden="true" /><p><strong>Theo dõi thanh toán</strong><span>Chờ xác minh trước khi thanh toán lại</span></p></div></section>
    <section className="container stitch-size-guide" id="chon-size"><div><p className="eyebrow">HƯỚNG DẪN CHỌN SIZE</p><h2>Vừa vặn theo cách của bạn.</h2></div><div><p>Mở mẫu bạn thích, đối chiếu bảng đo và chọn đúng biến thể. Tình trạng hàng được kiểm tra khi chọn size; xem sản phẩm chưa giữ hàng.</p><Link className="button button-secondary" href="/san-pham">Chọn mẫu &amp; xem bảng size <ArrowRight size={18} aria-hidden="true" /></Link></div></section>
  </div>;
}
