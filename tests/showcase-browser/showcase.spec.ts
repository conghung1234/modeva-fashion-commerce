import fs from "node:fs";
import {expect,test,type Page,type APIRequestContext} from "@playwright/test";
const origin="http://127.0.0.1:4600",headers={Origin:origin,"X-Modeva-Intent":"web","Content-Type":"application/json"},evidence=process.env.MODEVA_SHOWCASE_EVIDENCE??"docs/09-development/evidence/collections/showcase";
async function login(r:APIRequestContext,email:string){const c=JSON.parse(fs.readFileSync(".credentials/showcase-e2e.json","utf8")).accounts.find((x:{email:string})=>x.email===email);expect((await r.post("/api/v1/auth/session",{headers,data:{loginEmail:c.email,password:c.password}})).status()).toBe(200);}
test.beforeEach(async({page})=>{await login(page.request,"demo049@modeva.test");});
test("anonymous home keeps four real previews, compact footer and guarded collection links",async({page})=>{
 await page.context().clearCookies();await page.goto("/");
 await expect(page.locator("#bo-suu-tap, .novelty-collection")).toHaveCount(0);
 const featured=page.getByRole("region",{name:"Gợi ý đồ nam",exact:true});
 await expect(featured.locator("article")).toHaveCount(4);
 const featuredIds=await featured.locator("article .recommendation-card").evaluateAll(links=>links.map(a=>a.getAttribute("href")));
 expect(new Set(featuredIds).size).toBe(4);
 const footer=page.getByRole("contentinfo");
 await expect(footer).not.toContainText(/portfolio|dự án học tập|trạng thái demo|môi trường mô phỏng/i);
 await expect(footer).toContainText("Copyright © 2026 MODEVA. All rights reserved.");
 await expect(footer.locator(".footer-disclosure")).toHaveCount(0);
 await expect(footer.getByRole("link",{name:"0989413460",exact:true})).toHaveAttribute("href","tel:+84989413460");
 await expect(footer).toContainText("7:00 – 22:00");await expect(footer).toContainText("6:30 – 23:00");
 await expect(page.locator(".stitch-hero>img")).toHaveCount(1);
 await page.getByRole("button",{name:"Nữ",exact:true}).click();
 await expect(page.getByRole("region",{name:"Gợi ý đồ nữ",exact:true}).locator("article")).toHaveCount(4);
 const allWomen=page.getByRole("link",{name:"Xem tất cả đồ nữ",exact:false}),destination=await allWomen.getAttribute("href");
 await allWomen.click();await expect(page).toHaveURL(origin+destination!);
 await page.goto("/");await page.getByRole("link",{name:"Mua sắm ngay",exact:true}).click();
 await expect(page).toHaveURL(/\/san-pham$/);
 await page.goto("/");await page.getByRole("banner").getByRole("link",{name:"Giỏ hàng",exact:true}).click();
 await expect(page).toHaveURL(/\/dang-nhap\?/);expect(new URL(page.url()).searchParams.get("next")).toBe("/gio-hang");
});
test("the seeded public catalogue paginates 160 unique products and eleven categories from Mongo",async({request})=>{const ids:string[]=[],sizes:number[]=[];let cursor:string|null=null;do{const q:URLSearchParams=new URLSearchParams({limit:"50",sort:"name_asc",...(cursor?{cursor}:{})});const r=await request.get(`/api/v1/catalogue/products?${q}`);expect(r.status()).toBe(200);const data:{items:{id:string}[];nextCursor:string|null}=(await r.json()).data;sizes.push(data.items.length);ids.push(...data.items.map((p:{id:string})=>p.id));cursor=data.nextCursor;}while(cursor);expect(sizes).toEqual([50,50,50,10]);expect(new Set(ids).size).toBe(160);const categories=(await(await request.get("/api/v1/catalogue/categories?limit=50")).json()).data;expect(categories.items).toHaveLength(11);});

