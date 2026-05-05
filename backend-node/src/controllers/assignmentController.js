const prisma = require('../prisma');

// Create a new Quiz with Questions
exports.createQuiz = async (req, res) => {
  console.log('API: createQuiz called by user:', req.user ? req.user.email : 'UNDEFINED', 'Role:', req.user ? req.user.role : 'UNDEFINED');
  console.log('API: createQuiz payload:', JSON.stringify(req.body, null, 2));
  try {
    const { title, description, questions, isGlobal, startTime, endTime, resultsReleasedAt } = req.body;
    const adminId = req.user.id;

    if (req.user.role !== 'admin') {
      console.log('API: createQuiz DENIED - User is not admin');
      return res.status(403).json({ error: 'Chỉ Admin mới có quyền tạo đề thi' });
    }

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      console.log('API: createQuiz FAILED - No questions provided');
      return res.status(400).json({ error: 'Đề thi phải có ít nhất một câu hỏi' });
    }

    console.log(`API: Creating quiz "${title}" (Global: ${isGlobal}) with ${questions.length} questions`);

    const quiz = await prisma.quiz.create({
      data: {
        title,
        description,
        createdBy: adminId,
        isGlobal: !!isGlobal,
        startTime: startTime ? new Date(startTime) : null,
        endTime: endTime ? new Date(endTime) : null,
        resultsReleasedAt: resultsReleasedAt ? new Date(resultsReleasedAt) : null,
        questions: {
          create: questions.map(q => ({
            text: q.text || 'Câu hỏi chưa có nội dung',
            type: q.type || 'multiple_choice',
            options: Array.isArray(q.options) ? JSON.stringify(q.options) : (q.options || "[]"),
            correctAnswerIndex: q.type === 'short_answer' ? null : (parseInt(q.correctAnswerIndex) === 0 ? 0 : (parseInt(q.correctAnswerIndex) || 0)),
            correctAnswerString: q.type === 'short_answer' ? String(q.correctAnswerString || q.correctAnswer || '') : null,
            difficulty: q.difficulty || 'medium',
            explanation: q.explanation || '',
            topic: q.topic || 'General'
          }))
        }
      },
      include: {
        questions: true
      }
    });

    console.log('API: Quiz created successfully with ID:', quiz.id);
    res.status(201).json(quiz);
  } catch (error) {
    console.error('API Error creating quiz:', error);
    res.status(500).json({ error: 'Lỗi khi tạo đề thi', details: error.message });
  }
};

// Assign a Quiz to Students
exports.assignQuiz = async (req, res) => {
  try {
    const { quizId, studentIds } = req.body;

    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Chỉ Admin mới có quyền giao bài tập' });
    }

    const assignments = await Promise.all(
      studentIds.map(userId => 
        prisma.assignment.create({
          data: {
            quizId: parseInt(quizId),
            userId: parseInt(userId),
            status: 'pending'
          }
        })
      )
    );

    res.status(201).json({ message: `Đã giao bài tập cho ${assignments.length} học sinh`, assignments });
  } catch (error) {
    console.error('Error assigning quiz:', error);
    res.status(500).json({ error: 'Lỗi khi giao bài tập' });
  }
};

