"use client"

import React from 'react'
import { BookmarkPlus, Trash2, CheckCircle2, Plus, Send } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { createAdminQuiz } from '@/lib/api'
import { toast } from 'sonner'

export default function QuizBuilder({ onQuizCreated }: { onQuizCreated: () => void }) {
  const [title, setTitle] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [questions, setQuestions] = React.useState([
    { text: '', options: ['', '', '', ''], correctAnswerIndex: 0, explanation: '', topic: '' }
  ])
  const [isSaving, setIsSaving] = React.useState(false)
  const [isGlobal, setIsGlobal] = React.useState(true)
  const [startTime, setStartTime] = React.useState('')
  const [endTime, setEndTime] = React.useState('')
  const [resultsReleasedAt, setResultsReleasedAt] = React.useState('')

  const addQuestion = () => {
    setQuestions([...questions, { text: '', options: ['', '', '', ''], correctAnswerIndex: 0, explanation: '', topic: '' }])
  }

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index))
  }

  const updateQuestion = (index: number, field: string, value: any) => {
    const newQuestions = [...questions]
    newQuestions[index] = { ...newQuestions[index], [field]: value }
    setQuestions(newQuestions)
  }

  const updateOption = (qIndex: number, oIndex: number, value: string) => {
    const newQuestions = [...questions]
    newQuestions[qIndex].options[oIndex] = value
    setQuestions(newQuestions)
  }

  const handleSave = async () => {
    console.log('DEBUG: QuizBuilder handleSave started', { title, questionsCount: questions.length });
    if (!title) {
        console.warn('DEBUG: Manual quiz save blocked - Empty title');
        return toast.error('Vui lòng nhập tiêu đề đề thi');
    }

    if (startTime && endTime && new Date(startTime) >= new Date(endTime)) {
        return toast.error('Thời gian bắt đầu phải trước thời gian kết thúc');
    }
    
    setIsSaving(true);
    try {
      const payload = { 
        title, 
        description, 
        questions,
        isGlobal,
        startTime: startTime || undefined,
        endTime: endTime || undefined,
        resultsReleasedAt: resultsReleasedAt || undefined
      };
      console.log('DEBUG: QuizBuilder sending payload:', JSON.stringify(payload, null, 2));

      await createAdminQuiz(payload);
      
      console.log('DEBUG: Manual quiz save successful');
      toast.success('Đã lưu đề thi thành công!');
      setTitle('');
      setDescription('');
      setQuestions([{ text: '', options: ['', '', '', ''], correctAnswerIndex: 0, explanation: '', topic: '' }]);
      onQuizCreated();
    } catch (error: any) {
      console.error('DEBUG: Failed to save quiz:', error);
      const errorDetail = error.error || error.message || JSON.stringify(error);
      toast.error(`Lỗi khi lưu đề thi: ${errorDetail}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border border-slate-200 shadow-sm bg-white">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <BookmarkPlus className="text-teal-600 w-5 h-5" />
            Soạn đề thi mới
          </CardTitle>
          <CardDescription>Tạo bộ câu hỏi tùy chỉnh để giao cho học sinh</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input 
            placeholder="Tiêu đề đề thi (VD: Kiểm tra 15p - Acid & Bazo)" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="font-bold text-base"
          />
          <Textarea 
            placeholder="Mô tả nội dung học tập..." 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="text-sm"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Thời gian bắt đầu</label>
              <Input 
                type="datetime-local" 
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="bg-white border-slate-200 text-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Thời gian kết thúc</label>
              <Input 
                type="datetime-local" 
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="bg-white border-slate-200 text-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Thời điểm công bố kết quả</label>
              <Input 
                type="datetime-local" 
                value={resultsReleasedAt}
                onChange={(e) => setResultsReleasedAt(e.target.value)}
                className="bg-teal-50 border-teal-200 text-sm"
              />
              <p className="text-[10px] text-teal-600 font-bold">* Học sinh chỉ xem được điểm & gợi ý sau thời gian này</p>
            </div>
          </div>
          <div className="flex items-center gap-2 pt-2">
            <input 
              type="checkbox" 
              id="isGlobal" 
              checked={isGlobal}
              onChange={(e) => setIsGlobal(e.target.checked)}
              className="w-4 h-4 accent-teal-600"
            />
            <label htmlFor="isGlobal" className="text-sm font-bold text-slate-700">Giao bài cho tất cả học sinh (Toàn cầu)</label>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {questions.map((q, qIndex) => (
          <Card key={qIndex} className="relative overflow-hidden border-slate-200 shadow-sm rounded-lg">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-slate-900" />
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-bold uppercase text-slate-500">Câu hỏi {qIndex + 1}</CardTitle>
              {questions.length > 1 && (
                <Button variant="ghost" size="sm" onClick={() => removeQuestion(qIndex)} className="text-red-500 hover:bg-red-50">
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              <Input 
                placeholder="Nhập nội dung câu hỏi..." 
                value={q.text}
                onChange={(e) => updateQuestion(qIndex, 'text', e.target.value)}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {q.options.map((opt, oIndex) => (
                  <div key={oIndex} className="flex items-center gap-2">
                    <Button 
                      variant={q.correctAnswerIndex === oIndex ? "default" : "outline"}
                      size="sm"
                      className={`shrink-0 w-8 h-8 rounded-full font-bold ${q.correctAnswerIndex === oIndex ? 'bg-teal-600 hover:bg-teal-700' : ''}`}
                      onClick={() => updateQuestion(qIndex, 'correctAnswerIndex', oIndex)}
                    >
                      {String.fromCharCode(65 + oIndex)}
                    </Button>
                    <Input 
                      placeholder={`Đáp án ${String.fromCharCode(65 + oIndex)}`}
                      value={opt}
                      onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                      className={q.correctAnswerIndex === oIndex ? 'border-teal-300 bg-teal-50/30' : ''}
                    />
                    {q.correctAnswerIndex === oIndex && <CheckCircle2 className="w-5 h-5 text-teal-600" />}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input 
                  placeholder="Chủ đề kiến thức (VD: Dung dịch, Phản ứng thế...)" 
                  value={q.topic}
                  onChange={(e) => updateQuestion(qIndex, 'topic', e.target.value)}
                  className="text-xs border-dashed"
                />
                <Textarea 
                  placeholder="Giải thích đáp án đúng (không bắt buộc)..." 
                  value={q.explanation}
                  onChange={(e) => updateQuestion(qIndex, 'explanation', e.target.value)}
                  className="text-xs"
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-4">
        <Button variant="outline" onClick={addQuestion} className="flex-1 border-dashed border-2 py-6 text-slate-500 hover:text-teal-600 hover:border-teal-600 font-bold rounded-lg">
          <Plus className="mr-2 w-4 h-4" /> Thêm câu hỏi
        </Button>
        <Button onClick={handleSave} disabled={isSaving} className="px-12 bg-teal-600 hover:bg-teal-700 shadow-sm text-white font-bold rounded-lg h-12">
          <Send className="mr-2 w-4 h-4" /> {isSaving ? "Đang lưu..." : "Lưu & Hoàn tất"}
        </Button>
      </div>
    </div>
  )
}
