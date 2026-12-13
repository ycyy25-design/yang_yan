import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "在线客服｜服务咨询",
  description: "支持文字与语音咨询的在线客服工具。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
