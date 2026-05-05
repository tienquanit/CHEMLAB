"use client"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4005"

// --- Authentication ---

export interface User {
  id: string
  email: string
  role: string
  full_name?: string
}

export const setAuthToken = (token: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('auth_token', token)
  }
}

export const getAuthToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('auth_token')
  }
  return null
}

export const clearAuthToken = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_role')
    localStorage.removeItem('user_email')
    localStorage.removeItem('isAuthenticated')
    localStorage.removeItem('user')
  }
}

const getHeaders = () => {
  const token = getAuthToken()
  const headers: Record<string, string> = {}

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  return headers
}

export async function login(email: string, password: string) {
  const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  if (!res.ok) throw await res.json()
  return res.json()
}

export async function register(email: string, password: string) {
  const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  if (!res.ok) throw await res.json()
  return res.json()
}

export async function forgotPassword(email: string) {
  const res = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  })
  if (!res.ok) throw await res.json()
  return res.json()
}

export async function resetPassword(token: string, password: string) {
  const res = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, password })
  })
  if (!res.ok) throw await res.json()
  return res.json()
}

// --- Admin Dashboards & Management ---

export async function fetchAllStudentProgress() {
  const res = await fetch(`${API_BASE_URL}/api/assignments/admin/progress`, { headers: getHeaders() })
  if (!res.ok) throw await res.json()
  return res.json()
}

export async function fetchAllUsers() {
  const res = await fetch(`${API_BASE_URL}/api/assignments/admin/users`, { headers: getHeaders() })
  if (!res.ok) throw await res.json()
  return res.json()
}

export async function fetchStudentProgress() {
  const [dashRes, assignRes] = await Promise.all([
    fetch(`${API_BASE_URL}/api/chemlab/dashboard`, { headers: getHeaders() }),
    fetch(`${API_BASE_URL}/api/assignments/my-assignments`, { headers: getHeaders() })
  ])
  
  if (!dashRes.ok) throw await dashRes.json()
  if (!assignRes.ok) throw await assignRes.json()

  const dashData = await dashRes.json()
  const assignments = await assignRes.json()

  return {
    ...dashData,
    assignments
  }
}

export async function fetchAdminQuizzes() {
  const res = await fetch(`${API_BASE_URL}/api/assignments/admin/quizzes`, { headers: getHeaders() })
  if (!res.ok) throw await res.json()
  return res.json()
}

export interface QuizData {
  title: string
  description?: string
  questions: any[]
  isGlobal?: boolean
  startTime?: string // ISO string
  endTime?: string // ISO string
}

export async function createAdminQuiz(data: QuizData) {
  console.log('API_CALL: createAdminQuiz', data);
  const res = await fetch(`${API_BASE_URL}/api/assignments/quiz`, {
    method: 'POST',
    headers: { ...getHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!res.ok) throw await res.json()
  return res.json()
}

export async function updateAdminQuiz(id: number, data: QuizData) {
  const res = await fetch(`${API_BASE_URL}/api/assignments/quiz/${id}`, {
    method: 'PUT',
    headers: { ...getHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!res.ok) throw await res.json()
  return res.json()
}

export async function deleteAdminQuiz(id: number) {
  const res = await fetch(`${API_BASE_URL}/api/assignments/quiz/${id}`, {
    method: 'DELETE',
    headers: getHeaders()
  })
  if (!res.ok) throw await res.json()
  return res.json()
}

export async function deleteUser(id: number) {
  const res = await fetch(`${API_BASE_URL}/api/assignments/admin/user/${id}`, {
    method: 'DELETE',
    headers: getHeaders()
  })
  if (!res.ok) throw await res.json()
  return res.json()
}

export async function exportProgress() {
  const res = await fetch(`${API_BASE_URL}/api/assignments/admin/export`, { headers: getHeaders() })
  if (!res.ok) throw await res.json()
  return res.blob()
}

export async function submitExamResult(data: {
  score: number,
  totalQuestions: number,
  timeTaken: number,
  answers: any,
  cheatViolations?: any
}) {
  const res = await fetch(`${API_BASE_URL}/api/chemlab/results`, {
    method: 'POST',
    headers: { ...getHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!res.ok) throw await res.json()
  return res.json()
}

// DEPRECATED: Individual assignment is removed in favor of Global Exams
export async function assignQuizToStudents(quizId: number, studentIds: number[]) {
  const res = await fetch(`${API_BASE_URL}/api/assignments/assign`, {
    method: 'POST',
    headers: { ...getHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ quizId, studentIds })
  })
  if (!res.ok) throw await res.json()
  return res.json()
}

export async function getAssignmentResult(id: number) {
  const res = await fetch(`${API_BASE_URL}/api/assignments/result/${id}`, { headers: getHeaders() })
  if (!res.ok) throw await res.json()
  return res.json()
}

// --- Chemlab AI Methods ---

export async function generateQuizAI(topic: string, numberOfQuestions: number = 5, customPrompt: string = "") {
  const res = await fetch(`${API_BASE_URL}/api/ai/generate-quiz`, {
    method: 'POST',
    headers: { ...getHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ reactionTitle: topic, numberOfQuestions, customPrompt })
  })
  if (!res.ok) throw await res.json()
  return res.json()
}

export async function generateFeedbackAI(data: { questions: any[], userAnswers: any, score: number, timeUsedSeconds: number }) {
  const res = await fetch(`${API_BASE_URL}/api/ai/generate-feedback`, {
    method: 'POST',
    headers: { ...getHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!res.ok) throw await res.json()
  return res.json()
}

export async function runAlchemist(element1: string, element2: string) {
  const res = await fetch(`${API_BASE_URL}/api/ai/alchemist`, {
    method: 'POST',
    headers: { ...getHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ element1, element2 })
  })
  if (!res.ok) throw await res.json()
  return res.json()
}

export async function getMoleculeInfo(substance: string) {
  const res = await fetch(`${API_BASE_URL}/api/ai/molecule`, {
    method: 'POST',
    headers: { ...getHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ substance })
  })
  if (!res.ok) throw await res.json()
  return res.json()
}

export async function logActivity(activity: string, duration: number) {
  const res = await fetch(`${API_BASE_URL}/api/chemlab/log`, {
    method: 'POST',
    headers: { ...getHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ activity, duration })
  })
  if (!res.ok) throw await res.json()
  return res.json()
}

