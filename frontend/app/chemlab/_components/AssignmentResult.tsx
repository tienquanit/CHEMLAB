"use client"

import React from 'react'
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CheckCircle2, XCircle, AlertCircle, BookOpen, ArrowLeft, Sparkles } from 'lucide-react'
import { getAssignmentResult, generateFeedbackAI } from '@/lib/api'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { toast } from 'sonner'

export default function AssignmentResult({ assignmentId, onBack }: { assignmentId: number, onBack: () => void }) {
  const [loading, setLoading] = React.useState(true)
  const [data, setData] = React.useState<any>(null)
  const [feedback, setFeedback] = React.useState<string>('')
  const [generatingFeedback, setGeneratingFeedback] = React.useState(false)

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getAssignmentResult(assignmentId)
        setData(res)
        
        // If score is low, automatically trigger AI feedback if not already there
        if (res.assignment.score < 50) {
            handleGenerateFeedback(res.assignment, res.answers)
        }
      } catch (error: any) {
        toast.error(error.error || 'Lỗi khi tải kết quả')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [assignmentId])

  const handleGenerateFeedback = async (assignment: any, answers: any) => {
    setGeneratingFeedback(true)
    try {
      const res = await generateFeedbackAI({
        questions: assignment.quiz.questions,
        userAnswers: answers,
        score: assignment.score,
        timeUsedSeconds: 0 // Track if available
      })
      setFeedback(res.feedback)
    } catch (error) {
      console.error('AI Feedback Error:', error)
    } finally {
      setGeneratingFeedback(false)
    }
  }

  if (loading) return <div className="p-8 text-center italic font-bold text-slate-500">Đang tải kết quả...</div>

  if (!data) return <div className="p-8 text-center text-red-500">Không tìm thấy dữ liệu</div>

  const { assignment, answers } = data
  const score = assignment.score
  const questions = assignment.quiz.questions

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Button variant="ghost" onClick={onBack} className="gap-2 font-bold text-slate-500 hover:text-teal-600">
        <ArrowLeft className="w-4 h-4" /> Quay lại danh sách
      </Button>

      <Card className="border-none shadow-2xl bg-white/90 backdrop-blur-md overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-teal-500 via-purple-500 to-pink-500" />
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-3xl font-black italic text-slate-800">{assignment.quiz.title}</CardTitle>
          <CardDescription>Hoàn thành lúc {new Date(assignment.completedAt).toLocaleString('vi-VN')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-3xl border border-slate-100">
            <div className="relative w-32 h-32 flex items-center justify-center mb-4">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="58"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  className="text-slate-200"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="58"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={364.4}
                  strokeDashoffset={364.4 - (364.4 * score) / 100}
                  className={`${score >= 80 ? 'text-emerald-500' : score >= 50 ? 'text-amber-500' : 'text-rose-500'} transition-all duration-1000 ease-out`}
                />
              </svg>
              <span className="absolute text-3xl font-black italic">{score}%</span>
            </div>
            <Badge variant={score >= 50 ? "default" : "destructive"} className="text-xs sm:text-sm px-6 py-2 rounded-full uppercase italic font-black whitespace-nowrap min-w-[180px] flex justify-center">
              {score >= 80 ? 'Xuất sắc' : score >= 50 ? 'Đạt' : 'Cần cố gắng thêm'}
            </Badge>
          </div>

          {(feedback || generatingFeedback) && (
            <Card className="border-teal-100 bg-teal-50/30 overflow-hidden shadow-inner translate-y-0 hover:-translate-y-1 transition-transform">
              <CardHeader className="pb-2 bg-teal-50/50">
                <CardTitle className="text-teal-800 flex items-center gap-2 text-lg italic font-black">
                  <Sparkles className="w-5 h-5 animate-pulse" />
                  Gợi Ý Cải Thiện
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 prose prose-teal prose-sm max-w-none">
                {generatingFeedback ? (
                  <div className="flex items-center gap-2 text-teal-600 font-bold italic animate-pulse">
                    <BookOpen className="w-4 h-4" /> Đang phân tích câu sai và soạn giáo án ôn tập...
                  </div>
                ) : (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{feedback}</ReactMarkdown>
                )}
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            <h3 className="text-lg font-black italic text-slate-700 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-slate-400" />
              Chi tiết bài làm
            </h3>
            {questions.map((q: any, idx: number) => {
              const userAnswer = answers[q.id]
              let isCorrect = false
              if (q.type === 'short_answer') {
                  isCorrect = String(userAnswer || '').toLowerCase().trim() === String(q.correctAnswerString || '').toLowerCase().trim()
              } else {
                  isCorrect = userAnswer === q.correctAnswerIndex
              }
              const options = q.options ? JSON.parse(q.options) : []
              
              return (
                <div key={q.id} className={`p-5 rounded-3xl border-2 shadow-sm transition-all hover:shadow-md ${isCorrect ? 'border-emerald-100 bg-emerald-50/30' : 'border-rose-100 bg-rose-50/30'}`}>
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-2">
                             <Badge variant="outline" className="bg-white/50 border-slate-200 text-slate-500 font-bold px-3">
                                {q.type === 'multiple_choice' ? 'Trắc nghiệm' : q.type === 'true_false' ? 'Đúng/Sai' : 'Trả lời ngắn'}
                             </Badge>
                             <span className="text-xs font-black uppercase text-slate-400">Câu {idx + 1} • {q.topic || 'Chung'}</span>
                        </div>
                        {isCorrect ? <CheckCircle2 className="w-6 h-6 text-emerald-500" /> : <XCircle className="w-6 h-6 text-rose-500" />}
                    </div>
                    <p className="font-bold text-slate-800 text-lg mb-4">{q.text}</p>
                    
                    {q.type !== 'short_answer' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {options.slice(0, q.type === 'multiple_choice' ? 4 : 2).map((opt: string, oIdx: number) => {
                                const isUserChoice = oIdx === userAnswer;
                                const isCorrectChoice = oIdx === q.correctAnswerIndex;
                                const label = q.type === 'multiple_choice' ? String.fromCharCode(65 + oIdx) : (oIdx === 0 ? '✓' : '✗');
                                
                                return (
                                    <div 
                                        key={oIdx} 
                                        className={`text-sm p-3 rounded-2xl border-2 flex items-center gap-3 transition-colors ${
                                            isCorrectChoice ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold' : 
                                            (isUserChoice && !isCorrect) ? 'bg-rose-50 border-rose-300 text-rose-800' : 'bg-white border-slate-100 text-slate-500 opacity-80'
                                        }`}
                                    >
                                        <span className={`w-8 h-8 flex items-center justify-center shrink-0 rounded-xl font-black text-sm ${
                                             isCorrectChoice ? 'bg-emerald-500 text-white' : 
                                             (isUserChoice && !isCorrect) ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-400'
                                        }`}>
                                            {label}
                                        </span>
                                        {opt}
                                    </div>
                                )
                            })}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <div className="p-4 rounded-2xl bg-white border-2 border-slate-100">
                                <p className="text-xs font-black text-slate-400 uppercase mb-1">Câu trả lời của bạn</p>
                                <p className={`font-bold ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                                    {userAnswer || '(Trống)'}
                                </p>
                            </div>
                            {!isCorrect && (
                                <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-100">
                                    <p className="text-xs font-black text-emerald-400 uppercase mb-1">Đáp án đúng</p>
                                    <p className="font-bold text-emerald-700">{q.correctAnswerString}</p>
                                </div>
                            )}
                        </div>
                    )}

                    {(q.explanation) && (
                        <div className="mt-4 p-4 bg-slate-50/80 rounded-2xl border-2 border-slate-100 text-sm text-slate-600 italic flex gap-3 items-start">
                            <AlertCircle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                            <div>
                                <span className="font-black not-italic text-slate-400 uppercase text-[10px] block mb-1">Giải thích</span>
                                {q.explanation}
                            </div>
                        </div>
                    )}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
