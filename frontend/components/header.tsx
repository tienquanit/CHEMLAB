"use client"

import { useState, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { User } from "@/lib/api"
import { useCart } from "@/context/cart-context"
import { motion } from "framer-motion"
import { 
  ShoppingCart, 
  Home, 
  FlaskConical, 
  Beaker, 
  Brain, 
  LayoutDashboard, 
  Microscope, 
  LogIn, 
  UserPlus,
  LogOut,
  ChevronRight,
  Sparkles
} from "lucide-react"

export default function Header() {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<User | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const { items } = useCart()

  useEffect(() => {
    const authStatus = localStorage.getItem("isAuthenticated")
    const userData = localStorage.getItem("user")

    if (authStatus === "true" && userData) {
      try {
        setUser(JSON.parse(userData))
        setIsAuthenticated(true)
      } catch (error) {
        console.error("Failed to parse user data:", error)
      }
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem("user")
    localStorage.removeItem("isAuthenticated")
    setUser(null)
    setIsAuthenticated(false)
    router.push("/")
  }

  const chemlabLinks = [
    { name: 'Khám Phá', path: '/chemlab/explore', icon: <FlaskConical className="w-4 h-4" /> },
    { name: 'Mô Phỏng', path: '/chemlab/simulation', icon: <Beaker className="w-4 h-4" /> },
    { name: 'Giả Kim Thuật', path: '/chemlab/alchemist', icon: <Sparkles className="w-4 h-4 text-purple-500" /> },
    { name: 'Thi Online', path: '/chemlab/exam', icon: <Brain className="w-4 h-4" /> },
    { name: 'Tiến độ', path: '/chemlab/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { name: 'Kính Hiển Vi', path: '/chemlab/microscope', icon: <Microscope className="w-4 h-4" /> },
  ]

  const isActive = (path: string) => {
    if (path === '/chemlab') return pathname === '/chemlab'
    return pathname.startsWith(path)
  }

  if (pathname.startsWith('/chemlab')) return null;

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 shrink-0 group">
            <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg transform transition group-hover:scale-105 group-hover:rotate-6">
              <FlaskConical className="w-6 h-6 text-white" />
            </div>
            <div className="hidden lg:block">
              <h2 className="text-lg font-black text-slate-900 tracking-tighter leading-none uppercase">ChemLab+</h2>
              <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest mt-1">Phòng Thí Nghiệm Ảo 3D</p>
            </div>
          </Link>

          {/* Navigation - Chemlab Focused */}
          <nav className="hidden md:flex items-center bg-slate-100/50 p-1.5 rounded-2xl border border-slate-200/40 relative">
            <div className="flex items-center gap-1">
              {chemlabLinks.map((link) => {
                const active = isActive(link.path)
                return (
                  <Link
                    key={link.name}
                    href={link.path}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-black transition-all whitespace-nowrap relative z-10 ${active
                      ? 'text-blue-600'
                      : 'text-slate-500 hover:text-slate-900'
                     }`}
                  >
                    {link.icon}
                    <span>{link.name}</span>
                    {active && (
                      <motion.div layoutId="nav-pill" className="absolute inset-0 bg-white rounded-xl shadow-sm -z-10" />
                    )}
                  </Link>
                )
              })}
            </div>
          </nav>

          {/* Right Section */}
          <div className="flex items-center gap-4">
            {isAuthenticated && user ? (
              <div className="hidden sm:flex items-center gap-3">
                <div className="text-right">
                  <p className="text-xs font-black text-slate-900 uppercase tracking-tighter">{user.email?.split('@')[0]}</p>
                  <p className="text-[9px] text-blue-600 font-bold uppercase tracking-widest">
                    {user.role === 'admin' ? 'Giảng Viên' : 'Học Sinh'}
                  </p>
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link href="/login" className="px-4 py-2 text-xs font-black text-slate-500 hover:text-slate-900 transition-all">
                  ĐĂNG NHẬP
                </Link>
                <Link href="/register" className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-black hover:bg-slate-800 transition-all shadow-md">
                  ĐĂNG KÝ
                </Link>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  )
}
