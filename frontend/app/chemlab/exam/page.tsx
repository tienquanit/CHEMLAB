"use client"

import { useState, useEffect } from "react"
import { Question } from "./mock-data"
// import ExamTaking from "./_components/ExamTaking"
import ExamTaking from "./_components/ExamTaking"
import ExamResults from "./_components/ExamResults"
import { useSearchParams } from "next/navigation"
import { ClipboardList, Clock, AlertCircle, Lock, BookOpen, Sparkles } from "lucide-react"
import Link from "next/link"
import { fetchStudentProgress, getAuthToken, clearAuthToken } from "@/lib/api"
import StudentAssignments from "../_components/StudentAssignments"

export default function ExamPage() {
  const searchParams = useSearchParams()
  const quizId = searchParams.get('quizId')
  const assignmentId = searchParams.get('assignmentId')

  const [examState, setExamState] = useState<'config' | 'taking' | 'results' | 'waiting' | 'closed' | 'unauthorized'>('config')
  const [questions, setQuestions] = useState<Question[]>([])
  const [quizMetadata, setQuizMetadata] = useState<any>(null)
  const [timeLimit, setTimeLimit] = useState<number>(0)
  const [role, setRole] = useState<string | null>(null)
  
  // State for results
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({})
  const [timeUsed, setTimeUsed] = useState<number>(0)
  const [currentAssignmentId, setCurrentAssignmentId] = useState<string | null>(null)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [assignments, setAssignments] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
    if (typeof window !== 'undefined') {
      const token = getAuthToken()
      if (token) {
        setRole(localStorage.getItem('user_role'))
      } else {
        setExamState('unauthorized')
      }
    }
  }, [])

  useEffect(() => {
    if (mounted) {
      if (quizId) {
        handleLoadQuiz(quizId, assignmentId)
      } else {
        loadAssignments()
      }
    }
  }, [quizId, mounted])

  const loadAssignments = async () => {
    if (typeof window !== 'undefined' && !getAuthToken()) {
      setExamState('unauthorized')
      return
    }

    setLoading(true)
    try {
      const data = await fetchStudentProgress()
      setAssignments(data.assignments || [])
    } catch (err: any) {
      console.error("Failed to load assignments:", err)
      if (err?.error === 'Authentication required' || err?.error === 'Please authenticate') {
        // If the backend rejects the token, we should clear it and show unauthorized
        if (typeof window !== 'undefined') {
          clearAuthToken()
        }
        setExamState('unauthorized')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleLoadQuiz = async (qId: string, aId: string | null) => {
    try {
      const token = getAuthToken()
      const response = await fetch(`${process.env.NEXT_PUBLIC_CHEMLAB_API_URL?.replace('/ai', '') || 'http://localhost:4005/api'}/chemlab/questions?quizId=${qId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.status === 401) {
        setExamState('unauthorized')
        return
      }

      const data = await response.json()
      
      const quiz = data.quiz
      const questionsData = data.questions
      
      setQuizMetadata(quiz)
      setQuestions(questionsData)
      setTimeLimit(20 * 60) // Default 20 mins for assigned quiz
      setCurrentAssignmentId(aId)

      // Check timing
      if (quiz.startTime || quiz.endTime) {
        const now = new Date()
        const start = quiz.startTime ? new Date(quiz.startTime) : null
        const end = quiz.endTime ? new Date(quiz.endTime) : null

        if (start && now < start) {
          setExamState('waiting')
          return
        }
        if (end && now > end) {
          setExamState('closed')
          return
        }
      }

      setExamState('taking')
    } catch (error) {
      console.error("Failed to load assigned quiz:", error)
    }
  }


  const handleFinishExam = async (answers: Record<string, number>, timeTakenSeconds: number) => {
    setUserAnswers(answers)
    setTimeUsed(timeTakenSeconds)
    setExamState('results')

    setIsSubmitting(true)
    try {
      const token = getAuthToken()
      // Fix: Ensure apiUrl includes /api
      const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4005'
      const apiUrl = base.endsWith('/api') ? base : `${base}/api`
      
      // Calculate score
      let correct = 0
      questions.forEach(q => {
        const ua = String(answers[q.id] || '').toLowerCase().trim()
        const ca = String(q.correctAnswer || q.correctAnswerString || '').toLowerCase().trim()
        
        if (q.type === 'short_answer') {
          if (ua === ca && ca !== '') correct++
        } else {
          if (answers[q.id] === q.correctAnswerIndex) correct++
        }
      })
      const scorePercentage = Math.round((correct / questions.length) * 100)

      if (assignmentId || currentAssignmentId) {
        await fetch(`${apiUrl}/assignments/submit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ 
            assignmentId: assignmentId || currentAssignmentId, 
            score: scorePercentage,
            answers: JSON.stringify(answers),
            timeTaken: timeTakenSeconds // Normalized field name
          })
        })
      } else {
        await fetch(`${apiUrl}/chemlab/results`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ 
            score: scorePercentage,
            totalQuestions: questions.length,
            timeTaken: timeTakenSeconds,
            answers: answers
          })
        })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRetake = () => {
    setExamState('config')
  }

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Hệ Thống Thi Trắc Nghiệm</h1>
        <p className="text-muted-foreground mt-2">
          Kiểm tra kiến thức hóa học của bạn với các bài thi trắc nghiệm được chấm điểm tự động.
        </p>
      </div>

      {examState === 'config' && (
        <div className="max-w-4xl mx-auto">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full" />
            </div>
          ) : (
            <StudentAssignments assignments={assignments} />
          )}
        </div>
      )}

      {examState === 'unauthorized' && (
        <div className="bg-white rounded-3xl p-12 text-center shadow-2xl border border-slate-100 max-w-2xl mx-auto animate-in fade-in zoom-in duration-500">
          <div className="w-24 h-24 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-8 relative">
            <Lock className="w-12 h-12 text-rose-600" />
            <div className="absolute -top-1 -right-1 w-6 h-6 bg-rose-600 rounded-full flex items-center justify-center border-4 border-white">
              <div className="w-1.5 h-1.5 bg-white rounded-full" />
            </div>
          </div>
          
          <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight uppercase italic">
            YÊU CẦU ĐĂNG NHẬP
          </h2>
          
          <p className="text-slate-600 mb-10 font-medium leading-relaxed max-w-md mx-auto">
            Vui lòng đăng nhập hoặc đăng ký tài khoản để có thể tham gia các bài thi trắc nghiệm trên hệ thống.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link 
              href="/login" 
              className="bg-teal-600 text-white font-black px-10 py-4 rounded-2xl hover:bg-teal-700 hover:scale-105 transition-all shadow-lg active:scale-95 italic text-lg"
            >
              ĐĂNG NHẬP NGAY
            </Link>
            <Link 
              href="/" 
              className="bg-slate-100 text-slate-600 font-bold px-10 py-4 rounded-2xl hover:bg-slate-200 transition-all text-lg"
            >
              VỀ TRANG CHỦ
            </Link>
          </div>
          
          <p className="mt-8 text-slate-400 text-sm font-medium">
            Chưa có tài khoản? <Link href="/register" className="text-teal-600 hover:underline font-bold">Đăng ký tại đây</Link>
          </p>
        </div>
      )}

      {examState === 'waiting' && (
        <div className="bg-white rounded-2xl p-12 text-center shadow-2xl border border-slate-100 max-w-2xl mx-auto animate-in zoom-in duration-300">
          <div className="w-24 h-24 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse">
            <Clock className="w-12 h-12 text-teal-600" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-4 italic uppercase tracking-tighter">BÀI THI CHƯA BẮT ĐẦU</h2>
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-8">
            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mb-2">Bắt đầu lúc:</p>
            <p className="text-2xl font-black text-teal-600 italic">
              {new Date(quizMetadata?.startTime).toLocaleString('vi-VN')}
            </p>
          </div>
          <p className="text-slate-600 mb-8 font-medium italic">
            Vui lòng đợi đến đúng thời gian quy định. Đừng quên chuẩn bị bút và giấy nháp nhé!
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/chemlab/dashboard" className="px-6 py-3 text-slate-500 font-bold hover:text-slate-900 transition-colors">
              Quay lại
            </Link>
          </div>
        </div>
      )}

      {examState === 'closed' && (
        <div className="bg-white rounded-2xl p-12 text-center shadow-xl border border-slate-100 max-w-2xl mx-auto">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-10 h-10 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-4 italic uppercase">PHẦN THI ĐÃ KẾT THÚC</h2>
          <p className="text-slate-600 mb-8 font-medium">
            Thời gian làm bài cho nội dung này đã hết hạn vào lúc {new Date(quizMetadata?.endTime).toLocaleString('vi-VN')}.
          </p>
          <Link 
            href="/chemlab/dashboard" 
            className="inline-flex items-center gap-2 bg-slate-900 text-white font-black px-8 py-4 rounded-xl hover:bg-slate-800 transition-all italic"
          >
            Quay về trang chủ
          </Link>
        </div>
      )}

      {examState === 'taking' && (
        <ExamTaking 
          questions={questions}
          timeLimitSeconds={timeLimit}
          onFinish={handleFinishExam}
        />
      )}

      {examState === 'results' && (
        <ExamResults 
          questions={questions}
          userAnswers={userAnswers}
          timeUsedSeconds={timeUsed}
          onRetake={handleRetake}
          assignmentId={currentAssignmentId}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  )
}
