export interface StudentProgress {
  id: string;
  name: string;
  avatar?: string;
  lessonsCompleted: number;
  averageScore: number;
  studyTimeHours: number;
  lastActive: string;
}

export const studentData: StudentProgress[] = [
  {
    id: 's1',
    name: 'Nguyễn Văn A',
    lessonsCompleted: 12,
    averageScore: 92,
    studyTimeHours: 24.5,
    lastActive: '2024-03-11T14:30:00Z',
  },
  {
    id: 's2',
    name: 'Trần Thị B',
    lessonsCompleted: 10,
    averageScore: 85,
    studyTimeHours: 18.2,
    lastActive: '2024-03-12T09:15:00Z',
  },
  {
    id: 's3',
    name: 'Lê Văn C',
    lessonsCompleted: 15,
    averageScore: 78,
    studyTimeHours: 30.0,
    lastActive: '2024-03-10T11:45:00Z',
  },
  {
    id: 's4',
    name: 'Phạm Thị D',
    lessonsCompleted: 8,
    averageScore: 95,
    studyTimeHours: 12.8,
    lastActive: '2024-03-12T05:20:00Z',
  },
  {
    id: 's5',
    name: 'Hoàng Văn E',
    lessonsCompleted: 5,
    averageScore: 68,
    studyTimeHours: 8.5,
    lastActive: '2024-03-11T16:00:00Z',
  }
];

export const weeklyStats = [
  { day: 'Thứ 2', studyTime: 4.5, quizzes: 2 },
  { day: 'Thứ 3', studyTime: 6.2, quizzes: 4 },
  { day: 'Thứ 4', studyTime: 3.8, quizzes: 1 },
  { day: 'Thứ 5', studyTime: 8.5, quizzes: 5 },
  { day: 'Thứ 6', studyTime: 5.4, quizzes: 3 },
  { day: 'Thứ 7', studyTime: 10.2, quizzes: 7 },
  { day: 'Chủ Nhật', studyTime: 7.6, quizzes: 4 },
];
