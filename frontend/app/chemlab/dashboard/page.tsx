"use client"

import React from 'react'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts'
import { 
  BookOpen, 
  Clock, 
  Trophy, 
  Users, 
  TrendingUp,
  GraduationCap,
  Calendar
} from 'lucide-react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Table, 
  TableBody, 
  TableCaption, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

import StudentAssignments from '../_components/StudentAssignments'
import { ClipboardList } from 'lucide-react'
import Link from 'next/link'
import { getAuthToken, logActivity, clearAuthToken } from '@/lib/api'


export default function DashboardPage() {
  const [data, setData] = React.useState<any>(null)
  const [quizzes, setQuizzes] = React.useState<any[]>([])
  const [assignments, setAssignments] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [role, setRole] = React.useState<'admin' | 'user'>('user')

  const fetchData = async () => {
    try {
      const token = getAuthToken()
      const headers = { 'Authorization': `Bearer ${token}` }
      const apiBase = process.env.NEXT_PUBLIC_CHEMLAB_API_URL?.replace('/ai', '') || 'http://localhost:4005/api'
      
      const dashRes = await fetch(`${apiBase}/chemlab/dashboard`, { headers })
      
      if (dashRes.status === 401 || dashRes.status === 403) {
        clearAuthToken()
        window.location.href = '/login'
        return
      }

      const dashData = await dashRes.json()
      
      if (!dashRes.ok || dashData.error) {
        console.error("Dashboard API Error:", dashData.error || dashRes.statusText)
        setLoading(false)
        return
      }

      setData(dashData)
      setRole(dashData.role || 'user')

      if (dashData.role === 'admin') {
        const quizRes = await fetch(`${apiBase}/assignments/admin/quizzes`, { headers })
        setQuizzes(await quizRes.json())
      } else {
        const assignRes = await fetch(`${apiBase}/assignments/my-assignments`, { headers })
        setAssignments(await assignRes.json())
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    const token = getAuthToken()
    const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true'
    
    if (!token || !isAuthenticated) {
      if (token) clearAuthToken() // Clear stale token if not authenticated
      window.location.href = '/login'
      return
    }
    fetchData()
    // Log initial session start activity
    if (typeof window !== 'undefined' && localStorage.getItem('user_role') === 'user') {
      logActivity('session', 5).catch(e => console.error("Session log fail", e))
    }

    // Real-time updates: refetch when window focus or every 60s
    const handleFocus = () => fetchData()
    window.addEventListener('focus', handleFocus)
    const interval = setInterval(fetchData, 60000)

    return () => {
      window.removeEventListener('focus', handleFocus)
      clearInterval(interval)
    }
  }, [])



  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!data) return <div className="p-8 text-center text-slate-500">Không có dữ liệu. Vui lòng đăng nhập lại.</div>

  return (
    <div className="container mx-auto py-8 px-4 space-y-8 bg-slate-50/30 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 flex items-center gap-3 italic">
            <TrendingUp className="text-teal-600 h-8 w-8" />
            {role === 'admin' ? "Quản Lý Học Tập" : "Tiến Độ Cá Nhân"}
          </h1>
          <p className="text-slate-500 mt-2 font-medium">
            {role === 'admin' ? "Tổng hợp thông tin học tập của học sinh ChemLab+" : "Theo dõi quá trình rèn luyện của bạn tại ChemLab+"}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border shadow-sm">
          <Calendar className="h-4 w-4 text-slate-400" />
          <span className="text-sm font-semibold">{new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>

      {/* Overview Cards - Dynamic based on role */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {role === 'admin' ? (
          <>
            <StatsCard title="Tổng học sinh" value={data.stats.totalStudents} icon={<Users className="h-6 w-6 text-teal-600" />} color="blue" description="Số lượng học sinh trong hệ thống" trend="up" />
            <StatsCard title="Điểm trung bình lớp" value={`${data.stats.globalAvgScore}%`} icon={<Trophy className="h-6 w-6 text-amber-500" />} color="amber" description="Hiệu suất chung toàn khóa" trend="up" />
            <StatsCard title="Tổng giờ học" value={`${data.stats.totalHours}h`} icon={<Clock className="h-6 w-6 text-teal-500" />} color="blue" description="Tổng thời gian học tập" trend="up" />
            <StatsCard title="Đang trực tuyến" value={data.stats.activeNow} icon={<GraduationCap className="h-6 w-6 text-violet-500" />} color="violet" description="Học viên đang hoạt động" trend="up" />
          </>
        ) : (
          <>
            <StatsCard title="Bài học hoàn thành" value={data.stats.lessonsCompleted} icon={<BookOpen className="h-6 w-6 text-teal-600" />} color="blue" description="Tổng số bài đã học" trend="up" />
            <StatsCard title="Điểm trung bình" value={`${data.stats.averageScore}%`} icon={<Trophy className="h-6 w-6 text-amber-500" />} color="amber" description="Dựa trên các bài thi đã nộp" trend="up" />
            <StatsCard title="Giờ học cá nhân" value={`${data.stats.studyTimeHours}h`} icon={<Clock className="h-6 w-6 text-teal-500" />} color="blue" description="Thời gian mô phỏng & khám phá" trend="up" />
            <StatsCard title="Xếp hạng" value={data.stats.rank} icon={<TrendingUp className="h-6 w-6 text-violet-500" />} color="violet" description="Vị trí của bạn trong lớp" trend="up" />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Trend Chart */}
        <Card className="lg:col-span-2 shadow-lg border-none bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl">Biểu đồ xu hướng</CardTitle>
            <CardDescription>{role === 'admin' ? "Thời gian học trung bình của toàn lớp" : "Thời gian rèn luyện cá nhân trong tuần"}</CardDescription>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.weeklyStats}>
                <defs>
                  <linearGradient id="colorStudy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip />
                <Area type="monotone" dataKey="studyTime" stroke="#14b8a6" strokeWidth={3} fillOpacity={1} fill="url(#colorStudy)" name="Giờ học" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Dynamic Detail Section */}
        {role === 'admin' ? (
          <Card className="shadow-lg border-none bg-white/80 backdrop-blur-sm overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b">
              <CardTitle className="text-xl flex items-center gap-2">Danh Sách Học Sinh</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-[480px] overflow-auto">
                <Table>
                  <TableHeader className="bg-slate-50/50 sticky top-0 z-10">
                    <TableRow>
                      <TableHead>Tên</TableHead>
                      <TableHead className="text-right">Điểm</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.students.map((student: any) => (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">
                          <div className="flex flex-col">
                            <span className="font-bold">{student.name}</span>
                            <span className="text-[10px] text-slate-400">{student.studyTimeHours}h học</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-bold text-teal-600">{student.averageScore}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-lg border-none bg-white/80 backdrop-blur-sm overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b">
              <CardTitle className="text-xl">Bài Thi Gần Đây</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-[480px] overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ngày</TableHead>
                      <TableHead className="text-right">Kết quả</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.recentExams.map((exam: any) => (
                      <TableRow key={exam.id}>
                        <TableCell className="text-xs text-slate-500">
                          {new Date(exam.date).toLocaleDateString('vi-VN')}
                        </TableCell>
                        <TableCell className="text-right font-bold">
                          <span className={exam.score >= exam.total * 0.8 ? "text-teal-600" : "text-purple-600"}>
                            {exam.score}/{exam.total}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                    {data.recentExams.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={2} className="text-center py-8 text-slate-400">Chưa có bài thi nào</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="w-full h-px bg-slate-200 mt-12 mb-8" />

      {role === 'user' && (
        <div className="pb-12">
          <StudentAssignments assignments={assignments} />
        </div>
      )}
      {role === 'admin' && (
        <div className="p-12 text-center bg-white rounded-3xl border shadow-sm">
          <ClipboardList className="w-12 h-12 text-teal-600 mx-auto mb-4" />
          <h2 className="text-2xl font-black italic uppercase text-slate-900">Chế độ Quản trị viên</h2>
          <p className="text-slate-500 mb-6">Vui lòng truy cập trang Quản trị để quản lý đề thi và xem tiến độ.</p>
          <Link href="/admin/dashboard" className="inline-flex bg-slate-900 text-white font-bold px-8 py-3 rounded-xl hover:bg-slate-800 transition-all uppercase italic">
            Đi tới Dashboard Admin
          </Link>
        </div>
      )}
    </div>
  )
}

function StatsCard({ title, value, icon, description, trend, color }: any) {
  const colorMap: any = {
    blue: "bg-teal-50 text-teal-600 border-teal-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    emerald: "bg-purple-50 text-purple-600 border-purple-100",
    violet: "bg-violet-50 text-violet-600 border-violet-100",
  }

  return (
    <Card className="shadow-md border-none hover:shadow-xl transition-all duration-300 group overflow-hidden">
      <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-10 group-hover:scale-125 transition-transform duration-500 ${colorMap[color].split(' ')[0]}`}></div>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">{title}</CardTitle>
        <div className={`p-2 rounded-xl border transition-colors ${colorMap[color]}`}>
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-black text-slate-900">{value}</div>
        <p className="text-xs text-slate-400 mt-2 font-medium flex items-center gap-1">
          {trend === 'up' ? '↗' : '↘'} {description}
        </p>
      </CardContent>
    </Card>
  )
}
