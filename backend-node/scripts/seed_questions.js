const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const mockQuestions = [
  // Easy Questions
  {
    text: 'Ký hiệu hóa học của nguyên tố Oxygen là gì?',
    options: JSON.stringify(['O', 'C', 'H', 'N']),
    correctAnswerIndex: 0,
    difficulty: 'easy',
    explanation: 'Oxygen có ký hiệu hóa học là O.',
  },
  {
    text: 'Nước có công thức hóa học là gì?',
    options: JSON.stringify(['CO2', 'H2O', 'NaCl', 'HCl']),
    correctAnswerIndex: 1,
    difficulty: 'easy',
    explanation: 'Nước là hợp chất tạo bởi 2 nguyên tử H và 1 nguyên tử O (H2O).',
  },
  {
    text: 'Khí nào chiếm tỉ lệ cao nhất trong không khí?',
    options: JSON.stringify(['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen']),
    correctAnswerIndex: 2,
    difficulty: 'easy',
    explanation: 'Nitrogen chiếm khoảng 78% thể tích không khí.',
  },
  {
    text: 'Acid sulfuric có công thức là:',
    options: JSON.stringify(['HCl', 'HNO3', 'H2SO4', 'H3PO4']),
    correctAnswerIndex: 2,
    difficulty: 'easy',
  },
  {
    text: 'Muối ăn hàng ngày có thành phần chính là:',
    options: JSON.stringify(['KCl', 'NaNO3', 'CaCO3', 'NaCl']),
    correctAnswerIndex: 3,
    difficulty: 'easy',
  },

  // Medium Questions
  {
    text: 'Trong bảng tuần hoàn, các nguyên tố nhóm VIIA được gọi là:',
    options: JSON.stringify(['Kim loại kiềm', 'Khí hiếm', 'Halogen', 'Kim loại kiềm thổ']),
    correctAnswerIndex: 2,
    difficulty: 'medium',
    explanation: 'Nhóm VIIA gồm các nguyên tố F, Cl, Br, I thuộc nhóm Halogen.',
  },
  {
    text: 'Chất nào sau đây làm quỳ tím hóa xanh?',
    options: JSON.stringify(['NaCl', 'HCl', 'NaOH', 'H2SO4']),
    correctAnswerIndex: 2,
    difficulty: 'medium',
    explanation: 'NaOH là dung dịch bazơ nên làm quỳ tím chuyển sang màu xanh.',
  },
  {
    text: 'Phản ứng trung hòa là phản ứng giữa:',
    options: JSON.stringify(['Acid và Base', 'Kim loại và Acid', 'Muối và Muối', 'Oxide base và Nước']),
    correctAnswerIndex: 0,
    difficulty: 'medium',
  },
  {
    text: 'Khi đốt cháy Iron (Fe) trong bình khí Oxygen sinh ra chất nào?',
    options: JSON.stringify(['FeO', 'Fe2O3', 'Fe3O4', 'Fe(OH)3']),
    correctAnswerIndex: 2,
    difficulty: 'medium',
    explanation: 'Iron cháy trong Oxygen tạo ra oxide sắt từ (Fe3O4).',
  },
  {
    text: 'Hiện tượng nào sau đây là hiện tượng hóa học?',
    options: JSON.stringify([
      'Nước đá tan thành nước lỏng',
      'Đốt cháy tờ giấy thành tro',
      'Hòa tan đường vào nước',
      'Dây sắt bị uốn cong'
    ]),
    correctAnswerIndex: 1,
    difficulty: 'medium',
    explanation: 'Việc đốt tờ giấy sinh ra chất mới biểu hiện cho phản ứng hóa học.',
  },

  // Hard Questions
  {
    text: 'Chất nào sau đây là chất điện li yếu?',
    options: JSON.stringify(['HNO3', 'NaOH', 'CH3COOH', 'NaCl']),
    correctAnswerIndex: 2,
    difficulty: 'hard',
    explanation: 'CH3COOH (acid acetic) chỉ phân li một phần trong nước nên là chất điện li yếu.',
  },
  {
    text: 'Cho 2,4g Mg tác dụng hoàn toàn với dung dịch HCl. Thể tích khí H2 sinh ra (đktc) là bao nhiêu?',
    options: JSON.stringify(['1,12 lít', '2,24 lít', '3,36 lít', '4,48 lít']),
    correctAnswerIndex: 1,
    difficulty: 'hard',
    explanation: 'Mg + 2HCl -> MgCl2 + H2. n(Mg) = 2.4/24 = 0.1 mol => n(H2) = 0.1 mol. V = 0.1 * 22.4 = 2.24 lít.',
  },
  {
    text: 'Trong phản ứng: Cu + 2H2SO4 (đặc) -> CuSO4 + SO2 + 2H2O. Vai trò của Cu là gì?',
    options: JSON.stringify(['Chất khử', 'Chất oxi hóa', 'Vừa oxi hóa vừa khử', 'Môi trường']),
    correctAnswerIndex: 0,
    difficulty: 'hard',
    explanation: 'Cu nhường 2 electron (số oxi hóa tăng từ 0 lên +2), đóng vai trò là chất khử.',
  },
  {
    text: 'Số đồng phân cấu tạo của C4H10 có bao nhiêu chất?',
    options: JSON.stringify(['2', '3', '4', '5']),
    correctAnswerIndex: 0,
    difficulty: 'hard',
    explanation: 'C4H10 có 2 đồng phân: n-butan và isobutan.',
  },
  {
    text: 'Liên kết trong phân tử N2 là liên kết gì?',
    options: JSON.stringify(['Ion', 'Cộng hóa trị không phân cực', 'Cộng hóa trị phân cực', 'Kim loại']),
    correctAnswerIndex: 1,
    difficulty: 'hard',
    explanation: 'Phân tử bao gồm 2 nguyên tử cùng một nguyên tố N nên liên kết là cộng hóa trị không phân cực.',
  }
];

async function main() {
  console.log('Start seeding questions...');
  for (const q of mockQuestions) {
    await prisma.quizQuestion.create({
      data: q
    });
  }
  console.log('Finished seeding.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