// Get assignments for the logged-in student
exports.getMyAssignments = async (req, res) => {
  try {
    const userId = req.user.id;

    console.log(`GET_MY_ASSIGNMENTS: User ID: ${userId}`);

    const assignments = await prisma.assignment.findMany({
      where: { userId },
      include: {
        quiz: {
          include: {
            questions: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    console.log(`GET_MY_ASSIGNMENTS: Found ${assignments.length} manual assignments`);

    // Simplified global quiz retrieval: Get all global and filter in JS for robustness
    const allGlobalQuizzes = await prisma.quiz.findMany({
      where: { isGlobal: true },
      include: {
        questions: true,
        assignments: {
          where: { userId: userId }
        }
      }
    });

    // Only include quizzes that haven't been assigned to this user yet
    const globalQuizzes = allGlobalQuizzes.filter(q => q.assignments.length === 0);

    console.log(`GET_MY_ASSIGNMENTS: Found ${globalQuizzes.length} global quizzes not yet assigned/taken`);

    // Merge them into a unified list of "available tasks"
    const globalAsAssignments = globalQuizzes.map(q => ({
      id: `global-${q.id}`,
      quizId: q.id,
      userId: userId,
      status: 'pending',
      quiz: q,
      isGlobal: true
    }));

    const now = new Date();
    const processedAssignments = assignments.map(a => {
      const isReleased = !a.quiz.resultsReleasedAt || new Date(a.quiz.resultsReleasedAt) <= now;
      if (!isReleased && a.status === 'completed') {
        // Hide sensitive result data if not released
        return {
          ...a,
          score: null,
          quiz: {
            ...a.quiz,
            questions: [] // Hide questions until released
          },
          resultsPending: true,
          releaseTime: a.quiz.resultsReleasedAt
        };
      }
      return a;
    });

    res.json([...processedAssignments, ...globalAsAssignments]);
  } catch (error) {
    console.error('Error fetching assignments:', error);
    res.status(500).json({ error: 'Lỗi khi tải danh sách bài tập' });
  }
};

// Submit an assignment
exports.submitAssignment = async (req, res) => {
  try {
    const { assignmentId, score, answers, timeTaken } = req.body;
    const userId = req.user.id;
    const finalTimeTaken = parseInt(timeTaken) || 0;

    let assignment;
    const isGlobal = assignmentId.toString().startsWith('global-');

    if (isGlobal) {
      // For global quizzes, we create an assignment record on the fly if it doesn't exist
      const quizId = parseInt(assignmentId.toString().replace('global-', ''));
      
      // Check if they already have an assignment for this (prevent duplicates)
      const existing = await prisma.assignment.findFirst({
        where: { quizId, userId }
      });

      if (existing) {
        assignment = await prisma.assignment.update({
          where: { id: existing.id },
          data: {
            status: 'completed',
            score: parseInt(score),
            completedAt: new Date()
          }
        });
      } else {
        assignment = await prisma.assignment.create({
          data: {
            quizId,
            userId,
            status: 'completed',
            score: parseInt(score),
            completedAt: new Date()
          }
        });
      }
    } else {
      // Regular manual assignment
      const id = parseInt(assignmentId);
      if (isNaN(id)) {
        return res.status(400).json({ error: 'ID bài tập không hợp lệ' });
      }

      assignment = await prisma.assignment.findUnique({
        where: { id }
      });

      if (!assignment || assignment.userId !== userId) {
        return res.status(404).json({ error: 'Không tìm thấy bài tập hoặc bạn không có quyền' });
      }

      assignment = await prisma.assignment.update({
        where: { id },
        data: {
          status: 'completed',
          score: parseInt(score),
          completedAt: new Date()
        }
      });
    }

    // Also log as an exam result for general tracking
    await prisma.examResult.create({
      data: {
        userId,
        quizId: assignment.quizId,
        score: parseInt(score),
        totalQuestions: Array.isArray(answers) ? answers.length : Object.keys(answers || {}).length,
        timeTaken: finalTimeTaken,
        answers: JSON.stringify(answers),
        aiFeedback: req.body.aiFeedback || null
      }
    });

    const quiz = await prisma.quiz.findUnique({
      where: { id: assignment.quizId }
    });

    const isReleased = !quiz.resultsReleasedAt || new Date(quiz.resultsReleasedAt) <= new Date();

    res.json({ 
      message: 'Đã nộp bài thành công', 
      assignment: {
        ...assignment,
        score: isReleased ? assignment.score : null,
        isReleased
      } 
    });
  } catch (error) {
    console.error('Error submitting assignment:', error);
    res.status(500).json({ error: 'Lỗi khi nộp bài' });
  }
};

// Get all student progress for Admin
exports.getAllStudentProgress = async (req, res) => {
  console.log('API: getAllStudentProgress called');
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Truy cập bị từ chối' });
    }

    const students = await prisma.user.findMany({
      where: { role: 'user' },
      select: {
        id: true,
        email: true,
        examResults: {
          orderBy: { createdAt: 'desc' },
          include: {
            quiz: {
              select: { title: true }
            }
          }
        },
        assignments: {
          include: {
            quiz: {
              select: { title: true }
            }
          }
        },
        studyLogs: {
          select: { duration: true }
        }
      }
    });

    res.json(students);
    console.log('API: getAllStudentProgress finished');
  } catch (error) {
    console.error('Error fetching all student progress:', error);
    res.status(500).json({ error: 'Lỗi khi tải tiến độ học sinh' });
  }
};


// Get all users (students) for assignment selection
exports.getAllUsers = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Truy cập bị từ chối' });
    }

    const users = await prisma.user.findMany({
      where: { role: 'user' },
      select: {
        id: true,
        email: true
      }
    });

    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Lỗi khi tải danh sách học sinh' });
  }
};

