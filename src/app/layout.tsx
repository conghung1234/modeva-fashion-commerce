import type { Metadata } from "next";
import localFont from "next/font/local";
import { Brand } from "@/components/brand";
import { SiteNavigation } from "@/components/site-navigation";
import { StitchFooter } from "@/components/stitch-footer";
import "./globals.css";
import "./stitch.css";

const bodyFont = localFont({ src: "../../designs/design-system/assets/fonts/Raleway-Variable.ttf", weight: "100 900", variable: "--font-body", display: "swap" });
const displayFont = localFont({ src: [
  { path: "../../designs/design-system/assets/fonts/PlayfairDisplay-Variable.ttf", weight: "400 900", style: "normal" },
  { path: "../../designs/design-system/assets/fonts/PlayfairDisplay-Italic-Variable.ttf", weight: "400 900", style: "italic" }
], variable: "--font-editorial", display: "swap" });
const monoFont = localFont({ src: "../../designs/design-system/assets/fonts/SplineSansMono-Variable.ttf", weight: "300 700", variable: "--font-mono", display: "swap", preload: false });

export const metadata: Metadata = {
  title: { default: "MODEVA — Fashion & Everyday", template: "%s | MODEVA" },
  description: "Khám phá thời trang MODEVA: thiết kế dễ mặc, màu sắc dễ phối và cảm hứng cho mỗi ngày.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi" className={`${bodyFont.variable} ${displayFont.variable} ${monoFont.variable}`}><body><a className="skip-link" href="#noi-dung">Đến nội dung chính</a><SiteNavigation brand={<Brand />} /><main id="noi-dung">{children}</main><StitchFooter /></body></html>;
}
