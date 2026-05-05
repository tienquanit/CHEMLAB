"use client"

import { useState, useEffect, useRef } from "react"
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Trophy, 
  RotateCcw, 
  Sparkles, 
  Brain, 
  AlertCircle, 
  Quote, 
  ChevronRight,
  LayoutDashboard
} from "lucide-react"
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { Question } from "../mock-data"
import { getAuthToken } from "@/lib/api"

interface ExamResultsProps {
  questions: Question[]
  userAnswers: Record<string, any>
  timeUsedSeconds: number
  onRetake: () => void
  assignmentId?: string | null
  isSubmitting?: boolean
}

export default function ExamResults({ 
  questions, 
  userAnswers, 
  timeUsedSeconds, 
  onRetake, 
  assignmentId,
  isSubmitting = false
}: ExamResultsProps) {
  const submittedRef = useRef(false)
  const [aiFeedback, setAiFeedback] = useState<string | null>(null)
  const [loadingFeedback, setLoadingFeedback] = useState(false)
  const [feedbackError, setFeedbackError] = useState<string | null>(null)

  // Calculate score
  let correctAnswers = 0
  questions.forEach(q => {
    const userAnswer = String(userAnswers[q.id] || '').toLowerCase().trim()
    const correctAnswer = String(q.correctAnswer || q.correctAnswerString || '').toLowerCase().trim()
    
    if (q.type === 'short_answer') {
      if (userAnswer === correctAnswer && correctAnswer !== '') {
        correctAnswers++
      }
    } else {
      if (userAnswers[q.id] === q.correctAnswerIndex) {
        correctAnswers++
      }
    }
  })

  const scorePercentage = Math.round((correctAnswers / questions.length) * 100)

  // Fetch AI Feedback
  const fetchAiFeedback = async () => {
    setLoadingFeedback(true)
    setFeedbackError(null)
    try {
      const token = getAuthToken()
      const apiUrl = process.env.NEXT_PUBLIC_CHEMLAB_API_URL || 'http://localhost:4005/api/ai'
      
      const response = await fetch(`${apiUrl}/generate-feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          questions,
          userAnswers,
          score: scorePercentage,
          totalQuestions: questions.length,
          quizTitle: questions[0]?.quiz?.title || "Bài luyện tập",
          timeUsedSeconds
        })
      })

      const data = await response.json()
      if (data.success) {
        setAiFeedback(data.feedback)
      } else {
        setFeedbackError(data.error || "Không thể tải phản hồi hệ thống")
      }
    } catch (error) {
      console.error("Error fetching feedback:", error)
      setFeedbackError("Lỗi kết nối đến máy chủ phân tích")
    } finally {
      setLoadingFeedback(false)
    }
  }

  useEffect(() => {
    // Result submission is now handled by the parent (ExamPage) 
    // to ensure it only happens exactly once when the exam finishes.
    fetchAiFeedback()
  }, [assignmentId, scorePercentage])
  
  // Format time (MM:SS)
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m} phút ${s} giây`
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      {/* Header Score Card */}
      <Card className="overflow-hidden border-none shadow-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white relative">
        {isSubmitting && (
          <div className="absolute inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in duration-300">
            <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mb-4 shadow-[0_0_20px_rgba(20,184,166,0.3)]" />
            <div className="flex flex-col items-center">
              <p className="text-teal-400 font-black italic uppercase tracking-[0.2em] text-sm animate-pulse mb-2">Đang lưu kết quả...</p>
              <div className="flex gap-1">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <CardContent className="p-8 md:p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl -ml-20 -mb-20"></div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
            <div className="text-center md:text-left space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-black uppercase tracking-widest border border-blue-500/30">
                <Trophy className="w-3.5 h-3.5" /> Kết quả bài thi
              </div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tighter">
                {scorePercentage >= 90 ? '🌈 Xuất sắc!' : scorePercentage >= 70 ? '👏 Tuyệt vời!' : scorePercentage >= 50 ? '💪 Làm tốt lắm!' : '📚 Cần cố gắng!'}
              </h1>
              <p className="text-slate-400 text-lg max-w-md">
                Bạn đã hoàn thành bài thi với độ chính xác <b>{scorePercentage}%</b>.
              </p>
            </div>

            <div className="relative group">
              <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-2xl group-hover:bg-blue-500/30 transition-all duration-500"></div>
              <div className="relative w-44 h-44 rounded-full border-8 border-slate-700/50 flex flex-col items-center justify-center p-4 bg-slate-800/50 backdrop-blur-sm">
                <span className="text-6xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-400">
                  {correctAnswers}
                </span>
                <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                  / {questions.length} câu
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
            <div className="bg-slate-800/80 backdrop-blur p-4 rounded-2xl border border-slate-700/50">
              <div className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1 flex items-center gap-2">
                <Clock className="w-3 h-3" /> Thời gian
              </div>
              <div className="text-xl font-black">{formatTime(timeUsedSeconds)}</div>
            </div>
            <div className="bg-slate-800/80 backdrop-blur p-4 rounded-2xl border border-slate-700/50">
              <div className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1 flex items-center gap-2">
                <CheckCircle2 className="w-3 h-3 text-green-500" /> Đúng
              </div>
              <div className="text-xl font-black text-green-400">{correctAnswers} câu</div>
            </div>
            <div className="bg-slate-800/80 backdrop-blur p-4 rounded-2xl border border-slate-700/50">
              <div className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1 flex items-center gap-2">
                <XCircle className="w-3 h-3 text-red-500" /> Sai
              </div>
              <div className="text-xl font-black text-red-400">{questions.length - correctAnswers} câu</div>
            </div>
            <div className="bg-blue-600/20 backdrop-blur p-4 rounded-2xl border border-blue-500/30">
              <div className="text-blue-400 text-[9px] font-black uppercase tracking-widest mb-1 flex items-center gap-2">
                <Sparkles className="w-3 h-3" /> Tốc độ
              </div>
              <div className="text-xl font-black text-blue-300">
                {Math.round(timeUsedSeconds / questions.length)}s / câu
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="ai-feedback" className="w-full">
        <TabsList className="w-full bg-slate-100 p-1.5 rounded-2xl h-14 space-x-1 border border-slate-200/50">
          <TabsTrigger value="ai-feedback" className="flex-1 rounded-xl font-black text-[10px] uppercase tracking-wider data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-blue-600 transition-all">
            <Sparkles className="w-3.5 h-3.5 mr-2" /> Phản hồi Hệ thống
          </TabsTrigger>
          <TabsTrigger value="details" className="flex-1 rounded-xl font-black text-[10px] uppercase tracking-wider data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-slate-900 transition-all">
            <LayoutDashboard className="w-3.5 h-3.5 mr-2" /> Chi tiết đáp án
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ai-feedback" className="mt-6">
          <Card className="border-slate-200/60 shadow-xl rounded-3xl overflow-hidden ring-1 ring-slate-200/50">
            <CardHeader className="bg-gradient-to-r from-blue-50/50 to-indigo-50/50 border-b border-slate-100 p-8">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 rounded-2xl bg-white shadow-lg flex items-center justify-center border border-blue-100 transform -rotate-3">
                  <Brain className="w-8 h-8 text-blue-600 animate-pulse" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-black tracking-tight text-slate-900">
                    Phân tích kết quả
                  </CardTitle>
                  <CardDescription className="text-slate-500 font-bold uppercase text-[9px] tracking-widest">
                    Hệ thống đang chấm điểm và phân tích thế mạnh của bạn
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8 md:p-10 prose prose-slate max-w-none prose-headings:font-black prose-headings:tracking-tighter prose-h2:text-xl prose-h2:mt-8 prose-h2:mb-4 prose-p:text-slate-600 prose-p:font-medium prose-li:text-slate-600 prose-strong:text-slate-900">
              {loadingFeedback ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-6">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                    <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                  <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest animate-pulse">Đang kết nối với hệ thống phân tích...</p>
                </div>
              ) : feedbackError ? (
                <div className="bg-red-50 p-8 rounded-3xl border border-red-100 flex items-center gap-5 my-10">
                  <AlertCircle className="w-10 h-10 text-red-500 shrink-0" />
                  <div className="flex-1">
                    <p className="text-red-900 font-black text-sm uppercase tracking-tight">{feedbackError}</p>
                    <p className="text-red-700/70 text-xs mt-1 font-bold">Vui lòng kiểm tra kết nối mạng hoặc nhấn nút bên dưới để thử lại.</p>
                    <Button 
                      onClick={() => fetchAiFeedback()} 
                      variant="outline" 
                      size="sm" 
                      className="mt-4 border-red-200 text-red-600 hover:bg-red-100 rounded-xl font-bold"
                    >
                      Thử lại ngay
                    </Button>
                  </div>
                </div>
              ) : aiFeedback ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {aiFeedback}
                </ReactMarkdown>
              ) : (
                <p className="text-center py-20 text-slate-400 italic font-medium">Bạn chưa thực hiện bài thi đủ lâu để hệ thống phân tích.</p>
              )}
            </CardContent>
            <div className="bg-slate-50/50 p-6 border-t border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-3 text-slate-400">
                <Quote className="w-4 h-4 text-blue-300 opacity-50" />
                <span className="text-[9px] font-black uppercase tracking-widest">Cung cấp bởi hệ thống ChemLab v2.0</span>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="details" className="mt-8 space-y-6">
          {questions.map((q, idx) => {
            const userAnswer = userAnswers[q.id]
            let isCorrect = false
            if (q.type === 'short_answer') {
                const ua = String(userAnswer || '').toLowerCase().trim()
                const ca = String(q.correctAnswer || q.correctAnswerString || '').toLowerCase().trim()
                isCorrect = ua === ca && ca !== ''
            } else {
                isCorrect = userAnswer === q.correctAnswerIndex
            }
            const skipped = userAnswer === undefined || userAnswer === null || userAnswer === ''

            return (
              <Card key={q.id} className={`border-none shadow-lg overflow-hidden rounded-3xl ring-1 transition-all hover:shadow-xl ${isCorrect ? 'ring-green-100' : 'ring-red-100'}`}>
                <div className={`h-1.5 ${isCorrect ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <CardHeader className="p-7">
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center font-black text-sm ${isCorrect ? 'bg-green-100 text-green-600 shadow-inner' : 'bg-red-100 text-red-600 shadow-inner'}`}>
                      {idx + 1}
                    </div>
                    <div className="space-y-1 pt-1.5">
                      <CardTitle className="text-lg font-black tracking-tight leading-tight text-slate-800">
                        {q.text}
                      </CardTitle>
                      <div className="flex gap-2 items-center">
                        <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${isCorrect ? 'bg-green-50 text-green-600 font-bold' : 'bg-red-50 text-red-600 font-bold'}`}>
                          {q.type === 'multiple_choice' ? 'Trắc nghiệm' : q.type === 'true_false' ? 'Đúng/Sai' : 'Trả lời ngắn'}
                        </span>
                        <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${isCorrect ? 'bg-green-50 text-green-600 font-bold' : 'bg-red-50 text-red-600 font-bold'}`}>
                          {isCorrect ? 'Câu trả lời đúng' : skipped ? 'Đã bỏ qua' : 'Câu trả lời chưa đúng'}
                        </span>
                      </div>
                    </div>
                    <div className="ml-auto">
                      {isCorrect ? <CheckCircle2 className="w-6 h-6 text-green-500" /> : <XCircle className="w-6 h-6 text-red-500" />}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="px-7 pb-8 space-y-6">
                  {q.type !== 'short_answer' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {(q.options || []).slice(0, q.type === 'multiple_choice' ? 4 : 2).map((opt, optIdx) => {
                        const isUserChoice = userAnswer === optIdx
                        const isCorrectChoice = q.correctAnswerIndex === optIdx
                        const label = q.type === 'multiple_choice' ? String.fromCharCode(65 + optIdx) : (optIdx === 0 ? '✓' : '✗')

                        let style = 'bg-slate-50/50 border-slate-100 text-slate-500 opacity-70'
                        if (isCorrectChoice) style = 'bg-green-50 border-green-200 text-green-800 ring-1 ring-green-500/10'
                        if (isUserChoice && !isCorrectChoice) style = 'bg-red-50 border-red-200 text-red-800 ring-1 ring-red-500/10'

                        return (
                          <div key={optIdx} className={`p-4 rounded-xl border text-sm font-bold flex items-center justify-between transition-all ${style}`}>
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center text-[10px] transform transition shadow-sm ${
                                isCorrectChoice ? 'bg-green-500 border-green-500 text-white shadow-green-200' : 
                                isUserChoice ? 'bg-red-500 border-red-500 text-white shadow-red-200' : 'border-slate-200 bg-white text-slate-400'
                              }`}>
                                {label}
                              </div>
                              <span className={isCorrectChoice || isUserChoice ? 'font-black' : 'font-medium'}>{opt}</span>
                            </div>
                            {isCorrectChoice && <CheckCircle2 className="w-4 h-4 text-green-600" />}
                            {isUserChoice && !isCorrectChoice && <XCircle className="w-4 h-4 text-red-600" />}
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-5 rounded-2xl bg-slate-50 border-2 border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Câu trả lời của bạn</p>
                        <p className={`text-xl font-bold italic ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                          {userAnswer || '(Trống)'}
                        </p>
                      </div>
                      {!isCorrect && (
                        <div className="p-5 rounded-2xl bg-green-50 border-2 border-green-100">
                          <p className="text-[10px] font-black text-green-400 uppercase tracking-widest mb-2">Đáp án đúng</p>
                          <p className="text-xl font-bold text-green-700 italic">{q.correctAnswerString}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {q.explanation && (
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex gap-4">
                      <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shrink-0 shadow-sm">
                        <Brain className="w-5 h-5 text-blue-500" />
                      </div>
                      <div>
                        <div className="text-slate-400 text-[9px] font-black uppercase tracking-widest mb-1.5 flex items-center gap-2">
                           Phân tích đáp án
                        </div>
                        <p className="text-slate-600 text-sm font-semibold leading-relaxed">
                          {q.explanation}
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </TabsContent>
      </Tabs>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-10 border-t border-slate-100">
        <Button 
          onClick={onRetake}
          size="lg"
          className="w-full sm:w-auto px-10 py-7 rounded-2xl bg-slate-900 text-white font-black text-xs uppercase tracking-widest hover:bg-slate-800 hover:-translate-y-1 transition-all shadow-xl active:scale-95"
        >
          <RotateCcw className="w-4 h-4 mr-3" /> Làm bài lại
        </Button>
        <Button 
          onClick={() => window.location.href = '/chemlab/dashboard'}
          variant="outline"
          size="lg"
          className="w-full sm:w-auto px-10 py-7 rounded-2xl border-2 border-slate-200 font-black text-xs uppercase tracking-widest hover:bg-slate-50 hover:-translate-y-1 transition-all active:scale-95"
        >
          <LayoutDashboard className="w-4 h-4 mr-3" /> Về Dashboard
        </Button>
      </div>
    </div>
  )
}
