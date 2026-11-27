import { Tajawal } from "next/font/google";
import "./globals.css";

const tajawal = Tajawal({
  subsets: ["arabic"],
  weight: ["400", "700", "900"],
  display: "swap",
});

export const metadata = {
  title: "إمبراطورية الـ 320 | منصة الثانوية العامة 2026",
  description: "خطة الإنقاذ الذكية للثانوية العامة النظام الجديد 2026 (5 مواد - 320 درجة) لجميع الشعب.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={tajawal.className}>{children}</body>
    </html>
  );
}
