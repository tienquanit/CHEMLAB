"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Beaker, BookOpen, Brain, FlaskConical, Home, Microscope, Menu, X, Info, LayoutDashboard, LogIn, UserPlus, LogOut, User as UserIcon, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { User, clearAuthToken } from "@/lib/api";

const Navbar = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const pathname = usePathname();
    const router = useRouter();
    const [role, setRole] = useState<string | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [mounted, setMounted] = useState(false);

    React.useEffect(() => {
        setMounted(true);
        if (typeof window !== 'undefined') {
            const storedRole = localStorage.getItem('user_role');
            setRole(storedRole);

            const authStatus = localStorage.getItem("isAuthenticated");
            const userData = localStorage.getItem("user");

            if (authStatus === "true" && userData) {
                try {
                    setUser(JSON.parse(userData));
                    setIsAuthenticated(true);
                } catch (error) {
                    console.error("Failed to parse user data:", error);
                }
            } else {
                setUser(null);
                setIsAuthenticated(false);
            }
        }
    }, [pathname]);

    const handleLogout = () => {
        clearAuthToken();
        setUser(null);
        setIsAuthenticated(false);
        setRole(null);
        router.push("/");
    };

    const navLinks = [
        { name: 'Trang Chủ', path: '/chemlab', icon: <Home className="w-4 h-4" /> },
        { name: 'Khám Phá', path: '/chemlab/explore', icon: <FlaskConical className="w-4 h-4" /> },
        { name: 'Mô Phỏng', path: '/chemlab/simulation', icon: <Beaker className="w-4 h-4" /> },
        { name: 'Thi Online', path: '/chemlab/exam', icon: <Brain className="w-4 h-4" /> },
        { name: 'Tiến độ', path: '/chemlab/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { name: 'Góc tự học', path: '/chemlab/periodic-test', icon: <BookOpen className="w-4 h-4" /> },
        { name: 'Giả Kim Thuật', path: '/chemlab/alchemist', icon: <Sparkles className="w-4 h-4 text-purple-500" /> },
        { name: 'Kính Hiển Vi', path: '/chemlab/microscope', icon: <Microscope className="w-4 h-4" /> },
    ];

    if (mounted && role === 'admin') {
        navLinks.push({ name: 'Quản lý', path: '/admin/dashboard', icon: <LayoutDashboard className="w-4 h-4 text-blue-500 font-bold" /> });
    }

    const isActive = (path: string) => {
        if (path === '/chemlab' && pathname === '/chemlab') return true;
        if (path !== '/chemlab' && pathname.startsWith(path)) return true;
        return false;
    };

    return (
        <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 shadow-sm border-b border-gray-100" suppressHydrationWarning>
            <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 lg:h-20 gap-4">
                    
                    {/* Logo Section */}
                    <Link href="/chemlab" className="flex items-center gap-3 shrink-0 group">
                        <div className="w-10 h-10 bg-teal-600 rounded-2xl flex items-center justify-center shadow-lg transform transition group-hover:scale-105 group-hover:rotate-6">
                            <FlaskConical className="w-6 h-6 text-white" />
                        </div>
                        <div className="hidden lg:block">
                            <h2 className="text-lg font-black text-slate-900 tracking-tighter leading-none uppercase italic">ChemLab+</h2>
                            <p className="text-[10px] text-teal-600 font-bold uppercase tracking-widest mt-1">Khoa học 3D</p>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden xl:flex items-center bg-gray-50/50 p-1 rounded-xl border border-gray-100 gap-1 overflow-x-auto no-scrollbar max-w-full">
                        {navLinks.map((link) => {
                            const active = isActive(link.path);
                            return (
                                <Link
                                    key={link.name}
                                    href={link.path}
                                    className={`relative flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-black transition-all duration-300 whitespace-nowrap z-10 ${active
                                        ? 'text-teal-600'
                                        : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
                                        }`}
                                >
                                    {link.icon}
                                    <span>{link.name}</span>
                                    {active && (
                                        <div className="absolute inset-0 bg-white rounded-lg shadow-sm -z-10 animate-in fade-in zoom-in duration-300" />
                                    )}
                                </Link>
                            )
                        })}
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="md:hidden flex items-center gap-4">
                        {isAuthenticated && user ? (
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center text-white">
                                    <UserIcon className="w-4 h-4" />
                                </div>
                            </div>
                        ) : null}
                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="text-gray-600 hover:text-teal-600 focus:outline-none transition-colors duration-300"
                        >
                            {isMobileMenuOpen ? (
                                <X className="w-6 h-6" />
                            ) : (
                                <Menu className="w-6 h-6" />
                            )}
                        </button>
                    </div>

                    {/* Desktop Auth Section */}
                    <div className="hidden md:flex items-center gap-4 shrink-0">
                        {isAuthenticated && user ? (
                            <div className="flex items-center gap-3">
                                <div className="text-left">
                                    <p className="text-xs font-bold text-slate-900 uppercase tracking-tight truncate max-w-[120px]">
                                        {user.email?.split('@')[0]}
                                    </p>
                                    <p className="text-[10px] text-teal-600 font-bold uppercase tracking-widest leading-none">
                                        {role === 'admin' ? 'Giảng Viên' : 'Học Sinh'}
                                    </p>
                                </div>
                                <button 
                                    onClick={handleLogout}
                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                    title="Đăng xuất"
                                >
                                    <LogOut className="w-5 h-5" />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link 
                                    href="/login" 
                                    className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-teal-600 transition-all uppercase tracking-wider"
                                >
                                    Đăng nhập
                                </Link>
                                <Link 
                                    href="/register" 
                                    className="px-5 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition-all shadow-sm uppercase tracking-wider"
                                >
                                    Đăng ký
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Mobile Navigation */}
            <div
                className={`md:hidden absolute top-16 left-0 w-full bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-lg transition-all duration-300 ease-in-out origin-top ${isMobileMenuOpen ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-0 h-0 overflow-hidden'
                    }`}
            >
                <div className="px-4 pt-2 pb-6 space-y-2">
                    {navLinks.map((link) => {
                        const active = isActive(link.path);
                        return (
                            <Link
                                key={link.name}
                                href={link.path}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg font-bold transition-all duration-300 ${active
                                    ? 'text-white bg-slate-900 shadow-sm'
                                    : 'text-gray-600 hover:text-teal-600 hover:bg-teal-50'
                                    }`}
                            >
                                <div className={`p-2 rounded-lg ${active ? 'bg-white/20' : 'bg-gray-100'}`}>
                                    {link.icon}
                                </div>
                                <span>{link.name}</span>
                            </Link>
                        )
                    })}

                    {/* Mobile Auth Section */}
                    <div className="pt-4 mt-4 border-t border-gray-100">
                        {isAuthenticated && user ? (
                            <div className="flex flex-col gap-3 px-4">
                                <div className="flex items-center gap-3 py-2">
                                    <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center text-white">
                                        <UserIcon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-900 uppercase">{user.email?.split('@')[0]}</p>
                                        <p className="text-[10px] text-teal-600 font-bold uppercase tracking-widest">
                                            {role === 'admin' ? 'Giảng Viên' : 'Học Sinh'}
                                        </p>
                                    </div>
                                </div>
                                <button 
                                    onClick={handleLogout}
                                    className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-red-500 hover:bg-red-50 transition-all"
                                >
                                    <LogOut className="w-5 h-5" />
                                    <span>Đăng xuất</span>
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-2 px-4">
                                <Link 
                                    href="/login" 
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-gray-600 hover:text-teal-600 hover:bg-teal-50 transition-all"
                                >
                                    <LogIn className="w-5 h-5" />
                                    <span>Đăng nhập</span>
                                </Link>
                                <Link 
                                    href="/register" 
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="flex items-center gap-3 px-4 py-3 rounded-lg font-bold bg-slate-900 text-white shadow-sm"
                                >
                                    <UserPlus className="w-5 h-5" />
                                    <span>Đăng ký</span>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