test("new colours and variants are real catalogue data with unknown stock rather than fabricated availability",async({request,page})=>{const p=(await(await request.get("/api/v1/catalogue/products?q=poplin")).json()).data.items[0];const item=(await(await request.get(`/api/v1/catalogue/products/${p.id}`)).json()).data;expect(item.skus).toHaveLength(4);expect(new Set(item.skus.map((s:{colorCode:string})=>s.colorCode)).size).toBe(2);expect(new Set(item.skus.map((s:{sizeCode:string})=>s.sizeCode)).size).toBe(2);expect(item.media[0].path).toBe("/media/demo/shirts.png");for(const s of item.skus)expect(s.availability).toBe("unknown");expect(JSON.stringify(item)).not.toMatch(/authHandle|password|lookupVerifier/); await login(page.request,"manager@modeva.test"); await page.goto("/van-hanh/san-pham"); const productSelect=page.getByRole("combobox",{name:"Sản phẩm",exact:true}); for(let i=0;i<5&&await productSelect.locator(`option[value="${p.id}"]`).count()===0;i++)await page.getByRole("button",{name:"Tải thêm sản phẩm",exact:true}).click(); await productSelect.selectOption(p.id); await page.getByRole("combobox",{name:"Thao tác",exact:true}).selectOption("media"); await expect(page.getByLabel("Ảnh đã có quyền")).toHaveValue(item.media[0].assetKey);});
test("all five staff and a generated customer can sign in while report rights stay separate",async({playwright})=>{for(const email of ["admin@modeva.test","manager@modeva.test","sales@modeva.test","sales2@modeva.test","warehouse@modeva.test","demo049@modeva.test"]){const r=await playwright.request.newContext({baseURL:origin});try{await login(r,email);const q=new URLSearchParams({start:"2026-01-01T00:00:00Z",end:"2027-01-01T00:00:00Z",asOf:new Date().toISOString(),channel:"web",definitionVersion:"SIM-COM-1"});const report=await r.get(`/api/v1/ops/reports/RPT-03?${q}`);expect(report.status()).toBe(email==="manager@modeva.test"?200:403);if(report.status()===200){const d=(await report.json()).data;expect(d.coverage).toBe("incomplete");expect(d.value.count).toBeNull();}}finally{await r.dispose();}}});
test("catalogue atlases and lower-row denim render in the selected responsive identity",async({page,request})=>{fs.mkdirSync(evidence,{recursive:true});const denim=(await(await request.get("/api/v1/catalogue/products?q=jeans%20cropped")).json()).data.items[0];const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:1000});for(const [path,label]of[["/san-pham","catalogue"],[`/san-pham/${denim.id}`,"product"]]){await page.goto(path);await page.evaluate(()=>document.fonts.ready);for(const frame of await page.locator(".product-image").all()){await frame.scrollIntoViewIfNeeded();for(const image of await frame.locator("img").all())await image.evaluate(el=>(el as HTMLImageElement).decode());}await page.evaluate(()=>window.scrollTo(0,0));await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));await expect.poll(()=>page.locator("img").evaluateAll(xs=>xs.every(x=>(x as HTMLImageElement).complete&&(x as HTMLImageElement).naturalWidth>0))).toBe(true);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);if(width===390||width===1440)await page.screenshot({path:`${evidence}/${label}-${width}.png`,fullPage:true});}}expect(errors).toEqual([]);});

