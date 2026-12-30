import { Suspense } from "react";
import { ShieldCheck, PackageCheck, Ruler } from "lucide-react";
import { CollectionRecommendations } from "@/components/collection-recommendations";
import { EditorialCollection } from "@/components/editorial-collection";
import { GuestClickGate } from "@/components/guest-click-gate";
import { StitchHero, StitchCategoryStories, StitchEditorial, StitchStyleStory, StitchLookbook } from "@/components/stitch-editorial";
import { pageAccount, sessionEnvelope } from "@/lib/server/accounts";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export default async function HomePage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const query=await searchParams, selection=query.selection==="women"?"women":"men";
  const signedIn = await sessionEnvelope().then(async s => {
    if (!s.sessionRef) return false;
    try { await pageAccount(); return true; } catch { return false; }
  }).catch(() => false);
  return <div className="stitch-home">{!signedIn && <GuestClickGate />}<StitchHero /><StitchCategoryStories />
    <StitchEditorial /><StitchStyleStory />
    <Suspense fallback={<section className="container collection-discovery" aria-busy="true"><p>Đang tải gợi ý phong cách…</p></section>}><CollectionRecommendations initialSelection={selection}/></Suspense>

    <StitchLookbook />
    <Suspense fallback={<p className="container">Đang tải tuyển chọn Lookbook…</p>}><EditorialCollection /></Suspense>
    <section className="container service-strip" aria-label="Mua sắm cùng MODEVA"><div><PackageCheck aria-hidden="true" /><p><strong>Tình trạng hàng</strong><span>Kiểm tra theo từng size và màu</span></p></div><div><Ruler aria-hidden="true" /><p><strong>Chọn size phù hợp</strong><span>Bảng đo tại từng sản phẩm</span></p></div><div><ShieldCheck aria-hidden="true" /><p><strong>Theo dõi thanh toán</strong><span>Chờ xác minh trước khi thanh toán lại</span></p></div></section>
  </div>;
}
