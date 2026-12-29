"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

function subscribe(listener:()=>void){window.addEventListener("storage",listener);return()=>window.removeEventListener("storage",listener);}
function previousCursor(key:string,cursor:string|null){
  if(!cursor)return null;
  try{const pages:unknown=JSON.parse(sessionStorage.getItem(key)??"{}");if(!pages||typeof pages!=="object")return null;const value=(pages as Record<string,unknown>)[cursor];return typeof value==="string"&&value.length<=2048?value:null;}catch{return null;}
}
function remember(key:string,next:string,current:string|null){
  try{let pages:Record<string,string>={};const raw:unknown=JSON.parse(sessionStorage.getItem(key)??"{}");if(raw&&typeof raw==="object"&&!Array.isArray(raw))pages=Object.fromEntries(Object.entries(raw).filter(([k,v])=>k.length<=2048&&typeof v==="string"&&v.length<=2048).slice(-49));pages[next]=current??"";sessionStorage.setItem(key,JSON.stringify(pages));}catch{/* Navigation still works when browser storage is unavailable. */}
}
export function CataloguePagination({query,nextCursor}:{query:string;nextCursor:string|null}){
  const params=new URLSearchParams(query),current=params.get("cursor");
  const filters=new URLSearchParams(params);filters.delete("cursor");filters.sort();
  const key=`modeva.catalogue-pages:${filters}`,previous=useSyncExternalStore<string|null|undefined>(subscribe,()=>previousCursor(key,current),()=>undefined);
  const back=new URLSearchParams(filters);if(previous)back.set("cursor",previous);
  const next=new URLSearchParams(filters);if(nextCursor)next.set("cursor",nextCursor);
  if(!current&&!nextCursor)return null;
  return <nav className="catalogue-pagination" aria-label="Chuyển trang sản phẩm">
    {current&&(previous===undefined?<span className="button button-secondary" aria-disabled="true">← Trang trước</span>:<Link className="button button-secondary" href={`/san-pham${back.size?`?${back}`:""}`}>← Trang trước</Link>)}
    {nextCursor&&<Link className="button button-secondary" href={`/san-pham?${next}`} onClick={()=>remember(key,nextCursor,current)}>Trang tiếp theo →</Link>}
  </nav>;
}
