import type { Metadata } from "next";
import localFont from "next/font/local";
import { Brand } from "@/components/brand";
import { SiteNavigation } from "@/components/site-navigation";
import { StitchFooter } from "@/components/stitch-footer";
import "./globals.css";
import "./stitch.css";

const bodyFont = localFont({ src: [
  { path: "../../designs/design-system/assets/fonts/BeVietnamPro-Regular.ttf", weight: "400" },
  { path: "../../designs/design-system/assets/fonts/BeVietnamPro-Medium.ttf", weight: "500" },
  { path: "../../designs/design-system/assets/fonts/BeVietnamPro-SemiBold.ttf", weight: "600" }
], variable: "--font-body", display: "swap" });
const displayFont = localFont({ src: [
  { path: "../../designs/design-system/assets/fonts/Lora-Variable.ttf", weight: "400 700", style: "normal" }
], variable: "--font-editorial", display: "swap" });
const monoFont = localFont({ src: "../../designs/design-system/assets/fonts/BeVietnamPro-Regular.ttf", weight: "400", variable: "--font-mono", display: "swap", preload: false });

export const metadata: Metadata = {
  title: { default: "MODEVA — Fashion & Everyday", template: "%s | MODEVA" },
  description: "Khám phá thời trang MODEVA: thiết kế dễ mặc, màu sắc dễ phối và cảm hứng cho mỗi ngày.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi" className={`${bodyFont.variable} ${displayFont.variable} ${monoFont.variable}`}><body><a className="skip-link" href="#noi-dung">Đến nội dung chính</a><SiteNavigation brand={<Brand />} overlayBrand={<Brand inverse />} /><main id="noi-dung">{children}</main><StitchFooter /></body></html>;
}
