/** Owner-approved simulated catalogue. Shoes, jewellery and bags are styling only. */
export const editorialSource = "SIM-EDITORIAL-20261229:1";
export const editorialCredit = "MODEVA / owner-supplied Stitch AI imagery";
export const editorialRights = "MODEVA-STITCH-OWNER-20261229";
export const editorialProducts = [
  { image:"image_1.png", name:"Đầm dài cổ đổ màu ngà", color:"CRM", audience:"women", price:890000, detail:"Đầm dài sát nách, cổ đổ và thân váy rủ màu ngà.", position:0 },
  { image:"image_1.png", name:"Bộ áo khoác dài và quần màu cát", color:"SND", audience:"men", price:1890000, detail:"Áo khoác dài màu cát, áo len kem và quần đồng tông.", position:1 },
  { image:"image_2.png", name:"Bộ sơ mi trắng và quần suông màu cát", color:"SND", audience:"women", price:990000, detail:"Sơ mi trắng dài tay và quần suông cạp cao màu cát." },
  { image:"image_3.png", name:"Bộ suit nam màu than và áo cổ cao", color:"BLK", audience:"men", price:1790000, detail:"Blazer, quần âu màu than và áo cổ cao màu kem." },
  { image:"image_4.png", name:"Bộ sơ mi ngà và quần âu nâu xám", color:"BRN", audience:"women", price:990000, detail:"Sơ mi ngà cổ mở và quần âu nâu xám dáng suông." },
  { image:"image_5.png", name:"Bộ suit nữ nâu xám", color:"BRN", audience:"women", price:1590000, detail:"Blazer nâu xám, quần âu đồng bộ và áo trong màu ngà." },
  { image:"image_6.png", name:"Bộ áo sát nách và quần linen màu be", color:"BEI", audience:"women", price:890000, detail:"Áo sát nách màu kem và quần linen màu be cạp cao." },
  { image:"image_7.png", name:"Bộ áo khoác ngắn và chân váy ngà", color:"CRM", audience:"women", price:1490000, detail:"Áo khoác ngắn và chân váy dài màu ngà, kết hợp áo trong sáng màu." },
  { image:"image_8.png", name:"Bộ áo khoác camel và quần đen", color:"CAM", audience:"women", price:1690000, detail:"Áo khoác dài màu camel, áo cổ cao kem và quần đen ống rộng." },
  { image:"image_9.png", name:"Đầm dài tay màu nâu taupe", color:"BRN", audience:"women", price:1090000, detail:"Đầm dài tay màu nâu taupe, cổ cao nhẹ và chân váy rủ." },
  { image:"image_10.png", name:"Áo khoác be cài nút và áo len kem", color:"BEI", audience:"men", price:1290000, detail:"Áo khoác be cổ bẻ cài nút và áo len kem. Ảnh cận cảnh minh họa phần thân trên; không có ảnh toàn thân riêng." },
  { image:"image_11.png", name:"Bộ trench coat nam màu cát", color:"SND", audience:"men", price:1890000, detail:"Trench coat màu cát, áo cổ cao kem và quần âu đen." },
  { image:"editorial-coat.jpg", name:"Bộ áo khoác camel và quần be", color:"CAM", audience:"women", price:1690000, detail:"Áo khoác camel hai hàng nút, áo cổ cao và quần màu be." }
].map((p,i)=>({...p,id:`710000000000000000${(i+1).toString(16).padStart(6,"0")}`,assetKey:`EDITORIAL-${i+1}`,slug:`lookbook-${i+1}`,sizes:["M","L"] as const}));
export const retiredEditorialIds = new Set<string>(["71000000000000000000000b"]);
export function editorialHref(image:string){const p=editorialProducts.find(p=>p.image===image&&!retiredEditorialIds.has(p.id));return p?`/san-pham/${p.id}`:"/san-pham";}