async function decodedCards(page:Page){for(const frame of await page.locator(".product-image").all()){await frame.scrollIntoViewIfNeeded();for(const img of await frame.locator("img").all())await img.evaluate(el=>(el as HTMLImageElement).decode());}}
test("Nam and Nu select matching collections while removed homepage previews stay absent",async({page,request})=>{
 test.setTimeout(90000);fs.mkdirSync(evidence,{recursive:true});
 const cats=(await(await request.get("/api/v1/catalogue/categories?limit=50")).json()).data.items;
 const men=cats.find((c:{slug:string})=>c.slug==="thoi-trang-nam"),women=cats.find((c:{slug:string})=>c.slug==="thoi-trang-nu");
 await page.goto("/?selection=women#selection-title");await expect(page.getByRole("button",{name:"Nữ",exact:true})).toHaveAttribute("aria-pressed","true");await expect(page.getByRole("region",{name:"Gợi ý đồ nữ",exact:true}).locator("article")).toHaveCount(4);
 await page.goto("/");await expect(page.locator("#bo-suu-tap, .novelty-collection")).toHaveCount(0);const hero=await page.locator(".stitch-hero>img").evaluateAll(xs=>xs.map(x=>x.getAttribute("src")));
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:1000});for(const [name,category,opposite]of[["Nam",men,women],["Nữ",women,men]] as const){const button=page.getByRole("button",{name,exact:true});await button.focus();await button.press("Space");await expect(button).toHaveAttribute("aria-pressed","true");const region=page.getByRole("region",{name:`Gợi ý đồ ${name.toLowerCase()}`,exact:true});await expect(region.locator("article")).toHaveCount(4);await expect(page.locator("#bo-suu-tap, .novelty-collection")).toHaveCount(0);const ids=await region.locator("a").evaluateAll(xs=>xs.map(x=>x.getAttribute("href")!.split("/").at(-1)));for(const id of ids){const product=(await(await request.get(`/api/v1/catalogue/products/${id}`)).json()).data;expect(product.categoryIds).toContain(category.id);expect(product.categoryIds).not.toContain(opposite.id);}expect(new Set(ids).size).toBe(4);if(name==="Nữ"){const alts=await region.locator("img").evaluateAll(xs=>xs.map(x=>x.getAttribute("alt")));expect(alts).toHaveLength(4);expect(alts.every(x=>x?.includes("người mẫu AI"))).toBe(true);}await decodedCards(page);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(await page.locator(".stitch-hero>img").evaluateAll(xs=>xs.map(x=>x.getAttribute("src")))).toEqual(hero);if(width===390||width===1440)await page.locator("section[aria-labelledby=selection-title]").screenshot({path:`${evidence}/${name==="Nam"?"men":"women"}-${width}.png`});}}
 await page.getByRole("link",{name:"Xem tất cả đồ nữ",exact:false}).click();await expect(page).toHaveURL(new RegExp(`categoryId=${women.id}`));await expect(page.getByRole("navigation",{name:"Bộ sưu tập Nam và Nữ"}).getByRole("link",{name:"Nữ",exact:true})).toHaveAttribute("aria-current","page");
});
test("ten original costumes are connected onesies with real variants and shared collection membership",async({page,request})=>{
 test.setTimeout(90000);fs.mkdirSync(evidence,{recursive:true});const cats=(await(await request.get("/api/v1/catalogue/categories?limit=50")).json()).data.items;
 const collection=cats.find((c:{slug:string})=>c.slug==="bo-lien-than-doc-la"),men=cats.find((c:{slug:string})=>c.slug==="thoi-trang-nam"),women=cats.find((c:{slug:string})=>c.slug==="thoi-trang-nu");
 const footerLink=page.getByRole("navigation",{name:"Khám phá cửa hàng"}).getByRole("link",{name:"Bộ liền thân độc lạ",exact:true});
 await page.goto("/");await expect(footerLink).toHaveAttribute("href",`/san-pham?q=${encodeURIComponent("liền thân")}`);
 const searched=await request.get(`/api/v1/catalogue/products?q=${encodeURIComponent("liền thân")}&limit=50`);expect((await searched.json()).data.items).toHaveLength(10);
 const r=await request.get(`/api/v1/catalogue/products?categoryId=${collection.id}&limit=50`);expect(r.status()).toBe(200);const result=(await r.json()).data;expect(result.items).toHaveLength(10);expect(result.nextCursor).toBeNull();for(const p of result.items){expect(p.categoryIds).toEqual(expect.arrayContaining([men.id,women.id,collection.id]));expect(p.description).toContain("áo nối liền hai ống quần");expect(p.skus).toHaveLength(4);expect(p.skus.every((s:{availability:string})=>s.availability==="unknown")).toBe(true);expect(p.media[0].path).toMatch(/^\/media\/collections\/onesies-/);}
 expect(result.items.some((p:{name:string})=>p.name.includes("Gián"))).toBe(true);expect(result.items.some((p:{name:string})=>p.name.includes("Khủng long"))).toBe(true);expect(result.items.some((p:{name:string})=>p.name.includes("Siêu nhân"))).toBe(true);
 for(const width of [390,1440]){await page.setViewportSize({width,height:1000});await page.goto(`/san-pham?categoryId=${collection.id}`);await expect(page.locator(".catalogue-grid article")).toHaveCount(10);await decodedCards(page);await page.evaluate(()=>window.scrollTo(0,0));expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:`${evidence}/onesies-${width}.png`,fullPage:true});}
 const roach=result.items.find((p:{name:string})=>p.name.includes("Gián"));await page.goto(`/san-pham/${roach.id}`);await expect(page.getByRole("heading",{name:roach.name,exact:true})).toBeVisible();await expect(page.getByText(/áo nối liền hai ống quần/)).toBeVisible();await decodedCards(page);
});


test("catalogue previous and next pages preserve filters through reload and the last page",async({page,request})=>{
 test.setTimeout(120000);
 const cats=(await(await request.get("/api/v1/catalogue/categories?limit=50")).json()).data.items;
 const category=cats.find((c:{slug:string})=>c.slug==="bo-lien-than-doc-la");
 const cards=page.locator(".catalogue-grid article .product-card-link"),previous=page.getByRole("link",{name:"← Trang trước",exact:true}),next=page.getByRole("link",{name:"Trang tiếp theo →",exact:true});
 const ids=()=>cards.evaluateAll(xs=>xs.map(x=>x.getAttribute("href")));
 await page.goto(`/san-pham?categoryId=${category.id}&limit=4&sort=name_asc`);await expect(cards).toHaveCount(4);await expect(previous).toHaveCount(0);const first=await ids();
 await next.click();await expect(page).toHaveURL(/cursor=/);await expect.poll(async()=>{const current=await ids();return current.length===4&&current.every(id=>!first.includes(id));}).toBe(true);const second=await ids();await expect(previous).toBeVisible();
 await next.click();await expect(cards).toHaveCount(2);await expect(next).toHaveCount(0);await expect(previous).toBeVisible();await page.reload();await expect(cards).toHaveCount(2);
 await previous.click();await expect.poll(ids).toEqual(second);
 await previous.click();await expect.poll(ids).toEqual(first);await expect(previous).toHaveCount(0);
 const query=new URL(page.url()).searchParams;expect(query.get("categoryId")).toBe(category.id);expect(query.get("limit")).toBe("4");expect(query.get("sort")).toBe("name_asc");expect(query.has("cursor")).toBe(false);
});
