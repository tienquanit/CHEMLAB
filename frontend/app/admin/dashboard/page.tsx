"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { 
  fetchAllStudentProgress, 
  fetchAllUsers,
  fetchAdminQuizzes,
  assignQuizToStudents,
  getAuthToken,
  exportProgress
} from "@/lib/api"
import { 
  Users, 
  BookOpen, 
  Plus, 
  CheckCircle, 
  Clock, 
  BarChart3,
  Search,
  ChevronRight,
  ClipboardList,
  Sparkles,
  Send,
  ShieldAlert,
  ArrowLeft,
  Lock
} from "lucide-react"
import QuizBuilder from "../../chemlab/_components/QuizBuilder"
import QuizGenerator from "../../chemlab/_components/QuizGenerator"
import AssignmentManager from "../../chemlab/_components/AssignmentManager"
import StudentDetailModal from "../_components/StudentDetailModal"
import QuizDetailModal from "../_components/QuizDetailModal"
import { clearAuthToken } from "@/lib/api"

export default function AdminDashboard() {
    const router = useRouter()
    const [adminState, setAdminState] = useState<'loading' | 'authorized' | 'unauthorized'>('loading')
    const [activeTab, setActiveTab] = useState<'progress' | 'quizzes' | 'create'>('progress')
    const [students, setStudents] = useState<any[]>([])
    const [quizzes, setQuizzes] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState("")
    const [showQuizGenerator, setShowQuizGenerator] = useState(false)
    const [selectedStudent, setSelectedStudent] = useState<any>(null)
    const [selectedQuiz, setSelectedQuiz] = useState<any>(null)

    useEffect(() => {
        const token = getAuthToken()
        const role = localStorage.getItem('user_role')
        
        if (!token || role !== 'admin') {
            setAdminState('unauthorized')
            return
        }
        
        setAdminState('authorized')
        loadData()
    }, [])

    const loadData = async () => {
        setLoading(true)
        try {
            const [progressData, quizData] = await Promise.all([
                fetchAllStudentProgress(),
                fetchAdminQuizzes()
            ])
            setStudents(progressData)
            setQuizzes(quizData)
        } catch (err: any) {
            console.error("Failed to load admin data", err)
            if (err?.error === 'Authentication required' || err?.error === 'Access denied. Admin only.' || err?.error === 'Truy cập bị từ chối') {
                setAdminState('unauthorized')
                if (err?.error === 'Authentication required') clearAuthToken()
            }
        } finally {
            setLoading(false)
        }
    }

    const filteredStudents = students.filter(s => 
        s.email.toLowerCase().includes(searchQuery.toLowerCase())
    )

    if (adminState === 'loading') {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="animate-spin w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full" />
            </div>
        )
    }

    if (adminState === 'unauthorized') {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-[2rem] p-12 text-center shadow-2xl border border-slate-100 max-w-xl w-full animate-in fade-in zoom-in duration-500">
                    <div className="relative w-24 h-24 mx-auto mb-8">
                        <div className="absolute inset-0 bg-rose-100 rounded-3xl rotate-6 animate-pulse" />
                        <div className="relative w-full h-full bg-rose-50 rounded-3xl flex items-center justify-center border-2 border-rose-100">
                            <ShieldAlert className="w-12 h-12 text-rose-600" />
                        </div>
                    </div>

                    <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight uppercase italic">
                        TRUY CẬP BỊ TỪ CHỐI
                    </h2>

                    <p className="text-slate-600 mb-10 font-medium leading-relaxed">
                        Khu vực này chỉ dành cho Quản trị viên. Vui lòng đăng nhập với tài khoản có quyền truy cập để tiếp tục.
                    </p>

                    <div className="flex flex-col gap-3">
                        <button 
                            onClick={() => router.push('/login')}
                            className="bg-slate-900 text-white font-black px-8 py-4 rounded-2xl hover:bg-slate-800 hover:scale-[1.02] transition-all shadow-xl active:scale-95 italic flex items-center justify-center gap-3 group"
                        >
                            <Lock className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                            ĐĂNG NHẬP ADMIN
                        </button>
                        <button 
                            onClick={() => router.push('/')}
                            className="px-8 py-4 text-slate-500 font-bold hover:text-slate-900 transition-colors flex items-center justify-center gap-2"
                        >
                            <ArrowLeft className="w-4 h-4" /> Về Trang Chủ
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-8">
                
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
                            <div className="p-2 bg-slate-900 rounded-xl text-white">
                                <BarChart3 className="w-6 h-6" />
                            </div>
                            Quản trị viên
                        </h1>
                        <p className="text-slate-500 font-medium mt-1">Giám sát tiến độ & Điều phối bài kiểm tra</p>
                    </div>

                    <div className="flex bg-white p-1 rounded-lg shadow-sm border border-slate-200">
                        <button 
                            onClick={() => setActiveTab('progress')}
                            className={`px-6 py-2 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'progress' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
                        >
                            <Users className="w-4 h-4" /> TIẾN ĐỘ
                        </button>
                        <button 
                            onClick={() => setActiveTab('quizzes')}
                            className={`px-6 py-2 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'quizzes' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
                        >
                            <ClipboardList className="w-4 h-4" /> ĐỀ THI
                        </button>
                        <button 
                            onClick={() => setActiveTab('create')}
                            className={`px-6 py-2 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'create' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
                        >
                            <Plus className="w-4 h-4" /> TẠO ĐỀ
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="animate-spin w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full" />
                    </div>
                ) : (
                    <div className="space-y-6">
                        {activeTab === 'progress' && (
                            <div className="space-y-6">
                                {/* Search Bar */}
                <div className="flex flex-col md:flex-row gap-4 mb-8">
                    <div className="relative flex-1">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-slate-400" />
                        </div>
                        <input 
                            type="text"
                            placeholder="Tìm kiếm học sinh..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="block w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all shadow-sm"
                        />
                    </div>
                    <button 
                        onClick={async () => {
                            try {
                                const blob = await exportProgress();
                                const url = window.URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = 'tien_do_hoc_sinh.csv';
                                a.click();
                            } catch (err) {
                                alert('Lỗi khi xuất dữ liệu');
                            }
                        }}
                        className="px-6 py-3 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition-all flex items-center gap-2 shadow-sm"
                    >
                        XUẤT DỮ LIỆU (CSV)
                    </button>
                </div>

                                <div className="grid grid-cols-1 gap-4">
                                    {filteredStudents.length > 0 ? filteredStudents.map((student) => (
                                    <div key={student.id} className="bg-white rounded-lg p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all group">
                                        <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-6">
                                            {/* Name & Avatar */}
                                            <div className="md:col-span-4 flex items-center gap-4">
                                                <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-900 font-bold text-lg">
                                                    {student.email[0].toUpperCase()}
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className="font-bold text-slate-900 uppercase tracking-tight truncate">{student.email.split('@')[0]}</h3>
                                                    <p className="text-xs text-slate-500 font-medium truncate">{student.email}</p>
                                                </div>
                                            </div>

                                            {/* Stats */}
                                            <div className="md:col-span-6 flex flex-wrap items-center gap-3">
                                                <div className="w-28 px-3 py-2 bg-slate-50 border border-slate-100 rounded-md">
                                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-0.5">Bài đã giao</p>
                                                    <p className="text-base font-bold text-slate-900 leading-none">{student.assignments.length}</p>
                                                </div>
                                                <div className="w-28 px-3 py-2 bg-slate-50 border border-slate-100 rounded-md">
                                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-0.5">Hoàn thành</p>
                                                    <p className="text-base font-bold text-slate-900 leading-none">
                                                        {student.assignments.filter((a: any) => a.status === 'completed').length}
                                                    </p>
                                                </div>
                                                <div className="w-28 px-3 py-2 bg-slate-50 border border-slate-100 rounded-md">
                                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-0.5">Đã luyện tập</p>
                                                    <p className="text-base font-bold text-slate-900 leading-none">{student.examResults.length}</p>
                                                </div>
                                                <div className="w-28 px-3 py-2 bg-slate-50 border border-slate-100 rounded-md">
                                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-0.5">Trung bình</p>
                                                    <p className="text-base font-bold text-slate-900 leading-none">
                                                        {student.examResults.length > 0 
                                                            ? Math.round(student.examResults.reduce((acc: number, r: any) => acc + r.score, 0) / student.examResults.length)
                                                            : 'N/A'}%
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Action */}
                                            <div className="md:col-span-2 flex justify-end">
                                                <button 
                                                    onClick={() => setSelectedStudent(student)}
                                                    className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2 bg-slate-900 text-white rounded-md text-xs font-bold hover:bg-slate-800 transition-all uppercase whitespace-nowrap"
                                                >
                                                    Chi tiết <ChevronRight className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    )) : (
                                        <div className="bg-white rounded-2xl p-12 text-center border-2 border-dashed border-slate-200">
                                            <p className="text-slate-500 font-bold uppercase tracking-widest">Không tìm thấy học sinh nào</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'quizzes' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {quizzes.map((quiz) => (
                                    <div 
                                        key={quiz.id} 
                                        onClick={() => setSelectedQuiz(quiz)}
                                        className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm flex flex-col hover:border-teal-500 transition-all cursor-pointer group"
                                    >
                                        <div className="p-6">
                                            <div className="flex items-center gap-2 mb-4">
                                                <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded uppercase tracking-widest border border-slate-200">
                                                    {quiz.questions.length} CÂU HỎI
                                                </span>
                                            </div>
                                            <h3 className="text-lg font-bold text-slate-900 mb-2 leading-tight uppercase tracking-tight line-clamp-1">{quiz.title}</h3>
                                            <p className="text-sm text-slate-500 font-medium line-clamp-2">{quiz.description || "Không có mô tả"}</p>
                                        </div>
                                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 mt-auto">
                                            <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-400 mb-2">
                                                <span>Trạng thái:</span>
                                                <span className={quiz.isGlobal ? "text-teal-600" : "text-slate-600"}>
                                                    {quiz.isGlobal ? "TOÀN CẦU" : "RIÊNG TƯ"}
                                                </span>
                                            </div>
                                            <div className="flex flex-col gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                                <div className="flex items-center gap-2">
                                                    <Clock className="w-3 h-3 text-teal-500" />
                                                    TẠO LÚC: {new Date(quiz.createdAt).toLocaleString('vi-VN')}
                                                </div>
                                                {quiz.startTime && (
                                                    <div className="flex items-center gap-2">
                                                        <Clock className="w-3 h-3 text-blue-500" />
                                                        BẮT ĐẦU: {new Date(quiz.startTime).toLocaleString('vi-VN')}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex justify-end mt-4 opacity-0 group-hover:opacity-100 transition-all">
                                                <button className="px-3 py-1.5 bg-slate-900 text-white text-[10px] font-bold rounded-lg uppercase tracking-widest flex items-center gap-2">
                                                    Xem chi tiết <ChevronRight className="w-3 h-3" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}


                        {activeTab === 'create' && (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                    <div className="bg-white rounded-2xl p-8 border-2 border-dashed border-slate-200 shadow-sm transition-all hover:border-teal-500/50 hover:bg-teal-50/10 flex flex-col items-center justify-center text-center group min-h-[300px]">
                                        <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 mb-6">
                                            <Sparkles className="w-8 h-8" />
                                        </div>
                                        <h2 className="text-2xl font-bold text-slate-900 mb-4 uppercase tracking-tight">
                                            Tạo đề tự động
                                        </h2>
                                        <p className="text-slate-500 mb-8 max-w-xs font-medium">Hệ thống sẽ tự động soạn bộ câu hỏi trắc nghiệm dựa trên yêu cầu của bạn.</p>
                                        <button 
                                            onClick={() => setShowQuizGenerator(true)}
                                            className="px-8 py-3 bg-teal-600 text-white font-bold rounded-lg shadow hover:bg-teal-700 transition-all flex items-center gap-2"
                                        >
                                            BẮT ĐẦU NGAY <ChevronRight className="w-5 h-5" />
                                        </button>

                                        {showQuizGenerator && (
                                            <QuizGenerator 
                                                onQuizCreated={loadData} 
                                                reactionTitle="Đề thi hệ thống"
                                                reactionDescription="Hệ thống tự động sinh câu hỏi"
                                                onClose={() => setShowQuizGenerator(false)}
                                            />
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-6">
                                    <div className="bg-white rounded-lg p-6 border border-slate-200">
                                        <h2 className="text-xl font-bold text-slate-900 mb-6 uppercase tracking-tight flex items-center gap-2">
                                            <Plus className="w-5 h-5 text-teal-600" /> Tự soạn đề thi
                                        </h2>
                                        <QuizBuilder onQuizCreated={loadData} />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {selectedStudent && (
                    <StudentDetailModal 
                        student={selectedStudent} 
                        onClose={() => setSelectedStudent(null)} 
                    />
                )}

                {selectedQuiz && (
                    <QuizDetailModal 
                        quiz={selectedQuiz} 
                        onClose={() => setSelectedQuiz(null)} 
                    />
                )}
            </div>
        </div>
    )
}
