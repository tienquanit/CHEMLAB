"use client"

import { useState, useEffect, useCallback } from "react"
import { AlertCircle, Clock, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

import { Question } from "../mock-data"

interface ExamTakingProps {
  questions: Question[]
  timeLimitSeconds: number
  onFinish: (answers: Record<string, number>, timeTaken: number) => void
}

export default function ExamTaking({ questions, timeLimitSeconds, onFinish }: ExamTakingProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, any>>({})
  const [timeLeft, setTimeLeft] = useState(timeLimitSeconds)
  const [warnings, setWarnings] = useState(0)
  const [cheatLogs, setCheatLogs] = useState<{type: string, time: string}[]>([])
  
  const MAX_WARNINGS = 3

  // Handle timer
  useEffect(() => {
    if (timeLeft <= 0) {
      handleFinish()
      return
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft])

  // Finish exam function - wrapped in useCallback for dependencies
  const handleFinish = useCallback(async () => {
    const timeTaken = timeLimitSeconds - timeLeft
    
    // Submit to backend
    try {
      let score = 0
      questions.forEach(q => {
        const userAnswer = answers[q.id]
        if (q.type === 'short_answer') {
          if (String(userAnswer || '').toLowerCase().trim() === String(q.correctAnswerString || '').toLowerCase().trim()) {
            score++
          }
        } else {
          if (userAnswer === q.correctAnswerIndex) {
            score++
          }
        }
      })

      await fetch(`${process.env.NEXT_PUBLIC_CHEMLAB_API_URL?.replace('/ai', '') || 'http://localhost:4005/api'}/chemlab/results`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: JSON.stringify({
          score,
          totalQuestions: questions.length,
          timeTaken,
          answers,
          cheatViolations: cheatLogs.length > 0 ? cheatLogs : null
        })
      })
    } catch (error) {
      console.error("Failed to submit results:", error)
    }

    onFinish(answers, timeTaken)
  }, [answers, onFinish, timeLimitSeconds, timeLeft, questions])

  // Format time (MM:SS)
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  // Handle anti-cheat: Right click & Copy/Paste
  useEffect(() => {
    const preventAction = (e: Event) => {
      e.preventDefault()
    }
    
    document.addEventListener("contextmenu", preventAction)
    document.addEventListener("copy", preventAction)
    document.addEventListener("paste", preventAction)

    return () => {
      document.removeEventListener("contextmenu", preventAction)
      document.removeEventListener("copy", preventAction)
      document.removeEventListener("paste", preventAction)
    }
  }, [])

  // Handle anti-cheat: Tab switching & window blur
  useEffect(() => {
    const handleViolation = (type: string) => {
      const log = { type, time: new Date().toLocaleTimeString() }
      setCheatLogs(prev => [...prev, log])
      
      setWarnings(w => {
        const newWarnings = w + 1
        if (newWarnings >= MAX_WARNINGS) {
          toast.error("Cảnh báo vi phạm nghiêm trọng!", {
            description: "Hệ thống phát hiện bạn rời khỏi giao diện thi quá nhiều lần. Bài thi tự động kết thúc."
          })
          handleFinish()
        } else {
          toast.warning("Hành vi đáng ngờ!", {
            description: `Bạn không được phép rời khỏi giao diện thi (${type === 'blur' ? 'Mất focus' : 'Chuyển tab'}). Vi phạm ${newWarnings}/${MAX_WARNINGS} lần.`
          })
        }
        return newWarnings
      })
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        handleViolation("hidden")
      }
    }

    const handleBlur = () => {
      handleViolation("blur")
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    window.addEventListener("blur", handleBlur)
    
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      window.removeEventListener("blur", handleBlur)
    }
  }, [handleFinish])

  // Handle anti-cheat: Browser navigation
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = '' // Required for modern browsers to show a warning
      return ''
    }

    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [])

  const currentQuestion = questions[currentQuestionIndex]
  const progressPercent = ((currentQuestionIndex + 1) / questions.length) * 100

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      {/* Top Header/Status Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/80 backdrop-blur-md border shadow-xl rounded-2xl p-6 sticky top-4 z-20">
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="flex items-center space-x-2 text-teal-600">
            <Clock className="h-6 w-6" />
            <span className="font-black text-2xl italic tracking-tight">{formatTime(timeLeft)}</span>
          </div>
          <div className="h-6 w-px bg-border hidden sm:block"></div>
          <div className="text-sm text-muted-foreground w-full sm:w-auto text-center sm:text-left">
            Câu {currentQuestionIndex + 1} / {questions.length}
          </div>
        </div>
        
        <Button variant="ghost" onClick={handleFinish} className="w-full sm:w-auto text-red-500 font-bold italic hover:bg-red-50 rounded-xl">
          Nộp bài sớm
        </Button>
      </div>

      <Progress value={progressPercent} className="h-2 bg-slate-100 [&>div]:bg-gradient-to-r from-teal-500 to-purple-600" />

      {/* Warnings UI */}
      {warnings > 0 && (
        <Alert variant="destructive" className="border-red-200 bg-red-50 rounded-2xl border-2">
          <AlertCircle className="h-5 w-5" />
          <AlertTitle className="font-black italic uppercase">Cảnh báo gian lận ({warnings}/{MAX_WARNINGS})</AlertTitle>
          <AlertDescription className="font-medium">
            Hệ thống phát hiện bạn vừa rời khỏi cửa sổ làm bài. Hãy tập trung làm bài, nếu vi phạm {MAX_WARNINGS} lần, bài thi sẽ bị hủy.
          </AlertDescription>
        </Alert>
      )}

      {/* Main Question Card */}
      <Card className="select-none">
        <CardHeader>
          <CardTitle className="text-xl leading-relaxed">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-teal-600 bg-teal-50 px-2 py-0.5 rounded">
                {(currentQuestion as any).type === 'multiple_choice' ? 'Trắc nghiệm (4 lựa chọn)' : (currentQuestion as any).type === 'true_false' ? 'Đúng / Sai' : 'Trả lời ngắn'}
              </span>
            </div>
            <span className="text-muted-foreground font-normal mr-2">
              Câu {currentQuestionIndex + 1}:
            </span>
            {currentQuestion.text}
          </CardTitle>
          <CardDescription className="capitalize">
            Mức độ: {currentQuestion.difficulty === 'easy' ? 'Dễ' : currentQuestion.difficulty === 'medium' ? 'Trung bình' : 'Khó'}
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {(currentQuestion as any).type !== 'short_answer' ? (
            <RadioGroup 
              value={answers[currentQuestion.id]?.toString()} 
              onValueChange={(val: string) => {
                setAnswers(prev => ({
                  ...prev,
                  [currentQuestion.id]: parseInt(val)
                }))
              }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {(currentQuestion.options || []).slice(0, (currentQuestion as any).type === 'multiple_choice' ? 4 : 2).map((option, idx) => {
                const label = (currentQuestion as any).type === 'multiple_choice' ? String.fromCharCode(65 + idx) : (idx === 0 ? '✓' : '✗')
                const isSelected = answers[currentQuestion.id] === idx

                return (
                  <div 
                    key={idx} 
                    className={`flex items-center space-x-3 space-y-0 rounded-2xl border-2 p-5 transition-all cursor-pointer hover:shadow-md ${
                      isSelected ? 'border-teal-500 bg-teal-50/50 shadow-inner ring-2 ring-teal-500/10' : 'border-slate-100'
                    }`}
                    onClick={() => {
                      setAnswers(prev => ({
                        ...prev,
                        [currentQuestion.id]: idx
                      }))
                    }}
                  >
                    <div className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center flex-shrink-0 font-black text-lg ${
                      isSelected ? 'bg-teal-600 text-white border-teal-600' : 'bg-slate-50 text-slate-400 border-slate-200'
                    }`}>
                      {label}
                    </div>
                    <Label htmlFor={`option-${idx}`} className="flex-1 cursor-pointer text-lg font-bold text-slate-700">
                      {option}
                    </Label>
                  </div>
                )
              })}
            </RadioGroup>
          ) : (
            <div className="space-y-4">
              <label className="block text-sm font-black text-slate-500 uppercase tracking-widest">Câu trả lời của bạn:</label>
              <textarea
                value={answers[currentQuestion.id] || ''}
                onChange={(e) => setAnswers(prev => ({ ...prev, [currentQuestion.id]: e.target.value }))}
                placeholder="Nhập đáp án tại đây..."
                className="w-full p-6 text-xl font-bold bg-slate-50 border-2 border-slate-200 rounded-3xl focus:border-teal-500 focus:ring-4 focus:ring-teal-100 outline-none transition-all min-h-[150px] italic"
              />
            </div>
          )}
        </CardContent>
        
        <CardFooter className="flex justify-between border-t p-6 bg-slate-50 rounded-b-2xl mt-4">
          <Button 
            variant="outline" 
            onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
            disabled={currentQuestionIndex === 0}
            className="rounded-xl font-bold italic border-2"
          >
            Câu trước
          </Button>
          
          {currentQuestionIndex < questions.length - 1 ? (
            <Button onClick={() => setCurrentQuestionIndex(prev => Math.min(questions.length - 1, prev + 1))} className="rounded-xl font-black bg-slate-900 text-white hover:bg-slate-800 italic px-8">
              Câu tiếp theo
            </Button>
          ) : (
            <Button onClick={handleFinish} className="bg-gradient-to-r from-teal-500 to-purple-600 hover:opacity-90 rounded-xl font-black italic px-8 text-white shadow-lg">
              <CheckCircle2 className="mr-2 h-5 w-5" /> Hoàn thành
            </Button>
          )}
        </CardFooter>
      </Card>
      
      {/* Navigation Grid (Optional but good UX) */}
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 p-4 bg-card border rounded-lg">
        {questions.map((q, idx) => {
          const isAnswered = answers[q.id] !== undefined;
          const isCurrent = currentQuestionIndex === idx;
          return (
            <Button
              key={q.id}
              variant={isCurrent ? "default" : isAnswered ? "secondary" : "outline"}
              className={`h-10 w-full ${isAnswered && !isCurrent ? 'bg-primary/20 hover:bg-primary/30' : ''}`}
              onClick={() => setCurrentQuestionIndex(idx)}
            >
              {idx + 1}
            </Button>
          )
        })}
      </div>
    </div>
  )
}
