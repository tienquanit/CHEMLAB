"use client"

import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { User, ClipboardList, Send, CheckCircle } from 'lucide-react'
import { assignQuizToStudents } from '@/lib/api'
import { toast } from 'sonner'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableRow 
} from "@/components/ui/table"

export default function AssignmentManager({ quizzes, students }: { quizzes: any[], students: any[] }) {
  const [selectedQuiz, setSelectedQuiz] = React.useState<string | null>(null)
  const [selectedStudents, setSelectedStudents] = React.useState<number[]>([])
  const [isAssigning, setIsAssigning] = React.useState(false)

  const toggleStudent = (id: number) => {
    setSelectedStudents(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id])
  }

  const handleAssign = async () => {
    if (!selectedQuiz || selectedStudents.length === 0) return toast.error('Vui lòng chọn đề thi và ít nhất một học sinh')
    
    setIsAssigning(true)
    try {
      await assignQuizToStudents(parseInt(selectedQuiz), selectedStudents)
      
      toast.success('Đã giao bài tập thành công!')
      setSelectedStudents([])
      setSelectedQuiz(null)
    } catch (error: any) {
      console.error('Failed to assign quiz:', error)
      toast.error(error.error || 'Lỗi khi giao bài tập')
    } finally {
      setIsAssigning(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Quiz Selector */}
      <Card className="border border-slate-200 shadow-sm bg-white">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <ClipboardList className="text-teal-600" />
            Chọn đề thi
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 max-h-[500px] overflow-auto">
          {quizzes.map(quiz => (
            <div 
              key={quiz.id}
              onClick={() => setSelectedQuiz(quiz.id.toString())}
              className={`p-4 rounded-lg border transition-all cursor-pointer ${
                selectedQuiz === quiz.id.toString() ? 'border-teal-600 bg-teal-50' : 'border-slate-100 hover:border-slate-200 bg-white'
              }`}
            >
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-slate-900">{quiz.title}</h3>
                <Badge variant="outline" className="bg-white">{quiz.questions.length} câu</Badge>
              </div>
              <p className="text-xs text-slate-500 mt-1 line-clamp-1">{quiz.description}</p>
            </div>
          ))}
          {quizzes.length === 0 && <p className="text-center py-8 text-slate-400">Bạn chưa tạo đề thi nào</p>}
        </CardContent>
      </Card>

      {/* Student Selector */}
      <Card className="border border-slate-200 shadow-sm bg-white flex flex-col">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <User className="text-slate-900" />
              Chọn học sinh
            </CardTitle>
            <Badge variant="secondary" className="font-bold">{selectedStudents.length} đã chọn</Badge>
          </div>
        </CardHeader>
        <CardContent className="flex-1 space-y-4">
          <div className="max-h-[350px] overflow-auto border rounded-xl">
            <Table>
              <TableBody>
                {students.map(student => (
                  <TableRow 
                    key={student.id} 
                    className={`cursor-pointer ${selectedStudents.includes(student.id) ? 'bg-purple-50' : ''}`}
                    onClick={() => toggleStudent(student.id)}
                  >
                    <TableCell className="w-10">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${selectedStudents.includes(student.id) ? 'bg-purple-600 border-purple-600' : 'border-slate-300'}`}>
                        {selectedStudents.includes(student.id) && <CheckCircle className="w-3 h-3 text-white" />}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-slate-900">{student.name}</TableCell>
                    <TableCell className="text-right text-xs text-slate-400">{student.email}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Button 
            onClick={handleAssign} 
            disabled={isAssigning || !selectedQuiz || selectedStudents.length === 0}
            className="w-full h-12 bg-slate-900 text-white shadow font-bold rounded-lg border-none"
          >
            <Send className="mr-2 w-5 h-5" /> {isAssigning ? "Đang xử lý..." : "GIAO BÀI TẬP"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
