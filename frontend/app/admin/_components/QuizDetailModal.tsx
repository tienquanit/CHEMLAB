"use client"

import { X, HelpCircle, CheckCircle2, AlertCircle, Type, Clock, Globe, Lock } from "lucide-react"

interface QuizDetailModalProps {
    quiz: any
    onClose: () => void
}

export default function QuizDetailModal({ quiz, onClose }: QuizDetailModalProps) {
    if (!quiz) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-8">
            <div 
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300" 
                onClick={onClose}
            />
            
            <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
                    <div className="flex items-center gap-5">
                        <div className="w-16 h-16 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-teal-600/20">
                            <HelpCircle className="w-8 h-8" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest border ${
                                    quiz.isGlobal 
                                        ? 'bg-teal-50 text-teal-600 border-teal-100' 
                                        : 'bg-slate-50 text-slate-500 border-slate-100'
                                }`}>
                                    {quiz.isGlobal ? 'TOÀN CẦU' : 'RIÊNG TƯ'}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-600 border border-blue-100 text-[10px] font-black uppercase tracking-widest">
                                    {quiz.questions.length} CÂU HỎI
                                </span>
                            </div>
                            <h2 className="text-2xl font-bold text-slate-900 uppercase tracking-tight">
                                {quiz.title}
                            </h2>
                            <p className="text-slate-500 font-medium text-sm line-clamp-1">{quiz.description || "Không có mô tả"}</p>
                        </div>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-3 hover:bg-slate-100 rounded-2xl transition-all text-slate-400 hover:text-slate-900"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-50/50">
                    <div className="space-y-6">
                        {quiz.questions.map((q: any, idx: number) => {
                            let options = [];
                            try {
                                options = typeof q.options === 'string' ? JSON.parse(q.options) : q.options;
                            } catch (e) {
                                options = [];
                            }

                            return (
                                <div key={q.id || idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                                    <div className="flex items-start gap-4">
                                        <div className="w-8 h-8 flex-shrink-0 bg-slate-100 rounded-lg flex items-center justify-center font-black text-slate-500 text-sm">
                                            {idx + 1}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[8px] font-black uppercase tracking-widest rounded">
                                                    {q.type === 'multiple_choice' ? 'Trắc nghiệm' : q.type === 'true_false' ? 'Đúng/Sai' : 'Trả lời ngắn'}
                                                </span>
                                                <span className={`px-2 py-0.5 text-[8px] font-black uppercase tracking-widest rounded ${
                                                    q.difficulty === 'hard' ? 'bg-red-50 text-red-500' : q.difficulty === 'medium' ? 'bg-amber-50 text-amber-500' : 'bg-green-50 text-green-500'
                                                }`}>
                                                    {q.difficulty || 'Mức độ trung bình'}
                                                </span>
                                            </div>
                                            <h4 className="text-lg font-bold text-slate-900 leading-snug">
                                                {q.text}
                                            </h4>
                                        </div>
                                    </div>

                                    {/* Options for MC and TF */}
                                    {q.type !== 'short_answer' && options.length > 0 && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-12">
                                            {options.map((option: string, optIdx: number) => {
                                                const isCorrect = optIdx === q.correctAnswerIndex;
                                                const label = q.type === 'multiple_choice' ? String.fromCharCode(65 + optIdx) : (optIdx === 0 ? '✓' : '✗');

                                                return (
                                                    <div 
                                                        key={optIdx} 
                                                        className={`p-3 rounded-xl border flex items-center gap-3 ${
                                                            isCorrect 
                                                                ? 'border-green-500 bg-green-50 text-green-700 shadow-sm' 
                                                                : 'border-slate-100 bg-slate-50 text-slate-500'
                                                        }`}
                                                    >
                                                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs ${
                                                            isCorrect ? 'bg-green-600 text-white' : 'bg-slate-200 text-slate-500'
                                                        }`}>
                                                            {label}
                                                        </div>
                                                        <span className="font-semibold text-sm">{option}</span>
                                                        {isCorrect && <CheckCircle2 className="w-4 h-4 ml-auto" />}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {/* Short Answer Display */}
                                    {q.type === 'short_answer' && (
                                        <div className="pl-12">
                                            <div className="p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center text-white">
                                                    <Type className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-green-600 uppercase tracking-widest">Đáp án đúng</p>
                                                    <p className="font-bold text-green-900">{q.correctAnswerString}</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Explanation */}
                                    {q.explanation && (
                                        <div className="pl-12 pt-2">
                                            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 flex items-start gap-3">
                                                <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                                                <div>
                                                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Giải thích</p>
                                                    <p className="text-sm text-blue-800 font-medium leading-relaxed">{q.explanation}</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 bg-white border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian tạo</span>
                            <div className="flex items-center gap-2 text-slate-600 font-bold text-xs">
                                <Clock className="w-3 h-3 text-teal-500" />
                                {new Date(quiz.createdAt).toLocaleString('vi-VN')}
                            </div>
                        </div>
                        {quiz.startTime && (
                            <div className="flex flex-col border-l border-slate-200 pl-6">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Bắt đầu thi</span>
                                <div className="flex items-center gap-2 text-slate-600 font-bold text-xs">
                                    <Clock className="w-3 h-3 text-blue-500" />
                                    {new Date(quiz.startTime).toLocaleString('vi-VN')}
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={async () => {
                                if (confirm('Bạn có chắc chắn muốn xóa đề thi này không?')) {
                                    try {
                                        const { deleteAdminQuiz } = await import('@/lib/api');
                                        await deleteAdminQuiz(quiz.id);
                                        alert('Đã xóa đề thi thành công');
                                        window.location.reload();
                                    } catch (err) {
                                        alert('Lỗi khi xóa đề thi');
                                    }
                                }
                            }}
                            className="px-6 py-3 bg-red-50 text-red-600 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-red-100 transition-all active:scale-95 border border-red-100"
                        >
                            Xóa đề thi
                        </button>
                        <button 
                            onClick={onClose}
                            className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-800 transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-black/10"
                        >
                            Đóng bản xem trước
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
