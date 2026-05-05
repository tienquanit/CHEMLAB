import React from 'react';
import { LayoutDashboard, Clock, Smile, Brain, Eye, ShieldCheck, Lock, Box, GraduationCap, Cpu, Layers } from 'lucide-react';

export default function PosterPage() {
    return (
        /* Container maintaining 1:3 aspect ratio sentiment */
        <div className="min-h-screen bg-black flex justify-center py-8">
            <div className="relative w-full max-w-[500px] aspect-[1/3] min-h-[1500px] bg-slate-900 overflow-hidden shadow-2xl flex flex-col">

                {/* Background Image */}
                <div
                    className="absolute inset-0 z-0 bg-cover bg-center opacity-80"
                    style={{ backgroundImage: "url('/poster-bg.jpg')" }}
                ></div>

                {/* Dark Overlay Gradient to ensure text readability */}
                <div className="absolute inset-0 z-0 bg-gradient-to-b from-slate-950/80 via-slate-900/60 to-slate-950/90 mix-blend-multiply"></div>

                {/* Content Container */}
                <div className="relative z-10 flex flex-col h-full p-6 gap-4 font-sans text-white">

                    {/* --- HEADER --- */}
                    <div className="text-center mb-2">
                        <h3 className="text-xs font-bold tracking-[0.2em] text-cyan-200 uppercase mb-1">Chương 3. Đánh giá và Phân tích Hiệu quả</h3>
                        <h1 className="text-2xl font-black uppercase leading-tight bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(34,211,238,0.5)]">
                            Báo cáo Kết quả & <br /> Phân tích Hiệu quả <br /> Dự án Visionary Edu
                        </h1>
                        <p className="text-[10px] text-slate-300 mt-2 font-medium">
                            Đề tài: Xây dựng phòng thí nghiệm hóa học ảo 3D tương tác cho học sinh THPT
                        </p>
                        <div className="h-px w-24 bg-gradient-to-r from-transparent via-cyan-500 to-transparent mx-auto mt-4"></div>
                    </div>

                    {/* --- SECTION 3.1 --- */}
                    <div className="bg-slate-900/40 backdrop-blur-md rounded-xl border border-cyan-500/30 overflow-hidden flex-shrink-0">
                        <div className="bg-gradient-to-r from-cyan-900/80 to-slate-900/80 p-3 flex items-center gap-3 border-b border-cyan-500/20">
                            <LayoutDashboard className="text-cyan-400 w-6 h-6" />
                            <h2 className="text-sm font-bold text-white uppercase tracking-wider">3.1. Thu thập phản hồi người dùng</h2>
                        </div>
                        <div className="p-4 space-y-4">
                            <div className="flex gap-3 items-start">
                                <div className="bg-slate-800 p-1.5 rounded-full border border-slate-600">
                                    <Smile className="text-emerald-400 w-4 h-4" />
                                </div>
                                <p className="text-xs text-slate-200 leading-relaxed">
                                    <span className="text-emerald-400 font-bold text-base">98% HÀI LÒNG</span> <br />
                                    với độ chính xác định dạng giáo án.
                                </p>
                            </div>
                            <div className="flex gap-3 items-start">
                                <div className="bg-slate-800 p-1.5 rounded-full border border-slate-600">
                                    <Clock className="text-emerald-400 w-4 h-4" />
                                </div>
                                <p className="text-xs text-slate-200 leading-relaxed">
                                    <span className="text-emerald-400 font-bold text-base">92% TIẾT KIỆM TỐI THIỂU 2 GIỜ</span> <br />
                                    làm việc mỗi ngày nhờ tính năng tạo Slide.
                                </p>
                            </div>
                            <div className="flex gap-3 items-start">
                                <div className="bg-slate-800 p-1.5 rounded-full border border-slate-600">
                                    <Smile className="text-emerald-400 w-4 h-4" />
                                </div>
                                <p className="text-xs text-slate-200 leading-relaxed">
                                    <span className="text-emerald-400 font-bold text-base">85% HỌC SINH HỨNG THÚ HƠN</span> <br />
                                    khi nhìn cấu trúc 3D (H2O, NH3) thay vì hình 2D phẳng.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* --- SECTION 3.2 --- */}
                    <div className="bg-slate-900/40 backdrop-blur-md rounded-xl border border-emerald-500/30 overflow-hidden flex-shrink-0">
                        <div className="bg-gradient-to-r from-emerald-900/80 to-slate-900/80 p-3 flex items-center gap-3 border-b border-emerald-500/20">
                            <Brain className="text-emerald-400 w-6 h-6" />
                            <h2 className="text-sm font-bold text-white uppercase tracking-wider">3.2. Đo lường hiệu quả học tập</h2>
                        </div>
                        <div className="p-4 space-y-4">
                            <div className="flex gap-3 items-center">
                                <div className="bg-emerald-500/10 p-2 rounded-full">
                                    <Brain className="text-emerald-300 w-8 h-8" />
                                </div>
                                <p className="text-xs text-slate-200 leading-relaxed">
                                    <span className="text-emerald-300 font-bold text-sm block mb-0.5">TỶ LỆ HIỂU ĐÚNG</span>
                                    cơ chế phản ứng tăng từ <span className="font-bold">60%</span> lên <span className="text-white font-bold text-base">85%</span>.
                                </p>
                            </div>
                            <div className="flex gap-3 items-center">
                                <div className="bg-emerald-500/10 p-2 rounded-full">
                                    <Eye className="text-emerald-300 w-8 h-8" />
                                </div>
                                <p className="text-xs text-slate-200 leading-relaxed">
                                    <span className="text-emerald-300 font-bold text-sm block mb-0.5">KHẢ NĂNG GHI NHỚ</span>
                                    tên gọi và đặc điểm lý hóa tăng đáng kể nhờ <span className="text-white font-bold text-sm">HIỆU ỨNG THỊ GIÁC</span> (Visual Impact).
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* --- SECTION 3.3 --- */}
                    <div className="bg-slate-900/40 backdrop-blur-md rounded-xl border border-blue-500/30 overflow-hidden flex-shrink-0">
                        <div className="bg-gradient-to-r from-blue-900/80 to-slate-900/80 p-3 flex items-center gap-3 border-b border-blue-500/20">
                            <ShieldCheck className="text-blue-400 w-6 h-6" />
                            <h2 className="text-sm font-bold text-white uppercase tracking-wider">3.3. Tính ổn định, mở rộng & bảo mật</h2>
                        </div>
                        <div className="p-4 grid grid-cols-1 gap-3">
                            <div className="bg-slate-800/60 p-3 rounded border border-slate-700/60 flex gap-3">
                                <Cpu className="text-blue-400 w-5 h-5 mt-1" />
                                <div>
                                    <h4 className="text-blue-300 font-bold text-xs uppercase mb-1">Tính ổn định</h4>
                                    <p className="text-[10px] text-slate-300">PM2 tự động khởi động lại, đảm bảo <span className="text-white font-bold">99.9% UPTIME</span>, vận hành 24/7.</p>
                                </div>
                            </div>
                            <div className="bg-slate-800/60 p-3 rounded border border-slate-700/60 flex gap-3">
                                <Lock className="text-blue-400 w-5 h-5 mt-1" />
                                <div>
                                    <h4 className="text-blue-300 font-bold text-xs uppercase mb-1">Bảo mật</h4>
                                    <p className="text-[10px] text-slate-300">Cơ chế <span className="text-white font-bold">JWT ROTATION</span> và mã hóa API Keys qua biến môi trường.</p>
                                </div>
                            </div>
                            <div className="bg-slate-800/60 p-3 rounded border border-slate-700/60 flex gap-3">
                                <Box className="text-blue-400 w-5 h-5 mt-1" />
                                <div>
                                    <h4 className="text-blue-300 font-bold text-xs uppercase mb-1">Khả năng mở rộng</h4>
                                    <p className="text-[10px] text-slate-300">Kiến trúc <span className="text-white font-bold">MODULAR</span> tích hợp AI mới (GPT-4o) và hướng tới WEBXR.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* --- CONCLUSION --- */}
                    <div className="mt-auto bg-gradient-to-r from-teal-900/80 to-slate-900/80 backdrop-blur-md rounded-xl border border-teal-500/30 p-4 flex gap-4 items-center shadow-[0_0_20px_rgba(45,212,191,0.1)]">
                        <div className="shrink-0 bg-teal-500/20 p-3 rounded-full border border-teal-500/40">
                            <GraduationCap className="text-teal-300 w-8 h-8" />
                        </div>
                        <div>
                            <h3 className="text-sm font-black text-teal-300 uppercase mb-2">Kết Luận Tổng Quan</h3>
                            <p className="text-[11px] text-slate-200 leading-relaxed text-justify">
                                Dự án chứng minh sự kết hợp AI & WebGL 3D là bước tiến <span className="text-teal-300 font-bold uppercase">ĐỘT PHÁ</span> về tư duy chuyển đổi số.
                                Hệ thống <span className="text-white font-bold">GIẢI PHÓNG SỨC LAO ĐỘNG</span> cho giáo viên, <span className="text-teal-300 font-bold uppercase">CÁ NHÂN HÓA</span> việc học.
                                Mang lại <span className="text-white font-bold uppercase">GIÁ TRỊ THỰC TIỄN</span> to lớn,  nâng cao chất lượng dạy và học <span className="text-teal-300 font-bold uppercase">BỀN VỮNG</span> và <span className="text-teal-300 font-bold uppercase">NHÂN VĂN</span>.
                            </p>
                        </div>
                    </div>

                    {/* --- FOOTER --- */}
                    <div className="text-center py-4 border-t border-slate-800/50 mt-2">
                        <p className="text-[10px] font-medium tracking-[0.2em] text-slate-500 uppercase flex items-center justify-center gap-2">
                            <Layers size={10} />
                            Nền tảng cho tương lai giáo dục số Việt Nam
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
}
