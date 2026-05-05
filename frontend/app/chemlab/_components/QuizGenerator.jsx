"use client"
import React, { useState, useEffect, useRef } from 'react';

import { Brain, Loader2, CheckCircle2, XCircle, Sparkles, RefreshCw } from 'lucide-react';
import { generateQuizAI, createAdminQuiz } from '@/lib/api';
import { toast } from 'sonner';

const QuizGenerator = ({ reactionTitle, reactionDescription, onClose, onQuizCreated, practiceMode = false }) => {
    const [loading, setLoading] = useState(false);
    const [quiz, setQuiz] = useState(null);
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [showResults, setShowResults] = useState(false);
    const [score, setScore] = useState(0);
    const [error, setError] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [customPrompt, setCustomPrompt] = useState('');
    const [isGlobal, setIsGlobal] = useState(false);
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [role, setRole] = useState(null);
    const isGenerating = useRef(false);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const userData = localStorage.getItem('user');
            if (userData) {
                try {
                    const parsedUser = JSON.parse(userData);
                    setRole(parsedUser.role);
                } catch (e) {
                    setRole(localStorage.getItem('user_role'));
                }
            } else {
                setRole(localStorage.getItem('user_role'));
            }
        }
    }, []);

    const generateQuiz = async () => {
        if (isGenerating.current) return;
        isGenerating.current = true;
        
        setLoading(true);
        setError(null);
        setQuiz(null);
        setSelectedAnswers({});
        setShowResults(false);
        setScore(0);

        try {
            const data = await generateQuizAI(
                reactionTitle || "Học tập tổng hợp", 
                10,
                customPrompt
            );

            if (data.success && data.data && data.data.questions) {
                setQuiz(data.data);
                console.log('Quiz generated successfully:', data.isFallback ? ' (Fallback used)' : ' (AI used)');
            } else {
                throw new Error('Dữ liệu trả về không hợp lệ hoặc thiếu câu hỏi');
            }
        } catch (err) {
            console.error('Error generating quiz:', err);
            const errorMessage = err.message || (typeof err === 'object' ? JSON.stringify(err) : String(err));
            
            if (errorMessage.includes('Authentication required') || errorMessage.includes('Unauthorized') || errorMessage.includes('401')) {
                setError('Vui lòng đăng nhập để sử dụng tính năng tạo câu hỏi hệ thống.');
            } else {
                setError(`Lỗi: ${errorMessage}. Hãy đảm bảo Backend (cổng 4005) đang chạy.`);
            }
        } finally {
            setLoading(false);
            isGenerating.current = false;
        }
    };

    useEffect(() => {
        if (practiceMode && !quiz && !loading && !error) {
            generateQuiz();
        }
    }, [practiceMode]);

    const handleAnswerSelect = (questionIndex, answerIndex) => {
        if (showResults) return; 
        setSelectedAnswers({
            ...selectedAnswers,
            [questionIndex]: answerIndex
        });
    };

    const submitQuiz = async () => {
        if (!quiz || !quiz.questions) return;

        let correctCount = 0;
        quiz.questions.forEach((question, index) => {
            const userAnswer = selectedAnswers[index];
            if (question.type === 'short_answer') {
                if (String(userAnswer || '').toLowerCase().trim() === String(question.correctAnswer || '').toLowerCase().trim()) {
                    correctCount++;
                }
            } else {
                if (userAnswer === question.correctAnswer) {
                    correctCount++;
                }
            }
        });

        const calculatedScore = Math.round((correctCount / quiz.questions.length) * 100);
        setScore(correctCount);
        setShowResults(true);

        // Save result for dashboard updates
        if (role === 'user') {
            try {
                const { submitExamResult } = await import('@/lib/api');
                await submitExamResult({
                    quizId: quiz.quizId,
                    score: correctCount,
                    totalQuestions: quiz.questions.length,
                    timeTaken: 0,
                    answers: selectedAnswers
                });
                toast.success('Đã cập nhật tiến độ học tập!');
            } catch (err) {
                console.error("Failed to save practice result", err);
            }
        }
    };


    const resetQuiz = () => {
        setQuiz(null);
        setSelectedAnswers({});
        setShowResults(false);
        setScore(0);
        setError(null);
        setSaved(false);
    };

    const handleSaveOfficial = async () => {
        if (!quiz) return;
        setIsSaving(true);
        try {
            const formattedQuestions = quiz.questions.map(q => ({
                text: q.question,
                type: q.type || 'multiple_choice',
                options: q.options || [],
                correctAnswerIndex: q.type === 'short_answer' ? null : q.correctAnswer,
                correctAnswerString: q.type === 'short_answer' ? String(q.correctAnswer) : null,
                difficulty: 'medium',
                explanation: q.explanation || ''
            }));

            await createAdminQuiz({
                title: reactionTitle || "Đề thi hệ thống",
                description: reactionDescription || "Hệ thống tự động sinh câu hỏi",
                questions: formattedQuestions,
                isGlobal: !!isGlobal,
                startTime: startTime || undefined,
                endTime: endTime || undefined
            });
            
            setSaved(true);
            toast.success('Đã lưu đề thi vào danh sách chính thức!');
            if (onQuizCreated) onQuizCreated();
        } catch (err) {
            console.error('Error saving official quiz:', err);
            toast.error('Lỗi khi lưu đề thi chính thức');
        } finally {
            setIsSaving(false);
        }
    };

    const isModal = !!onClose;

    const containerClasses = isModal 
      ? "fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      : "w-full";
    
    const contentClasses = isModal
      ? "bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
      : "bg-white rounded-xl w-full flex flex-col";

    return (
        <div className={containerClasses} suppressHydrationWarning>
            <div className={contentClasses}>
                {/* Header - Only in Modal */}
                {isModal && (
                    <div className="bg-slate-900 text-white p-6 flex items-center justify-between rounded-t-xl">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-white/20 rounded-lg">
                                <Brain className="w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold">Câu Hỏi Trắc Nghiệm</h2>
                                <p className="text-sm text-white/90">{reactionTitle}</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                        >
                            <XCircle className="w-6 h-6" />
                        </button>
                    </div>
                )}

                {/* Content */}
                <div className={`flex-1 overflow-y-auto ${isModal ? 'p-6' : 'p-0'}`}>
                    {!quiz && !loading && !error && (
                        <div className="text-center py-12">
                            <div className="inline-flex items-center justify-center w-20 h-20 bg-teal-50 rounded-full mb-6">
                                <Sparkles className="w-10 h-10 text-teal-600" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-4">
                                Tạo Câu Hỏi Trắc Nghiệm
                            </h3>
                            <p className="text-gray-600 mb-8 max-w-md mx-auto">
                                Hệ thống sẽ tạo ra 5 câu hỏi trắc nghiệm để bạn luyện tập kiến thức.
                            </p>
                            
                            {role === 'admin' && (
                                <div className="max-w-md mx-auto mb-8 text-left">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Yêu cầu bổ sung cho hệ thống (Tùy chọn):
                                    </label>
                                    <textarea
                                        value={customPrompt}
                                        onChange={(e) => setCustomPrompt(e.target.value)}
                                        placeholder="Ví dụ: Tập trung vào kiến thức nâng cao, hay các phản ứng đặc trưng..."
                                        className="w-full p-4 rounded-xl border border-gray-200 focus:border-teal-500 focus:ring-0 transition-all resize-none h-24 text-sm bg-gray-50 mb-4"
                                    />

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Thời gian bắt đầu</label>
                                            <input 
                                                type="datetime-local" 
                                                value={startTime}
                                                onChange={(e) => setStartTime(e.target.value)}
                                                className="w-full p-2 rounded-lg border border-gray-200 text-xs bg-gray-50 focus:border-teal-500 outline-none"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Thời gian kết thúc</label>
                                            <input 
                                                type="datetime-local" 
                                                value={endTime}
                                                onChange={(e) => setEndTime(e.target.value)}
                                                className="w-full p-2 rounded-lg border border-gray-200 text-xs bg-gray-50 focus:border-teal-500 outline-none"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 mt-3 mb-6">
                                        <input 
                                            type="checkbox" 
                                            id="isGlobalSys" 
                                            checked={isGlobal}
                                            onChange={(e) => setIsGlobal(e.target.checked)}
                                            className="w-4 h-4 accent-teal-600"
                                        />
                                        <label htmlFor="isGlobalSys" className="text-xs font-bold text-gray-600">Giao bài cho toàn bộ học sinh</label>
                                    </div>
                                </div>
                            )}

                            <button
                                onClick={generateQuiz}
                                className="inline-flex items-center gap-2 bg-teal-600 text-white font-bold px-8 py-3 rounded-lg hover:bg-teal-700 transition-all shadow flex items-center gap-2"
                            >
                                <Brain className="w-5 h-5" />
                                Bắt đầu tạo đề tự động
                            </button>
                        </div>
                    )}

                    {loading && (
                        <div className="text-center py-12">
                            <Loader2 className="w-12 h-12 text-teal-600 animate-spin mx-auto mb-4" />
                            <p className="text-gray-900 font-bold">Đang tạo câu hỏi hệ thống...</p>
                        </div>
                    )}

                    {error && (
                        <div className="text-center py-12">
                            <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-6">
                                <XCircle className="w-10 h-10 text-red-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-4">Có lỗi xảy ra</h3>
                            <p className="text-gray-600 mb-6 max-w-md mx-auto">{error}</p>
                            <div className="flex gap-4 justify-center">
                                <button
                                    onClick={generateQuiz}
                                    className="inline-flex items-center gap-2 bg-teal-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-teal-700 transition-colors"
                                >
                                    <RefreshCw className="w-5 h-5" />
                                    Thử lại
                                </button>
                                {onClose && (
                                    <button
                                        onClick={onClose}
                                        className="inline-flex items-center gap-2 bg-gray-200 text-gray-700 font-semibold px-6 py-3 rounded-xl hover:bg-gray-300 transition-colors"
                                    >
                                        Đóng
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {quiz && quiz.questions && (
                        <div className="space-y-6">
                            {quiz.questions.map((question, questionIndex) => {
                                const userAnswer = selectedAnswers[questionIndex];
                                const type = question.type || 'multiple_choice';
                                
                                let isCorrect = false;
                                if (type === 'short_answer') {
                                    isCorrect = String(userAnswer || '').toLowerCase().trim() === String(question.correctAnswer || '').toLowerCase().trim();
                                } else {
                                    isCorrect = userAnswer === question.correctAnswer;
                                }
                                
                                const showAnswer = showResults;

                                return (
                                    <div
                                        key={questionIndex}
                                        className={`p-6 bg-white rounded-xl shadow-sm border ${showAnswer
                                            ? isCorrect
                                                ? 'border-green-500 bg-green-50'
                                                : 'border-red-500 bg-red-50'
                                            : 'border-gray-100 hover:border-teal-200 transition-colors'
                                            }`}
                                    >
                                        <div className="flex items-start gap-4 mb-4">
                                            <div className="flex-shrink-0 w-8 h-8 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center font-bold">
                                                {questionIndex + 1}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start mb-2">
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-teal-600 bg-teal-50 px-2 py-0.5 rounded">
                                                        {type === 'multiple_choice' ? 'Trắc nghiệm (4 lựa chọn)' : type === 'true_false' ? 'Đúng / Sai' : 'Trả lời ngắn'}
                                                    </span>
                                                </div>
                                                <h4 className="text-lg font-semibold text-gray-900 mb-4">
                                                    {question.question}
                                                </h4>
                                                
                                                <div className="space-y-3">
                                                    {type !== 'short_answer' ? (
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                            {question.options.slice(0, type === 'multiple_choice' ? 4 : 2).map((option, optionIndex) => {
                                                                const isSelected = userAnswer === optionIndex;
                                                                const isCorrectOption = optionIndex === question.correctAnswer;
                                                                const label = type === 'multiple_choice' ? String.fromCharCode(65 + optionIndex) : (optionIndex === 0 ? '✓' : '✗');
                                                                
                                                                let optionStyle = 'border-gray-200 hover:border-teal-500 hover:bg-teal-50';
                                                                if (showResults) {
                                                                    if (isCorrectOption) optionStyle = 'border-green-500 bg-green-50 text-green-700';
                                                                    else if (isSelected && !isCorrect) optionStyle = 'border-red-500 bg-red-50 text-red-700';
                                                                    else optionStyle = 'border-gray-200 opacity-50';
                                                                } else if (isSelected) {
                                                                    optionStyle = 'border-teal-500 bg-teal-50 text-teal-700';
                                                                }

                                                                return (
                                                                    <button
                                                                        key={optionIndex}
                                                                        onClick={() => handleAnswerSelect(questionIndex, optionIndex)}
                                                                        disabled={showResults}
                                                                        className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${optionStyle}`}
                                                                    >
                                                                        <div className="flex items-center gap-3">
                                                                            <div className={`w-8 h-8 rounded-lg border flex items-center justify-center flex-shrink-0 font-bold ${
                                                                                isSelected || (showResults && isCorrectOption)
                                                                                    ? 'bg-current text-white border-current' 
                                                                                    : 'bg-gray-50 text-gray-400 border-gray-200'
                                                                            }`}>
                                                                                {label}
                                                                            </div>
                                                                            <span className="font-medium">{option}</span>
                                                                        </div>
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    ) : (
                                                        <div className="relative">
                                                            <input 
                                                                type="text" 
                                                                placeholder="Nhập câu trả lời của bạn..."
                                                                value={userAnswer || ''}
                                                                onChange={(e) => handleAnswerSelect(questionIndex, e.target.value)}
                                                                disabled={showResults}
                                                                className={`w-full p-4 rounded-xl border-2 outline-none transition-all ${
                                                                    showResults 
                                                                        ? isCorrect 
                                                                            ? 'border-green-500 bg-green-50 text-green-700' 
                                                                            : 'border-red-500 bg-red-50 text-red-700'
                                                                        : 'border-gray-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-200'
                                                                }`}
                                                            />
                                                            {showResults && !isCorrect && (
                                                                <p className="mt-2 text-sm font-bold text-green-600">
                                                                    Đáp án đúng: {question.correctAnswer}
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                {showAnswer && question.explanation && (
                                                    <div className={`mt-6 p-4 rounded-lg bg-blue-50 border border-blue-100`}>
                                                        <div className="flex items-start gap-2">
                                                            <div className="mt-0.5 text-blue-600">
                                                                <Brain className="w-5 h-5" />
                                                            </div>
                                                            <div>
                                                                <span className="font-semibold text-blue-900 block mb-1">Giải thích:</span>
                                                                <p className="text-sm text-blue-800">
                                                                    {question.explanation}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Footer */}
                {quiz && quiz.questions && (
                    <div className="border-t border-gray-200 p-6 bg-gray-50 mt-4 rounded-b-2xl">
                        {!showResults ? (
                            <div className="flex items-center justify-between">
                                <p className="text-gray-600">
                                    Đã trả lời: {Object.keys(selectedAnswers).length} / {quiz.questions.length} câu
                                </p>
                                <div className="flex gap-3">
                                    <button
                                        onClick={resetQuiz}
                                        className="px-6 py-2 bg-gray-200 text-gray-700 font-bold rounded-lg hover:bg-gray-300 transition-colors"
                                    >
                                        Tạo lại
                                    </button>
                                    {role === 'admin' && !practiceMode && (
                                        <button
                                            onClick={handleSaveOfficial}
                                            disabled={isSaving || saved}
                                            className={`px-6 py-2 font-bold rounded-lg transition-all shadow-sm ${
                                                saved 
                                                ? 'bg-slate-200 text-slate-600 cursor-default'
                                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                                            }`}
                                        >
                                            {isSaving ? 'Đang lưu...' : saved ? 'Đã lưu' : 'Lưu bài thi'}
                                        </button>
                                    )}
                                    <button
                                        onClick={submitQuiz}
                                        disabled={Object.keys(selectedAnswers).length !== quiz.questions.length}
                                        className="px-6 py-2 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-sm"
                                    >
                                        Kiểm tra thử
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center">
                                <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-900 shadow-lg rounded-full mb-4">
                                    <span className="text-2xl font-bold text-white">{score}/{quiz.questions.length}</span>
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900 mb-2 tracking-tight">
                                    {score === quiz.questions.length
                                        ? 'Xuất sắc! 🎉'
                                        : score >= quiz.questions.length * 0.7
                                            ? 'Tốt lắm! 👍'
                                            : 'Cần cố gắng thêm! 💪'}
                                </h3>
                                <p className="text-gray-600 mb-6">
                                    Bạn đã trả lời đúng {score} / {quiz.questions.length} câu hỏi
                                </p>
                                <div className="flex gap-3 justify-center">
                                    <button
                                        onClick={resetQuiz}
                                        className="inline-flex items-center gap-2 px-6 py-2 bg-teal-600 text-white font-bold rounded-lg hover:bg-teal-700 transition-colors shadow-sm"
                                    >
                                        <RefreshCw className="w-5 h-5" />
                                        Làm lại
                                    </button>
                                    {onClose && (
                                        <button
                                            onClick={onClose}
                                            className="px-6 py-2 bg-white border border-slate-200 text-slate-600 font-bold rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
                                        >
                                            Đóng
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default QuizGenerator;
