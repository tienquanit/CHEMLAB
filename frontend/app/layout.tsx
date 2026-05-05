import type React from "react"
import type { Metadata } from "next"
import { Inter, Poppins } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const inter = Inter({
  subsets: ["latin", "vietnamese", "latin-ext"],
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-inter",
  display: "swap",
})

const poppins = Poppins({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-poppins",
  display: "swap",
})

export const metadata: Metadata = {
  title: "ChemLab 3D - Khám Phá Hóa Học",
  description: "Hệ thống mô phỏng thí nghiệm hóa học 3D, học tập và rèn luyện kỹ năng hóa học trực tuyến.",
  generator: "v0.app",
}

import Header from "@/components/header"
import { CartProvider } from "@/context/cart-context"

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className={`${inter.variable} ${poppins.variable} font-sans antialiased`} suppressHydrationWarning>
        <CartProvider>
          <Header />
          {children}
        </CartProvider>
        <Analytics />
      </body>
    </html>
  )
}