// Get all quizzes created by admin
exports.getAdminQuizzes = async (req, res) => {
  console.log('API: getAdminQuizzes called');
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Truy cập bị từ chối. Chỉ dành cho Admin.' });
    }

    const quizzes = await prisma.quiz.findMany({
      include: {
        questions: true,
        assignments: {
          include: {
            user: {
              select: { email: true, id: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(quizzes);
    console.log('API: getAdminQuizzes finished');
  } catch (error) {
    res.status(500).json({ error: 'Lỗi khi tải danh sách đề thi' });
  }
};

// Get detailed result after release
exports.getAssignmentResult = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;

    if (isNaN(id)) {
      return res.status(400).json({ error: 'ID bài tập không hợp lệ' });
    }

    const assignment = await prisma.assignment.findUnique({
      where: { id },
      include: {
        quiz: {
          include: {
            questions: true
          }
        }
      }
    });

    if (!assignment || assignment.userId !== userId) {
      return res.status(404).json({ error: 'Không tìm thấy bài tập hoặc bạn không có quyền' });
    }

    if (assignment.status !== 'completed') {
      return res.status(400).json({ error: 'Bài tập chưa được nộp' });
    }

    const now = new Date();
    const isReleased = !assignment.quiz.resultsReleasedAt || new Date(assignment.quiz.resultsReleasedAt) <= now;

    if (!isReleased) {
      return res.status(403).json({ 
        error: 'Kết quả chưa được công bố', 
        releaseTime: assignment.quiz.resultsReleasedAt 
      });
    }

    // Also find the exam result record to get the saved answers
    const examResult = await prisma.examResult.findFirst({
      where: { 
        userId,
        createdAt: {
          gte: new Date(assignment.completedAt.getTime() - 5000),
          lte: new Date(assignment.completedAt.getTime() + 5000)
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      assignment,
      answers: examResult ? JSON.parse(examResult.answers) : null,
      isReleased: true
    });
  } catch (error) {
    console.error('Error getting assignment result:', error);
    res.status(500).json({ error: 'Lỗi khi tải kết quả bài tập' });
  }
};

// Update a Quiz
exports.updateQuiz = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { title, description, questions, isGlobal, startTime, endTime } = req.body;

    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Truy cập bị từ chối' });
    }

    await prisma.quiz.update({
      where: { id },
      data: {
        title,
        description,
        isGlobal: !!isGlobal,
        startTime: startTime ? new Date(startTime) : null,
        endTime: endTime ? new Date(endTime) : null
      }
    });

    if (questions && Array.isArray(questions)) {
      await prisma.quizQuestion.deleteMany({ where: { quizId: id } });
      await prisma.quizQuestion.createMany({
        data: questions.map(q => ({
          quizId: id,
          text: q.text,
          type: q.type,
          options: Array.isArray(q.options) ? JSON.stringify(q.options) : (q.options || "[]"),
          correctAnswerIndex: q.correctAnswerIndex,
          correctAnswerString: q.correctAnswerString,
          difficulty: q.difficulty || 'medium',
          explanation: q.explanation || '',
          topic: q.topic || 'General'
        }))
      });
    }

    res.json({ message: 'Cập nhật đề thi thành công' });
  } catch (error) {
    console.error('Error updating quiz:', error);
    res.status(500).json({ error: 'Lỗi khi cập nhật đề thi' });
  }
};

// Delete a Quiz
exports.deleteQuiz = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Truy cập bị từ chối' });
    }

    await prisma.assignment.deleteMany({ where: { quizId: id } });
    await prisma.examResult.deleteMany({ where: { quizId: id } });
    await prisma.quizQuestion.deleteMany({ where: { quizId: id } });
    await prisma.quiz.delete({ where: { id } });

    res.json({ message: 'Xóa đề thi thành công' });
  } catch (error) {
    console.error('Error deleting quiz:', error);
    res.status(500).json({ error: 'Lỗi khi xóa đề thi' });
  }
};

// Update a User (Student)
exports.updateUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { email, role, full_name } = req.body;

    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Truy cập bị từ chối' });
    }

    const user = await prisma.user.update({
      where: { id },
      data: { email, role, full_name }
    });

    res.json({ message: 'Cập nhật người dùng thành công', user });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Lỗi khi cập nhật người dùng' });
  }
};

// Delete a User (Student)
exports.deleteUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Truy cập bị từ chối' });
    }

    await prisma.assignment.deleteMany({ where: { userId: id } });
    await prisma.examResult.deleteMany({ where: { userId: id } });
    await prisma.studyLog.deleteMany({ where: { userId: id } });
    await prisma.user.delete({ where: { id } });

    res.json({ message: 'Xóa người dùng thành công' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Lỗi khi xóa người dùng' });
  }
};

// Export Progress (CSV format)
exports.exportProgress = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Truy cập bị từ chối' });
    }

    const students = await prisma.user.findMany({
      where: { role: 'user' },
      include: {
        examResults: true,
        assignments: true
      }
    });

    let csv = "ID,Email,Total Exams,Average Score,Completed Assignments\n";
    students.forEach(s => {
      const avgScore = s.examResults.length > 0 
        ? Math.round(s.examResults.reduce((acc, r) => acc + r.score, 0) / s.examResults.length) 
        : 0;
      const completed = s.assignments.filter(a => a.status === 'completed').length;
      csv += `${s.id},${s.email},${s.examResults.length},${avgScore},${completed}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=student_progress.csv');
    res.status(200).send(csv);
  } catch (error) {
    console.error('Error exporting progress:', error);
    res.status(500).json({ error: 'Lỗi khi xuất dữ liệu' });
  }
};
