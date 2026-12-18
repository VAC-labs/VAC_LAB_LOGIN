import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VAC lab. | 밸류맵감정평가법인",
  description: "Valuemap Appraisal Assistance System",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
