const prisma = require('../prisma');

// Get questions for exam
exports.getQuestions = async (req, res) => {
    try {
        const { count = 10, difficulty, quizId } = req.query;
        
        let query = {};
        let quizMetadata = null;

        if (quizId) {
            query = { where: { quizId: parseInt(quizId) } };
            quizMetadata = await prisma.quiz.findUnique({
                where: { id: parseInt(quizId) }
            });
        } else if (difficulty && difficulty !== 'all') {
            query = { where: { difficulty } };
        }

        const questions = await prisma.quizQuestion.findMany(query);
        
        // Simple random shuffle and slice
        const shuffled = questions.sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, parseInt(count));

        // Parse options back to array
        const result = selected.map(q => ({
            ...q,
            options: JSON.parse(q.options)
        }));

        if (quizId) {
            return res.json({
                questions: result,
                quiz: quizMetadata
            });
        }

        res.json(result);
    } catch (error) {
        console.error('Error fetching questions:', error);
        res.status(500).json({ message: 'Error fetching questions' });
    }
};

// Submit exam result
exports.submitResult = async (req, res) => {
    try {
        const { score, totalQuestions, timeTaken, answers, cheatViolations, quizId, aiFeedback } = req.body;
        const userId = req.user.id;

        const result = await prisma.examResult.create({
            data: {
                userId: parseInt(userId),
                quizId: quizId ? parseInt(quizId) : null,
                score: parseInt(score),
                totalQuestions: parseInt(totalQuestions),
                timeTaken: parseInt(timeTaken),
                answers: JSON.stringify(answers),
                cheatViolations: cheatViolations ? JSON.stringify(cheatViolations) : null,
                aiFeedback: aiFeedback || null
            }
        });

        // Also log a study session for the dashboard
        await prisma.studyLog.create({
            data: {
                userId: parseInt(userId),
                activity: 'quiz',
                duration: Math.ceil(timeTaken / 60) // Convert seconds to minutes
            }
        });

        res.status(201).json(result);
    } catch (error) {
        console.error('Error submitting result:', error);
        res.status(500).json({ message: 'Error submitting result' });
    }
};

// Simple in-memory cache
const dashboardCache = {
    admin: { data: null, timestamp: 0 },
    student: {} // Organized by userId: { data: null, timestamp: 0 }
};
const CACHE_TTL = 30000; // 30 seconds

