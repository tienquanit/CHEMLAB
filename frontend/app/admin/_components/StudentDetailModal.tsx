"use client"

import { X, CheckCircle, Clock, Calendar, BarChart3, ChevronRight } from "lucide-react"

interface StudentDetailModalProps {
    student: any
    onClose: () => void
}

export default function StudentDetailModal({ student, onClose }: StudentDetailModalProps) {
    if (!student) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-8">
            <div 
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300" 
                onClick={onClose}
            />
            
            <div className="relative w-full max-w-4xl bg-white rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
                    <div className="flex items-center gap-5">
                        <div className="w-16 h-16 bg-slate-900 rounded-lg flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-black/10">
                            {student.email[0].toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900 uppercase tracking-tight">
                                {student.email.split('@')[0]}
                            </h2>
                            <p className="text-slate-500 font-medium text-sm">{student.email}</p>
                        </div>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-3 hover:bg-slate-100 rounded-2xl transition-all text-slate-400 hover:text-slate-900"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-8">
                    {/* Stats Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mb-1.5 flex items-center gap-2">
                                <BarChart3 className="w-3 h-3" /> TRUNG BÌNH
                            </p>
                            <p className="text-3xl font-bold text-slate-900">
                                {student.examResults.length > 0 
                                    ? Math.round(student.examResults.reduce((acc: number, r: any) => acc + r.score, 0) / student.examResults.length)
                                    : '0'}%
                            </p>
                        </div>
                        <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mb-1.5 flex items-center gap-2">
                                <Clock className="w-3 h-3 text-blue-500" /> TỔNG GIỜ HỌC
                            </p>
                            <p className="text-3xl font-bold text-slate-900">
                                {(student.studyLogs?.reduce((acc: number, l: any) => acc + l.duration, 0) / 60).toFixed(1)}h
                            </p>
                        </div>
                        <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mb-1.5 flex items-center gap-2">
                                <BarChart3 className="w-3 h-3 text-purple-500" /> ĐÃ LUYỆN TẬP
                            </p>
                            <p className="text-3xl font-bold text-slate-900">{student.examResults.length}</p>
                        </div>
                        <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mb-1.5 flex items-center gap-2">
                                <Calendar className="w-3 h-3 text-teal-500" /> BÀI TẬP
                            </p>
                            <p className="text-3xl font-bold text-slate-900">
                                {student.assignments.filter((a: any) => a.status === 'completed').length}/{student.assignments.length}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Exam Results List */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-bold text-slate-900 uppercase tracking-tight flex items-center gap-2">
                                <BarChart3 className="w-5 h-5 text-teal-600" /> Kết quả thi gần đây
                            </h3>
                            <div className="space-y-3">
                                {student.examResults.length > 0 ? student.examResults.map((result: any, idx: number) => (
                                    <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between group hover:bg-white hover:shadow-md transition-all">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center font-bold text-slate-900">
                                                {result.score}%
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-slate-900 uppercase tracking-tight">
                                                    {result.quiz?.title || `Luyện tập #${student.examResults.length - idx}`}
                                                </p>
                                                <p className="text-[10px] text-slate-400 font-medium">
                                                    {new Date(result.createdAt).toLocaleDateString('vi-VN')}
                                                </p>
                                            </div>
                                        </div>
                                        <div className={`px-2 py-1 rounded-lg text-[8px] font-bold uppercase tracking-widest ${result.score >= 50 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                            {result.score >= 50 ? 'ĐẠT' : 'CHƯA ĐẠT'}
                                        </div>
                                    </div>
                                )) : (
                                    <p className="text-sm text-slate-400 italic py-4">Chưa có kết quả thi nào</p>
                                )}
                            </div>
                        </div>

                        {/* Assignments List */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-bold text-slate-900 uppercase tracking-tight flex items-center gap-2">
                                <Clock className="w-5 h-5 text-teal-600" /> Trạng thái bài tập
                            </h3>
                            <div className="space-y-3">
                                {student.assignments.length > 0 ? student.assignments.map((assignment: any, idx: number) => (
                                    <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between group hover:bg-white hover:shadow-md transition-all">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-xl shadow-sm flex items-center justify-center ${assignment.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
                                                {assignment.status === 'completed' ? <CheckCircle className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-slate-900 uppercase tracking-tight truncate max-w-[150px]">
                                                    {assignment.quiz?.title || "Bài tập không tên"}
                                                </p>
                                                <p className="text-[10px] text-slate-400 font-medium">
                                                    {assignment.completedAt ? `Hoàn thành: ${new Date(assignment.completedAt).toLocaleDateString('vi-VN')}` : 'Đang chờ'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            {assignment.score !== null && (
                                                <p className="text-sm font-bold text-slate-900">{assignment.score}%</p>
                                            )}
                                            <p className={`text-[8px] font-bold uppercase tracking-widest ${assignment.status === 'completed' ? 'text-green-600' : 'text-amber-600'}`}>
                                                {assignment.status === 'completed' ? 'XONG' : 'CHƯA LÀM'}
                                            </p>
                                        </div>
                                    </div>
                                )) : (
                                    <p className="text-sm text-slate-400 italic py-4">Chưa có bài tập nào được giao</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Footer */}
                <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                    <button 
                        onClick={async () => {
                            if (confirm(`Bạn có chắc chắn muốn xóa học sinh ${student.email} và toàn bộ dữ liệu liên quan không?`)) {
                                try {
                                    const { deleteUser } = await import('@/lib/api');
                                    await deleteUser(student.id);
                                    alert('Đã xóa học sinh thành công');
                                    window.location.reload();
                                } catch (err) {
                                    alert('Lỗi khi xóa học sinh');
                                }
                            }
                        }}
                        className="px-6 py-2 bg-red-50 text-red-600 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-red-100 transition-all active:scale-95 border border-red-100"
                    >
                        Xóa học sinh
                    </button>
                    <button 
                        onClick={onClose}
                        className="px-8 py-2 bg-slate-900 text-white rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-slate-800 transition-all active:scale-95"
                    >
                        Đóng cửa sổ
                    </button>
                </div>
            </div>
        </div>
    )
}
