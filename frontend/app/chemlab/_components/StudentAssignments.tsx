"use client"

import React from 'react'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Calendar, Clock, ArrowRight, CheckCircle2, Trophy } from 'lucide-react'
import { useRouter } from 'next/navigation'
import AssignmentResult from './AssignmentResult'

export default function StudentAssignments({ assignments }: { assignments: any[] }) {
  const [viewingAssignmentId, setViewingAssignmentId] = React.useState<number | null>(null)

  if (viewingAssignmentId) {
    return <AssignmentResult 
      assignmentId={viewingAssignmentId} 
      onBack={() => setViewingAssignmentId(null)} 
    />
  }

  return <StudentAssignmentsList assignments={assignments} onViewResult={setViewingAssignmentId} />
}

function StudentAssignmentsList({ assignments, onViewResult }: { assignments: any[], onViewResult: (id: number) => void }) {
  const router = useRouter()

  const handleStart = (assignmentId: number, quizId: number) => {
    router.push(`/chemlab/exam?quizId=${quizId}&assignmentId=${assignmentId}`)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900 italic uppercase">Bài Tập Được Giao</h2>
          <p className="text-sm text-slate-500 font-medium">Hoàn thành các bài tập từ giáo viên để nâng cao trình độ</p>
        </div>
        <Badge variant="secondary" className="px-3 py-1 bg-teal-100 text-teal-700 font-bold border-teal-200">
          {assignments.filter(a => a.status === 'pending').length} Bài tập chưa làm
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assignments.map(assignment => (
          <Card key={assignment.id} className={`relative overflow-hidden transition-all hover:shadow-xl border-none ${assignment.status === 'completed' ? 'opacity-70 bg-slate-50' : 'bg-white shadow-lg'}`}>
            <div className={`absolute top-0 left-0 right-0 h-1.5 ${assignment.status === 'completed' ? 'bg-teal-500' : 'bg-gradient-to-r from-teal-500 to-purple-600 animate-pulse'}`} />
            
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start mb-2">
                <Badge variant={assignment.status === 'completed' ? "outline" : "default"} className={assignment.status === 'completed' ? 'bg-teal-50 text-teal-600 border-teal-200' : 'bg-purple-600'}>
                  {assignment.status === 'completed' ? (assignment.resultsPending ? 'Chờ công bố' : 'Đã hoàn thành') : (assignment.isGlobal ? 'Thi toàn cầu' : 'Chưa làm')}
                </Badge>
                {assignment.status === 'completed' && !assignment.resultsPending && <CheckCircle2 className="w-5 h-5 text-teal-500" />}
                {assignment.status === 'completed' && assignment.resultsPending && <Clock className="w-5 h-5 text-amber-500 animate-pulse" />}
              </div>
              <CardTitle className="text-lg font-black text-slate-900 leading-tight">
                {assignment.quiz.title}
              </CardTitle>
              <CardDescription className="text-xs line-clamp-2 mt-1">
                {assignment.quiz.description || "Bài tập rèn luyện Hóa học 3D"}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{assignment.quiz.questions.length} câu hỏi trắc nghiệm</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{assignment.isGlobal ? 'Lịch thi:' : 'Giao ngày:'} {new Date(assignment.createdAt).toLocaleDateString('vi-VN')}</span>
                </div>
                {assignment.quiz.startTime && (
                  <div className="flex items-center gap-2 text-xs font-bold text-teal-600">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Bắt đầu: {new Date(assignment.quiz.startTime).toLocaleString('vi-VN')}</span>
                  </div>
                )}
                {assignment.status === 'completed' && !assignment.resultsPending && (
                  <div className="flex items-center gap-2 text-xs font-bold text-teal-600">
                    <Trophy className="w-3.5 h-3.5" />
                    <span>Điểm đạt được: {assignment.score}%</span>
                  </div>
                )}
                {assignment.status === 'completed' && assignment.resultsPending && (
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-600">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Kết quả vào: {new Date(assignment.releaseTime).toLocaleString('vi-VN')}</span>
                  </div>
                )}
              </div>

              {assignment.status === 'pending' ? (
                <Button 
                  onClick={() => handleStart(assignment.id, assignment.quiz.id)}
                  className="w-full bg-slate-900 text-white font-black group hover:bg-slate-800"
                >
                  LÀM BÀI NGAY <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Button>
              ) : assignment.resultsPending ? (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-center text-xs text-slate-500 font-bold italic">
                    Kết quả đang được bảo mật
                </div>
              ) : (
                <Button 
                    variant="outline" 
                    onClick={() => onViewResult(assignment.id)}
                    className="w-full border-teal-200 text-teal-700 hover:bg-teal-50 font-black italic"
                >
                  XEM KẾT QUẢ & GỢI Ý
                </Button>
              )}
            </CardContent>
          </Card>
        ))}

        {assignments.length === 0 && (
          <div className="col-span-full py-20 bg-slate-100/50 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400">
            <BookOpen className="w-12 h-12 mb-4 opacity-20" />
            <p className="font-black italic uppercase tracking-widest">Hiện tại bạn chưa được giao bài tập nào</p>
          </div>
        )}
      </div>
    </div>
  )
}