// Get Dashboard Data
exports.getDashboardData = async (req, res) => {
    try {
        const userId = req.user.id;
        const role = req.user.role;
        const now = Date.now();

        if (role === 'admin') {
            // Check cache
            if (dashboardCache.admin.data && (now - dashboardCache.admin.timestamp < CACHE_TTL)) {
                return res.json(dashboardCache.admin.data);
            }

            // ADMIN VIEW: Optimized
            const [totalStudents, globalStats, students] = await Promise.all([
                prisma.user.count({ where: { role: 'user' } }),
                prisma.examResult.aggregate({
                    where: { user: { role: 'user' } },
                    _avg: { score: true }
                }),
                prisma.user.findMany({
                    where: { role: 'user' },
                    select: {
                        id: true,
                        email: true,
                        createdAt: true,
                        examResults: { select: { score: true, totalQuestions: true } },
                        studyLogs: { select: { duration: true } }
                    }
                })
            ]);

            const studentsData = students.map(user => {
                const totalScore = user.examResults.reduce((acc, r) => {
                    const percentage = (r.score > r.totalQuestions) ? r.score : (r.score / r.totalQuestions) * 100;
                    return acc + Math.min(percentage, 100);
                }, 0);
                const avgScore = user.examResults.length > 0 ? Math.round(totalScore / user.examResults.length) : 0;
                const totalStudyMinutes = user.studyLogs.reduce((acc, log) => acc + log.duration, 0);

                return {
                    id: user.id.toString(),
                    name: user.email.split('@')[0],
                    lessonsCompleted: user.examResults.length,
                    averageScore: avgScore,
                    studyTimeHours: parseFloat((totalStudyMinutes / 60).toFixed(1)),
                    lastActive: user.createdAt
                };
            });

            const fifteenMinutesAgo = new Date();
            fifteenMinutesAgo.setMinutes(fifteenMinutesAgo.getMinutes() - 15);
            const activeNowCount = await prisma.studyLog.groupBy({
                by: ['userId'],
                where: { createdAt: { gte: fifteenMinutesAgo } }
            }).then(groups => groups.length);

            const totalHours = studentsData.reduce((acc, s) => acc + s.studyTimeHours, 0);
            
            // Get data for the last 7 days for weekly stats
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

            const [weeklyStudyLogs, weeklyExamResults] = await Promise.all([
                prisma.studyLog.findMany({
                    where: { createdAt: { gte: sevenDaysAgo } },
                    select: { duration: true, createdAt: true }
                }),
                prisma.examResult.findMany({
                    where: { createdAt: { gte: sevenDaysAgo } },
                    select: { createdAt: true }
                })
            ]);

            const days = ['Chủ Nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
            const weeklyStats = days.map(dayName => ({ day: dayName, studyTime: 0, quizzes: 0 }));

            weeklyStudyLogs.forEach(log => {
                const dayName = days[new Date(log.createdAt).getDay()];
                const stat = weeklyStats.find(s => s.day === dayName);
                if (stat) stat.studyTime += Math.round(log.duration / 60);
            });

            weeklyExamResults.forEach(res => {
                const dayName = days[new Date(res.createdAt).getDay()];
                const stat = weeklyStats.find(s => s.day === dayName);
                if (stat) stat.quizzes += 1;
            });
            
            const responseData = {
                role: 'admin',
                stats: {
                    totalStudents,
                    globalAvgScore: Math.round(globalStats._avg.score || 0),
                    totalHours: parseFloat(totalHours.toFixed(1)),
                    activeNow: activeNowCount
                },
                students: studentsData,
                weeklyStats: weeklyStats
            };

            // Update cache
            dashboardCache.admin = { data: responseData, timestamp: now };
            res.json(responseData);
        } else {
            // Check cache for student
            if (dashboardCache.student[userId] && (now - dashboardCache.student[userId].timestamp < CACHE_TTL)) {
                return res.json(dashboardCache.student[userId].data);
            }

            // STUDENT VIEW: Optimized
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

            const [user, weeklyStudyLogs, weeklyExamResults] = await Promise.all([
                prisma.user.findUnique({
                    where: { id: parseInt(userId) },
                    select: {
                        id: true,
                        examResults: {
                            orderBy: { createdAt: 'desc' },
                            take: 10,
                            select: { id: true, score: true, totalQuestions: true, createdAt: true }
                        },
                        studyLogs: {
                            orderBy: { createdAt: 'desc' },
                            take: 50,
                            select: { duration: true, createdAt: true, activity: true }
                        }
                    }
                }),
                prisma.studyLog.findMany({
                    where: { userId: parseInt(userId), createdAt: { gte: sevenDaysAgo } },
                    select: { duration: true, createdAt: true }
                }),
                prisma.examResult.findMany({
                    where: { userId: parseInt(userId), createdAt: { gte: sevenDaysAgo } },
                    select: { createdAt: true }
                })
            ]);

            if (!user) return res.status(404).json({ message: 'User not found' });

            // Calculate total stats from all time (or reasonably large sample)
            const allTimeStats = await prisma.user.findUnique({
                where: { id: parseInt(userId) },
                select: {
                    _count: {
                        select: {
                            examResults: true,
                            studyLogs: true
                        }
                    }
                }
            });

            const totalScoreAgg = await prisma.examResult.aggregate({
                where: { userId: parseInt(userId) },
                _avg: { score: true },
                _sum: { totalQuestions: true }
            });

            // Calculate average score percentage
            const avgScore = Math.round(totalScoreAgg._avg.score || 0);

            const totalStudyMinutesAgg = await prisma.studyLog.aggregate({
                where: { userId: parseInt(userId) },
                _sum: { duration: true }
            });
            const totalStudyMinutes = totalStudyMinutesAgg._sum.duration || 0;

            const days = ['Chủ Nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
            const personalWeeklyStats = days.map(dayName => ({ day: dayName, studyTime: 0 }));
            
            weeklyStudyLogs.forEach(log => {
                const dayName = days[new Date(log.createdAt).getDay()];
                const stat = personalWeeklyStats.find(s => s.day === dayName);
                if (stat) stat.studyTime += parseFloat((log.duration / 60).toFixed(2));
            });

            // Calculate a more realistic rank based on avgScore
            let rank = "Chưa xếp hạng";
            if (avgScore > 0) {
                if (avgScore >= 90) rank = "Top 5%";
                else if (avgScore >= 80) rank = "Top 15%";
                else if (avgScore >= 65) rank = "Top 30%";
                else if (avgScore >= 50) rank = "Top 50%";
                else rank = "Cần cố gắng";
            }

            const responseData = {
                role: 'user',
                stats: {
                    lessonsCompleted: allTimeStats._count.examResults,
                    averageScore: avgScore,
                    studyTimeHours: parseFloat((totalStudyMinutes / 60).toFixed(1)),
                    rank: rank
                },
                recentExams: user.examResults.map(r => {
                    // Normalize score for display
                    const normalizedScore = (r.score > r.totalQuestions) 
                        ? Math.round((r.score / 100) * r.totalQuestions) 
                        : r.score;
                    
                    return {
                        id: r.id,
                        score: normalizedScore,
                        total: r.totalQuestions,
                        date: r.createdAt
                    };
                }),
                weeklyStats: personalWeeklyStats
            };
            // Update cache
            dashboardCache.student[userId] = { data: responseData, timestamp: now };
            res.json(responseData);
        }
    } catch (error) {
        console.error('Error fetching dashboard data:', error);
        res.status(500).json({ message: 'Error fetching dashboard data' });
    }
};

// Log study session
exports.logActivity = async (req, res) => {
    try {
        const { activity, duration } = req.body;
        const userId = req.user ? req.user.id : null;
        
        if (!userId) {
            return res.status(200).json({ message: 'Guest activity ignored' });
        }

        const log = await prisma.studyLog.create({
            data: {
                userId: parseInt(userId),
                activity,
                duration: parseInt(duration)
            }
        });

        // Invalidate student cache
        if (dashboardCache.student[userId]) {
            dashboardCache.student[userId].timestamp = 0;
        }

        res.status(201).json(log);
    } catch (error) {
        console.error('Error logging activity:', error);
        res.status(500).json({ message: 'Error logging activity' });
    }
};

