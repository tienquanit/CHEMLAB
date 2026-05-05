export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Question {
  id: string | number;
  text: string;
  options: string[];
  correctAnswerIndex: number; // 0-based index of the correct option
  correctAnswerString?: string; // For short answer questions
  correctAnswer?: string; // Also used for short answer questions in some contexts
  difficulty: Difficulty;
  type?: 'multiple_choice' | 'true_false' | 'short_answer';
  explanation?: string;
  quiz?: { title: string };
}

export const mockQuestions: Question[] = [
  // Easy Questions
  {
    id: 'q1',
    text: 'Ký hiệu hóa học của nguyên tố Oxygen là gì?',
    options: ['O', 'C', 'H', 'N'],
    correctAnswerIndex: 0,
    difficulty: 'easy',
    explanation: 'Oxygen có ký hiệu hóa học là O.',
  },
  {
    id: 'q2',
    text: 'Nước có công thức hóa học là gì?',
    options: ['CO2', 'H2O', 'NaCl', 'HCl'],
    correctAnswerIndex: 1,
    difficulty: 'easy',
    explanation: 'Nước là hợp chất tạo bởi 2 nguyên tử H và 1 nguyên tử O (H2O).',
  },
  {
    id: 'q3',
    text: 'Khí nào chiếm tỉ lệ cao nhất trong không khí?',
    options: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'],
    correctAnswerIndex: 2,
    difficulty: 'easy',
    explanation: 'Nitrogen chiếm khoảng 78% thể tích không khí.',
  },
  {
    id: 'q4',
    text: 'Acid sulfuric có công thức là:',
    options: ['HCl', 'HNO3', 'H2SO4', 'H3PO4'],
    correctAnswerIndex: 2,
    difficulty: 'easy',
  },
  {
    id: 'q5',
    text: 'Muối ăn hàng ngày có thành phần chính là:',
    options: ['KCl', 'NaNO3', 'CaCO3', 'NaCl'],
    correctAnswerIndex: 3,
    difficulty: 'easy',
  },

  // Medium Questions
  {
    id: 'q6',
    text: 'Trong bảng tuần hoàn, các nguyên tố nhóm VIIA được gọi là:',
    options: ['Kim loại kiềm', 'Khí hiếm', 'Halogen', 'Kim loại kiềm thổ'],
    correctAnswerIndex: 2,
    difficulty: 'medium',
    explanation: 'Nhóm VIIA gồm các nguyên tố F, Cl, Br, I thuộc nhóm Halogen.',
  },
  {
    id: 'q7',
    text: 'Chất nào sau đây làm quỳ tím hóa xanh?',
    options: ['NaCl', 'HCl', 'NaOH', 'H2SO4'],
    correctAnswerIndex: 2,
    difficulty: 'medium',
    explanation: 'NaOH là dung dịch bazơ nên làm quỳ tím chuyển sang màu xanh.',
  },
  {
    id: 'q8',
    text: 'Phản ứng trung hòa là phản ứng giữa:',
    options: ['Acid và Bazơ', 'Kim loại và Acid', 'Muối và Muối', 'Oxygent bazơ và Nước'],
    correctAnswerIndex: 0,
    difficulty: 'medium',
  },
  {
    id: 'q9',
    text: 'Khi đốt cháy Iron (Fe) trong bình khí Oxygen sinh ra chất nào?',
    options: ['FeO', 'Fe2O3', 'Fe3O4', 'Fe(OH)3'],
    correctAnswerIndex: 2,
    difficulty: 'medium',
    explanation: 'Iron cháy trong oxi tạp ra oxide sắt từ (Fe3O4).',
  },
  {
    id: 'q10',
    text: 'Hiện tượng nào sau đây là hiện tượng hóa học?',
    options: [
      'Nước đá tan thành nước lỏng',
      'Đốt cháy tờ giấy thành tro',
      'Hòa tan đường vào nước',
      'Dây sắt bị uốn cong'
    ],
    correctAnswerIndex: 1,
    difficulty: 'medium',
    explanation: 'Việc đốt tờ giấy sinh ra chất mới biểu hiện cho phản ứng hóa học.',
  },

  // Hard Questions
  {
    id: 'q11',
    text: 'Chất nào sau đây là chất điện li yếu?',
    options: ['HNO3', 'NaOH', 'CH3COOH', 'NaCl'],
    correctAnswerIndex: 2,
    difficulty: 'hard',
    explanation: 'CH3COOH (acid acetic) chỉ phân li một phần trong nước nên là chất điện li yếu.',
  },
  {
    id: 'q12',
    text: 'Cho 2,4g Mg tác dụng hoàn toàn với dung dịch HCl. Thể tích khí H2 sinh ra (đktc) là bao nhiêu?',
    options: ['1,12 lít', '2,24 lít', '3,36 lít', '4,48 lít'],
    correctAnswerIndex: 1,
    difficulty: 'hard',
    explanation: 'Mg + 2HCl -> MgCl2 + H2. n(Mg) = 2.4/24 = 0.1 mol => n(H2) = 0.1 mol. V = 0.1 * 22.4 = 2.24 lít.',
  },
  {
    id: 'q13',
    text: 'Trong phản ứng: Cu + 2H2SO4 (đặc) -> CuSO4 + SO2 + 2H2O. Vai trò của Cu là gì?',
    options: ['Chất khử', 'Chất oxi hóa', 'Vừa oxi hóa vừa khử', 'Môi trường'],
    correctAnswerIndex: 0,
    difficulty: 'hard',
    explanation: 'Cu nhường 2 electron (số oxi hóa tăng từ 0 lên +2), đóng vai trò là chất khử.',
  },
  {
    id: 'q14',
    text: 'Số đồng phân cấu tạo của C4H10 có bao nhiêu chất?',
    options: ['2', '3', '4', '5'],
    correctAnswerIndex: 0,
    difficulty: 'hard',
    explanation: 'C4H10 có 2 đồng phân: n-butan và isobutan.',
  },
  {
    id: 'q15',
    text: 'Liên kết trong phân tử N2 là liên kết gì?',
    options: ['Ion', 'Cộng hóa trị không phân cực', 'Cộng hóa trị phân cực', 'Kim loại'],
    correctAnswerIndex: 1,
    difficulty: 'hard',
    explanation: 'Phân tử bao gồm 2 nguyên tử cùng một nguyên tố N nên liên kết là cộng hóa trị không phân cực.',
  }
];

// Helper to shuffle questions
export const getRandomQuestions = (count: number, difficulty?: Difficulty): Question[] => {
  let pool = mockQuestions;
  if (difficulty) {
    pool = pool.filter(q => q.difficulty === difficulty);
  }
  
  // Create a copy of the pool
  const shuffled = [...pool].sort(() => 0.5 - Math.random());
  
  return shuffled.slice(0, Math.min(count, pool.length));
};
