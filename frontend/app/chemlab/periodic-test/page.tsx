"use client";
import { useState, useEffect, useCallback } from 'react';
import {
    Clock,
    CheckCircle2,
    XCircle,
    AlertCircle,
    Trophy,
    BookOpen,
    Target,
    TrendingUp,
    Lightbulb,
    ArrowRight,
    Play,
    RotateCcw,
    Plus,
    Sparkles,
    Loader2,
    X,
} from 'lucide-react';
import { generateQuizAI } from '@/lib/api';
import { toast } from 'sonner';

const PeriodicTest = () => {
    // Danh sách các bài kiểm tra
    const testTemplates = [
        {
            id: 1,
            title: 'Hóa học Đại cương - Chương trình 2018',
            description: 'Các khái niệm cơ bản, cấu tạo nguyên tử và bảng tuần hoàn',
            duration: 30,
            questions: [
                { id: 1, question: 'Hạt nhỏ nhất của một nguyên tố hóa học vẫn giữ được tính chất của nó là gì?', options: ['Phân tử', 'Nguyên tử', 'Ion', 'Proton'], correctAnswer: 1, topic: 'Cấu tạo nguyên tử', explanation: 'Nguyên tử là hạt nhỏ nhất của một nguyên tố.' },
                { id: 2, question: 'Công thức hóa học của nước là gì?', options: ['H2O', 'CO2', 'O2', 'H2'], correctAnswer: 0, topic: 'Công thức hóa học', explanation: 'Nước là H2O.' },
                { id: 3, question: 'Độ pH của dung dịch trung tính ở 25°C là bao nhiêu?', options: ['0', '7', '14', '1'], correctAnswer: 1, topic: 'Axit-Bazơ', explanation: 'pH 7 là trung tính.' },
                { id: 4, question: 'Nguyên tố nào có ký hiệu hóa học là Na?', options: ['Nitơ', 'Natri', 'Neon', 'Niken'], correctAnswer: 1, topic: 'Bảng tuần hoàn', explanation: 'Na là ký hiệu của Natri.' },
                { id: 5, question: 'Loại phản ứng nào giải phóng nhiệt ra môi trường?', options: ['Tỏa nhiệt', 'Thu nhiệt', 'Trung hòa', 'Cộng'], correctAnswer: 0, topic: 'Nhiệt động lực học', explanation: 'Phản ứng tỏa nhiệt giải phóng năng lượng.' },
                { id: 6, question: 'Khối lượng mol của CO2 là bao nhiêu? (C=12, O=16)', options: ['28 g/mol', '44 g/mol', '32 g/mol', '18 g/mol'], correctAnswer: 1, topic: 'Tính toán hóa học', explanation: '12 + 16*2 = 44.' },
                { id: 7, question: 'Chất nào sau đây là một axit?', options: ['NaOH', 'HCl', 'NaCl', 'Ca(OH)2'], correctAnswer: 1, topic: 'Axit-Bazơ', explanation: 'HCl là axit Clohydric.' },
                { id: 8, question: 'Bảng tuần hoàn được sắp xếp chủ yếu theo:', options: ['Nguyên tử khối', 'Số hiệu nguyên tử', 'Khối lượng riêng', 'Màu sắc'], correctAnswer: 1, topic: 'Bảng tuần hoàn', explanation: 'Được sắp xếp theo số lượng proton tăng dần.' },
                { id: 9, question: 'Liên kết ion thường được hình thành giữa:', options: ['Kim loại và Kim loại', 'Kim loại và Phi kim', 'Phi kim và Phi kim', 'Khí hiếm'], correctAnswer: 1, topic: 'Liên kết hóa học', explanation: 'Được hình thành bởi lực hút tĩnh điện giữa các ion trái dấu.' },
                { id: 10, question: 'Khí nào chiếm khoảng 78% bầu khí quyển của Trái Đất?', options: ['Oxy', 'Nitơ', 'Argon', 'Cacbon đioxit'], correctAnswer: 1, topic: 'Khí quyển', explanation: 'Nitơ (N2) là khí phổ biến nhất.' },
                { id: 11, question: 'Nguyên tử khối của Oxy là bao nhiêu?', options: ['1', '12', '16', '14'], correctAnswer: 2, topic: 'Cấu tạo nguyên tử', explanation: 'Oxy có nguyên tử khối xấp xỉ 16.' },
                { id: 12, question: 'Kim loại nào có độ dẫn điện cao nhất?', options: ['Đồng', 'Vàng', 'Bạc', 'Sắt'], correctAnswer: 2, topic: 'Tính chất', explanation: 'Bạc (Ag) là chất dẫn điện tốt nhất.' },
                { id: 13, question: 'Khối lượng riêng của nước tinh khiết ở 4°C là bao nhiêu?', options: ['0.5 g/cm3', '1 g/cm3', '2 g/cm3', '1.5 g/cm3'], correctAnswer: 1, topic: 'Tính chất', explanation: 'Khối lượng riêng của nước xấp xỉ 1 g/cm3.' },
                { id: 14, question: 'Sự gỉ sét của sắt là hiện tượng vật lý hay hóa học?', options: ['Hiện tượng hóa học', 'Hiện tượng vật lý', 'Hiện tượng sinh học', 'Hiện tượng hạt nhân'], correctAnswer: 0, topic: 'Phản ứng hóa học', explanation: 'Gỉ sét tạo thành chất mới (oxit sắt).' },
                { id: 15, question: 'Axit nào được tìm thấy trong dạ dày người?', options: ['H2SO4', 'HCl', 'HNO3', 'CH3COOH'], correctAnswer: 1, topic: 'Hóa học đời sống', explanation: 'Dịch vị dạ dày chủ yếu là HCl.' },
                { id: 16, question: 'Quỳ tím chuyển sang màu gì trong dung dịch bazơ?', options: ['Đỏ', 'Xanh', 'Vàng', 'Không màu'], correctAnswer: 1, topic: 'Chất chỉ thị', explanation: 'Bazơ làm quỳ tím hóa xanh.' },
                { id: 17, question: 'Hạt dưới nguyên tử nào mang điện tích âm?', options: ['Proton', 'Neutron', 'Electron', 'Hạt nhân'], correctAnswer: 2, topic: 'Cấu tạo nguyên tử', explanation: 'Electron mang điện tích âm.' },
                { id: 18, question: 'Công thức hóa học của muối ăn là gì?', options: ['KCl', 'NaOH', 'NaCl', 'CaCl2'], correctAnswer: 2, topic: 'Hợp chất', explanation: 'Muối ăn là Natri clorua (NaCl).' },
                { id: 19, question: 'Phi kim nào ở thể lỏng ở nhiệt độ phòng?', options: ['Clo', 'Iốt', 'Brom', 'Flo'], correctAnswer: 2, topic: 'Tính chất', explanation: 'Brom là phi kim duy nhất ở thể lỏng ở điều kiện thường.' },
                { id: 20, question: 'Nguyên tố phổ biến nhất trong vũ trụ là gì?', options: ['Heli', 'Hydro', 'Oxy', 'Sắt'], correctAnswer: 1, topic: 'Vũ trụ', explanation: 'Hydro chiếm khoảng 75% khối lượng nguyên tố.' }
            ]
        },
        {
            id: 2,
            title: 'Hóa học Hữu cơ - Chương trình 2018',
            description: 'Hydrocarbon, Rượu và Nhóm chức',
            duration: 45,
            questions: [
                { id: 1, question: 'Công thức tổng quát của Ankan là gì?', options: ['CnH2n', 'CnH2n+2', 'CnH2n-2', 'CnH2n+1OH'], correctAnswer: 1, topic: 'Hydrocarbon', explanation: 'Ankan là các hydrocarbon no.' },
                { id: 2, question: 'Khí nào là thành phần chính của khí thiên nhiên?', options: ['Etan', 'Metan', 'Propan', 'Butan'], correctAnswer: 1, topic: 'Khí thiên nhiên', explanation: 'Metan (CH4) chiếm hơn 90%.' },
                { id: 3, question: 'Hydrocarbon nào được dùng để giấm chín trái cây?', options: ['Metan', 'Etilen', 'Axetilen', 'Benzen'], correctAnswer: 1, topic: 'Ứng dụng', explanation: 'Etilen (Eten) là một hormone thực vật.' },
                { id: 4, question: 'Tên hóa học của rượu uống thông thường là gì?', options: ['Metanol', 'Etanol', 'Glixerol', 'Phenol'], correctAnswer: 1, topic: 'Rượu', explanation: 'Etanol là C2H5OH.' },
                { id: 5, question: 'Giấm ăn chứa axit nào?', options: ['HCl', 'H2SO4', 'Axit etanoic', 'Axit metanoic'], correctAnswer: 2, topic: 'Axit hữu cơ', explanation: 'Giấm là dung dịch loãng của axit axetic (axit etanoic).' },
                { id: 6, question: 'Có bao nhiêu liên kết đơn trong một phân tử Metan?', options: ['2', '3', '4', '1'], correctAnswer: 2, topic: 'Cấu tạo', explanation: 'CH4 có 4 liên kết đơn C-H.' },
                { id: 7, question: 'Chất nào sau đây làm mất màu nước Brom?', options: ['Metan', 'Etilen', 'Benzen', 'Etan'], correctAnswer: 1, topic: 'Phản ứng', explanation: 'Các hydrocarbon không no như Etilen phản ứng với Brom.' },
                { id: 8, question: 'Benzen có kiểu cấu trúc gì?', options: ['Chuỗi thẳng', 'Chuỗi nhánh', 'Vòng lục giác', 'Vòng ngũ giác'], correctAnswer: 2, topic: 'Cấu tạo', explanation: 'Benzen là một vòng lục giác phẳng.' },
                { id: 9, question: 'Glucose được tìm thấy chủ yếu trong loại quả nào?', options: ['Nho', 'Táo', 'Cam', 'Chuối'], correctAnswer: 0, topic: 'Carbohydrate', explanation: 'Glucose thường được gọi là đường nho.' },
                { id: 10, question: 'Gạo là nguồn cung cấp chủ yếu loại carbohydrate nào?', options: ['Đường', 'Chất xơ', 'Tinh bột', 'Protein'], correctAnswer: 2, topic: 'Carbohydrate', explanation: 'Gạo chứa khoảng 80% tinh bột.' },
                { id: 11, question: 'Phản ứng xà phòng hóa chất béo tạo ra:', options: ['Axit', 'Xà phòng và Glixerol', 'Este', 'Rượu'], correctAnswer: 1, topic: 'Lipit', explanation: 'Thủy phân chất béo trong môi trường kiềm.' },
                { id: 12, question: 'Công thức hóa học của Axetilen là gì?', options: ['C2H4', 'C2H2', 'C2H6', 'CH4'], correctAnswer: 1, topic: 'Hydrocarbon', explanation: 'Axetilen (Etin) là C2H2.' },
                { id: 13, question: 'Protein là polime của:', options: ['Lipit', 'Axit amin', 'Đường', 'Vitamin'], correctAnswer: 1, topic: 'Polime', explanation: 'Được liên kết bởi các liên kết peptit.' },
                { id: 14, question: 'Loại rượu nào độc và có thể gây mù lòa?', options: ['Etanol', 'Metanol', 'Benzen', 'Glucose'], correctAnswer: 1, topic: 'Hóa học đời sống', explanation: 'Metanol rất độc.' },
                { id: 15, question: 'PVC là viết tắt của:', options: ['Nhựa', 'Polyvinyl Clorua', 'Cao su', 'Sợi'], correctAnswer: 1, topic: 'Polime', explanation: 'Một loại nhựa tổng hợp phổ biến.' },
                { id: 16, question: 'Metan thuộc dãy đồng đẳng nào?', options: ['Ankan', 'Anken', 'Ankin', 'Rượu'], correctAnswer: 0, topic: 'Hydrocarbon', explanation: 'Nó là ankan đơn giản nhất.' },
                { id: 17, question: 'Glixerol là một loại rượu có bao nhiêu nhóm OH?', options: ['1', '2', '3', '4'], correctAnswer: 2, topic: 'Rượu', explanation: 'Glixerol là Propan-1,2,3-triol.' },
                { id: 18, question: 'Saccarozơ thường được gọi là:', options: ['Đường nho', 'Đường mía', 'Đường sữa', 'Đường trái cây'], correctAnswer: 1, topic: 'Carbohydrate', explanation: 'Loại đường ăn thông thường.' },
                { id: 19, question: 'Etyl axetat là một ví dụ về:', options: ['Rượu', 'Axit', 'Este', 'Anđehit'], correctAnswer: 2, topic: 'Este', explanation: 'Được hình thành từ Etanol và Axit axetic.' },
                { id: 20, question: 'Chất nào sau đây là polime tự nhiên?', options: ['Nilon', 'Polyethylene', 'Cao su tự nhiên', 'Teflon'], correctAnswer: 2, topic: 'Polime', explanation: 'Được lấy từ cây cao su.' }
            ]
        },
        {
            id: 3,
            title: 'Phản ứng Hóa học - Chương trình 2018',
            description: 'Các loại phản ứng, Oxi hóa-khử và Cân bằng hóa học',
            duration: 40,
            questions: [
                { id: 1, question: 'Phản ứng phân hủy được biểu diễn bởi:', options: ['A+B->C', 'C->A+B', 'AB+C->AC+B', 'AB+CD->AD+CB'], correctAnswer: 1, topic: 'Phân loại', explanation: 'Một chất phân tách thành hai hoặc nhiều chất.' },
                { id: 2, question: 'Cân bằng: Fe + O2 -> Fe2O3', options: ['1,1,1', '4,3,2', '2,3,1', '3,2,1'], correctAnswer: 1, topic: 'Cân bằng', explanation: '4Fe + 3O2 -> 2Fe2O3.' },
                { id: 3, question: 'Chất oxi hóa là chất:', options: ['Nhường electron', 'Nhận electron', 'Tăng số oxi hóa', 'Không thay đổi'], correctAnswer: 1, topic: 'Oxi hóa-khử', explanation: 'Chất oxi hóa bị khử.' },
                { id: 4, question: 'Điều kiện để phản ứng trao đổi ion xảy ra bao gồm hình thành:', options: ['Kết tủa', 'Chất khí', 'Chất điện li yếu', 'Tất cả đều đúng'], correctAnswer: 3, topic: 'Phản ứng trao đổi', explanation: 'Ít nhất một trong các điều kiện này phải xảy ra.' },
                { id: 5, question: 'Tốc độ phản ứng tăng khi:', options: ['Nhiệt độ giảm', 'Nồng độ giảm', 'Sử dụng chất xúc tác', 'Diện tích bề mặt giảm'], correctAnswer: 2, topic: 'Động học', explanation: 'Chất xúc tác làm giảm năng lượng hoạt hóa.' },
                { id: 6, question: 'Sản phẩm của NaOH + HCl là:', options: ['NaCl', 'NaCl + H2O', 'NaH', 'Cl2'], correctAnswer: 1, topic: 'Trung hòa', explanation: 'Axit + Bazơ -> Muối + Nước.' },
                { id: 7, question: 'Khi đun nóng, tốc độ của hầu hết các phản ứng thường:', options: ['Tăng', 'Giảm', 'Giữ nguyên', 'Dừng lại'], correctAnswer: 0, topic: 'Động học', explanation: 'Các hạt va chạm thường xuyên và mạnh hơn.' },
                { id: 8, question: 'Dấu hiệu của phản ứng hóa học bao gồm:', options: ['Thay đổi màu sắc', 'Giải phóng nhiệt', 'Hình thành kết tủa', 'Tất cả đều đúng'], correctAnswer: 3, topic: 'Dấu hiệu', explanation: 'Đây là các dấu hiệu hình thành chất mới.' },
                { id: 9, question: 'Cân bằng: H2 + O2 -> H2O', options: ['1,1,1', '2,1,2', '1,2,1', '2,2,1'], correctAnswer: 1, topic: 'Cân bằng', explanation: '2H2 + O2 -> 2H2O.' },
                { id: 10, question: 'Kim loại + Axit clohydric (HCl) giải phóng khí gì?', options: ['Oxy', 'Clo', 'Hydro', 'Cacbon đioxit'], correctAnswer: 2, topic: 'Tính chất', explanation: 'Khí Hydro (H2) được giải phóng.' },
                { id: 11, question: 'Phản ứng tỏa nhiệt là phản ứng:', options: ['Hấp thụ nhiệt', 'Giải phóng nhiệt', 'Lạnh đi', 'Duy trì nhiệt không đổi'], correctAnswer: 1, topic: 'Nhiệt động lực học', explanation: 'Năng lượng được tỏa ra.' },
                { id: 12, question: 'Chất xúc tác là chất:', options: ['Bị tiêu hao trong phản ứng', 'Làm tăng tốc độ phản ứng', 'Dừng phản ứng', 'Làm chậm phản ứng'], correctAnswer: 1, topic: 'Động học', explanation: 'Tăng tốc độ mà không bị tiêu hao.' },
                { id: 13, question: 'Ai là người đồng phát minh ra Định luật Bảo toàn Khối lượng?', options: ['Lomonosov', 'Newton', 'Einstein', 'Mendeleev'], correctAnswer: 0, topic: 'Lịch sử', explanation: 'Lomonosov và Lavoisier.' },
                { id: 14, question: 'Phản ứng thế là:', options: ['A+B->C', 'AB+C->AC+B', 'AB->A+B', 'A+B->AB'], correctAnswer: 1, topic: 'Phân loại', explanation: 'Một nguyên tố thay thế một nguyên tố khác trong hợp chất.' },
                { id: 15, question: 'Cân bằng: N2 + H2 -> NH3', options: ['1,1,1', '1,3,2', '2,3,2', '2,1,2'], correctAnswer: 1, topic: 'Cân bằng', explanation: 'N2 + 3H2 -> 2NH3.' },
                { id: 16, question: 'Cacbon monoxit (CO) cháy tạo ra:', options: ['Nhiệt', 'Ánh sáng', 'Cả nhiệt và ánh sáng', 'Khói'], correctAnswer: 2, topic: 'Phản ứng', explanation: 'Sự cháy tỏa nhiều nhiệt.' },
                { id: 17, question: 'Điều kiện để xảy ra sự cháy bao gồm:', options: ['Có oxy', 'Đạt nhiệt độ cháy', 'Có chất cháy', 'Tất cả đều đúng'], correctAnswer: 3, topic: 'Sự cháy', explanation: 'Cần có tam giác lửa.' },
                { id: 18, question: 'Nhiệt phân Canxi cacbonat (CaCO3) tạo ra:', options: ['Ca + CO2', 'CaO + CO2', 'CaO + O2', 'CaC2 + O2'], correctAnswer: 1, topic: 'Phân hủy', explanation: 'Tạo ra Vôi sống và khí Cacbon đioxit.' },
                { id: 19, question: 'Đốt cháy Photpho trong Oxy tạo ra khói màu gì?', options: ['Trắng', 'Xanh', 'Đen', 'Đỏ'], correctAnswer: 0, topic: 'Tính chất', explanation: 'Tạo ra khói trắng P2O5.' },
                { id: 20, question: 'Cân bằng: Mg + HCl -> MgCl2 + H2', options: ['1,1,1,1', '1,2,1,1', '2,1,1,1', '1,2,2,1'], correctAnswer: 1, topic: 'Cân bằng', explanation: 'Mg + 2HCl -> MgCl2 + H2.' }
            ]
        }
    ];

    const [selectedTest, setSelectedTest] = useState<any>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<any>({});
    const [timeRemaining, setTimeRemaining] = useState(0);
    const [isTestStarted, setIsTestStarted] = useState(false);
    const [isTestFinished, setIsTestFinished] = useState(false);
    const [results, setResults] = useState(null);
    const [shouldAutoSubmit, setShouldAutoSubmit] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [createForm, setCreateForm] = useState({
        title: '',
        description: '',
        numberOfQuestions: 10,
        duration: 20,
        topic: ''
    });

    // Check authentication
    useEffect(() => {
        const token = localStorage.getItem('auth_token');
        const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
        
        if (!token || !isAuthenticated) {
            if (token) {
                localStorage.removeItem('auth_token');
                localStorage.removeItem('user_role');
                localStorage.removeItem('isAuthenticated');
            }
            window.location.href = '/login';
        }
    }, []);

    // Khởi động timer
    useEffect(() => {
        if (isTestStarted && !isTestFinished && timeRemaining > 0) {
            const interval = setInterval(() => {
                setTimeRemaining((prev) => {
                    if (prev <= 1) {
                        setShouldAutoSubmit(true);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [isTestStarted, isTestFinished, timeRemaining]);

    const shuffleArray = (array: any[]) => {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    };

    const startTest = (test: any) => {
        // Xáo trộn và lấy ngẫu nhiên 10 câu từ ngân hàng câu hỏi
        const shuffledPool = shuffleArray(test.questions);
        const selectedQuestions = shuffledPool.slice(0, 10);
        
        const testWithShuffledQuestions = {
            ...test,
            questions: selectedQuestions
        };

        setSelectedTest(testWithShuffledQuestions);
        setCurrentQuestionIndex(0);
        setAnswers({});
        setTimeRemaining(test.duration * 60); // Chuyển phút sang giây
        setIsTestStarted(true);
        setIsTestFinished(false);
        setResults(null);
        setShouldAutoSubmit(false);
    };

    const handleAnswerSelect = (questionId: any, answerIndex: any) => {
        setAnswers({
            ...answers,
            [questionId]: answerIndex
        });
    };

    const handleNextQuestion = () => {
        if (selectedTest && currentQuestionIndex < selectedTest.questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
    };

    const handlePreviousQuestion = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(currentQuestionIndex - 1);
        }
    };

    const getEvaluation = (score: any, topicAnalysis: any, questionResults: any) => {
        const evaluation = {
            level: '',
            message: '',
            strengths: [] as any[],
            weaknesses: [] as any[],
            recommendations: [] as any[]
        };

        // Xác định mức độ
        if (score >= 90) {
            evaluation.level = 'Xuất sắc';
            evaluation.message = 'Bạn đã thể hiện kiến thức rất tốt! Hãy tiếp tục duy trì và mở rộng kiến thức.';
        } else if (score >= 75) {
            evaluation.level = 'Tốt';
            evaluation.message = 'Bạn có nền tảng kiến thức vững chắc. Cần củng cố thêm một số phần.';
        } else if (score >= 60) {
            evaluation.level = 'Khá';
            evaluation.message = 'Bạn đã nắm được kiến thức cơ bản. Cần ôn tập kỹ hơn các phần còn yếu.';
        } else if (score >= 50) {
            evaluation.level = 'Trung bình';
            evaluation.message = 'Bạn cần ôn tập lại kiến thức. Hãy dành thời gian học lại các chủ đề cơ bản.';
        } else {
            evaluation.level = 'Cần cải thiện';
            evaluation.message = 'Bạn cần dành nhiều thời gian hơn để ôn tập và nắm vững kiến thức cơ bản.';
        }

        // Phân tích điểm mạnh và điểm yếu
        Object.keys(topicAnalysis).forEach((topic) => {
            const accuracy = (topicAnalysis[topic].correct / topicAnalysis[topic].total) * 100;
            if (accuracy >= 80) {
                evaluation.strengths.push({
                    topic,
                    accuracy: Math.round(accuracy)
                });
            } else if (accuracy < 60) {
                evaluation.weaknesses.push({
                    topic,
                    accuracy: Math.round(accuracy),
                    questions: questionResults.filter((q: any) => q.topic === topic && !q.isCorrect)
                });
            }
        });

        // Đưa ra gợi ý
        if (evaluation.weaknesses.length > 0) {
            evaluation.recommendations.push(
                `Ôn tập lại các chủ đề: ${evaluation.weaknesses.map(w => w.topic).join(', ')}`
            );
        }

        if (score < 75) {
            evaluation.recommendations.push(
                'Làm thêm các bài tập và ví dụ thực hành để củng cố kiến thức'
            );
        }

        if (evaluation.weaknesses.some(w => w.accuracy < 50)) {
            evaluation.recommendations.push(
                'Xem lại lý thuyết cơ bản và các khái niệm quan trọng'
            );
        }

        evaluation.recommendations.push(
            'Thực hành thêm các bài kiểm tra tương tự để nâng cao kỹ năng'
        );

        return evaluation;
    };

    const handleSubmitTest = useCallback(() => {
        if (!selectedTest) return;

        let correctCount = 0;
        const questionResults = selectedTest.questions.map((q: any) => {
            const userAnswer = answers[q.id];
            let isCorrect = false;
            if (q.type === 'short_answer') {
                isCorrect = String(userAnswer || '').toLowerCase().trim() === String(q.correctAnswer || '').toLowerCase().trim();
            } else {
                isCorrect = userAnswer === q.correctAnswer;
            }
            if (isCorrect) correctCount++;
            return {
                ...q,
                userAnswer,
                isCorrect
            };
        });

        const score = (correctCount / selectedTest.questions.length) * 100;
        const timeUsed = selectedTest.duration * 60 - timeRemaining;

        // Phân tích kết quả theo chủ đề
        const topicAnalysis: any = {};
        questionResults.forEach((q: any) => {
            if (!topicAnalysis[q.topic]) {
                topicAnalysis[q.topic] = { total: 0, correct: 0 };
            }
            topicAnalysis[q.topic].total++;
            if (q.isCorrect) {
                topicAnalysis[q.topic].correct++;
            }
        });

        // Đánh giá và gợi ý
        const evaluation = getEvaluation(score, topicAnalysis, questionResults);

        setResults({
            score: Math.round(score),
            correctCount,
            totalQuestions: selectedTest.questions.length,
            timeUsed,
            questionResults,
            topicAnalysis,
            evaluation
        } as any);

        setIsTestFinished(true);
        setIsTestStarted(false);
    }, [selectedTest, answers, timeRemaining]);

    // Tự động submit khi hết thời gian
    useEffect(() => {
        if (shouldAutoSubmit && selectedTest && !isTestFinished) {
            handleSubmitTest();
            setShouldAutoSubmit(false);
        }
    }, [shouldAutoSubmit, selectedTest, isTestFinished, handleSubmitTest]);

    const resetTest = () => {
        setSelectedTest(null);
        setCurrentQuestionIndex(0);
        setAnswers({});
        setTimeRemaining(0);
        setIsTestStarted(false);
        setIsTestFinished(false);
        setResults(null);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleCreateTest = async () => {
        if (!createForm.title.trim() || !createForm.topic.trim()) {
            toast.error('Vui lòng điền đầy đủ tiêu đề và chủ đề');
            return;
        }

        setIsGenerating(true);
        try {
            const data = await generateQuizAI(
                createForm.title, 
                createForm.numberOfQuestions, 
                createForm.description || createForm.topic
            );

            if (data.success && data.data && data.data.questions) {
                // Chuyển đổi dữ liệu từ API sang format bài kiểm tra
                const generatedQuestions = data.data.questions.map((q: any, index: number) => ({
                    id: index + 1,
                    question: q.question,
                    options: (q.options || []).map((opt: string) => {
                        // Loại bỏ prefix A. B. C. D. nếu có
                        return String(opt).replace(/^[A-D]\.\s*/, '').trim();
                    }),
                    correctAnswer: q.correctAnswer,
                    type: q.type || 'multiple_choice',
                    topic: createForm.topic,
                    explanation: q.explanation || 'Không có giải thích'
                }));

                const customTest = {
                    id: Date.now(),
                    title: createForm.title,
                    description: createForm.description || `Bài kiểm tra về ${createForm.topic}`,
                    duration: createForm.duration,
                    questions: generatedQuestions
                };

                setShowCreateModal(false);
                setCreateForm({
                    title: '',
                    description: '',
                    numberOfQuestions: 10,
                    duration: 20,
                    topic: ''
                });
                startTest(customTest);
                toast.success('Đã tạo bài kiểm tra thành công!');
            } else {
                throw new Error('Dữ liệu trả về không hợp lệ');
            }
        } catch (error: any) {
            console.error('Error creating test:', error);
            const errorMessage = error.error || error.message || 'Không thể kết nối đến server. Vui lòng thử lại sau.';
            toast.error(errorMessage);
        } finally {
            setIsGenerating(false);
        }
    };

    // Màn hình chọn bài kiểm tra
    if (!selectedTest && !isTestFinished) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12 px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-blue-600 rounded-2xl mb-4 shadow-lg">
                            <BookOpen className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-4xl font-bold text-gray-900 mb-3">
                            Góc tự học
                        </h1>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Chọn một bài kiểm tra để bắt đầu. Mỗi bài kiểm tra có thời gian giới hạn và sẽ đánh giá kết quả học tập của bạn.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Card tạo bài kiểm tra tùy chỉnh */}
                        <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border-2 border-purple-300 transform hover:scale-105">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                                    <Sparkles className="w-6 h-6 text-white" />
                                </div>
                                <span className="text-sm font-semibold text-white/90 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                                    Tùy chỉnh
                                </span>
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">
                                Tạo Bài Kiểm Tra
                            </h3>
                            <p className="text-white/90 mb-4 text-sm">
                                Tạo bài kiểm tra tùy chỉnh theo yêu cầu của bạn tự động
                            </p>
                            <div className="flex items-center text-sm text-white/80 mb-4">
                                <Plus className="w-4 h-4 mr-2" />
                                Tạo mới tự động
                            </div>
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="w-full bg-white text-purple-600 font-semibold py-3 rounded-xl hover:bg-white/90 transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                            >
                                <Sparkles className="w-5 h-5" />
                                Tạo bài kiểm tra
                            </button>
                        </div>

                        {testTemplates.map((test) => (
                            <div
                                key={test.id}
                                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-gray-100"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-blue-500 rounded-xl flex items-center justify-center">
                                        <Target className="w-6 h-6 text-white" />
                                    </div>
                                    <span className="text-sm font-semibold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                                        {test.duration} phút
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">
                                    {test.title}
                                </h3>
                                <p className="text-gray-600 mb-4 text-sm">
                                    {test.description}
                                </p>
                                <div className="flex items-center text-sm text-gray-500 mb-4">
                                    <AlertCircle className="w-4 h-4 mr-2" />
                                    10 câu hỏi
                                </div>
                                <button
                                    onClick={() => startTest(test)}
                                    className="w-full bg-gradient-to-r from-primary to-blue-600 text-white font-semibold py-3 rounded-xl hover:from-primary/90 hover:to-blue-700 transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                                >
                                    <Play className="w-5 h-5" />
                                    Bắt đầu kiểm tra
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Modal tạo bài kiểm tra */}
                    {showCreateModal && (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                                {/* Header */}
                                <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-t-2xl flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                                            <Sparkles className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-bold">Tạo Bài Kiểm Tra Tùy Chỉnh</h2>
                                            <p className="text-white/90 text-sm">Nhập thông tin để hệ thống tạo bài kiểm tra cho bạn</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setShowCreateModal(false)}
                                        className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                                        disabled={isGenerating}
                                    >
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>

                                {/* Form */}
                                <div className="p-6 space-y-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Tiêu đề bài kiểm tra <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={createForm.title}
                                            onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                                            placeholder="Ví dụ: Kiểm tra về Acid và Bazơ"
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition-colors"
                                            disabled={isGenerating}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Chủ đề <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={createForm.topic}
                                            onChange={(e) => setCreateForm({ ...createForm, topic: e.target.value })}
                                            placeholder="Ví dụ: Acid và Bazơ, Phản ứng oxi hóa-khử, Hóa học hữu cơ..."
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition-colors"
                                            disabled={isGenerating}
                                        />
                                        <p className="text-xs text-gray-500 mt-1">Chủ đề chính của bài kiểm tra</p>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Mô tả (tùy chọn)
                                        </label>
                                        <textarea
                                            value={createForm.description}
                                            onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                                            placeholder="Mô tả chi tiết về nội dung bạn muốn kiểm tra..."
                                            rows={3}
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition-colors resize-none"
                                            disabled={isGenerating}
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                Số câu hỏi
                                            </label>
                                            <input
                                                type="number"
                                                value={createForm.numberOfQuestions}
                                                onChange={(e) => setCreateForm({ ...createForm, numberOfQuestions: parseInt(e.target.value) || 5 })}
                                                min="3"
                                                max="15"
                                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition-colors"
                                                disabled={isGenerating}
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                Thời gian (phút)
                                            </label>
                                            <input
                                                type="number"
                                                value={createForm.duration}
                                                onChange={(e) => setCreateForm({ ...createForm, duration: parseInt(e.target.value) || 30 })}
                                                min="10"
                                                max="120"
                                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition-colors"
                                                disabled={isGenerating}
                                            />
                                        </div>
                                    </div>

                                    {isGenerating && (
                                        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 flex items-center gap-3">
                                            <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                                            <div>
                                                <p className="font-semibold text-blue-900">Đang tạo bài kiểm tra...</p>
                                                <p className="text-sm text-blue-700">Hệ thống đang tạo câu hỏi, vui lòng đợi trong giây lát</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Buttons */}
                                    <div className="flex gap-4 pt-4">
                                        <button
                                            onClick={() => setShowCreateModal(false)}
                                            disabled={isGenerating}
                                            className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Hủy
                                        </button>
                                        <button
                                            onClick={handleCreateTest}
                                            disabled={isGenerating || !createForm.title.trim() || !createForm.topic.trim()}
                                            className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                        >
                                            {isGenerating ? (
                                                <>
                                                    <Loader2 className="w-5 h-5 animate-spin" />
                                                    Đang tạo...
                                                </>
                                            ) : (
                                                <>
                                                    <Sparkles className="w-5 h-5" />
                                                    Tạo bài kiểm tra
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // Màn hình làm bài kiểm tra
    if (selectedTest && isTestStarted && !isTestFinished) {
        const currentQuestion: any = selectedTest.questions[currentQuestionIndex];
        const progress = ((currentQuestionIndex + 1) / selectedTest.questions.length) * 100;

        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8 px-4">
                <div className="max-w-4xl mx-auto">
                    {/* Header với timer và progress */}
                    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">
                                    {selectedTest.title}
                                </h2>
                                <p className="text-sm text-gray-600 mt-1">
                                    Câu {currentQuestionIndex + 1} / {selectedTest.questions.length}
                                </p>
                            </div>
                            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-lg ${timeRemaining < 300 ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                                }`}>
                                <Clock className="w-5 h-5" />
                                {formatTime(timeRemaining)}
                            </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                                className="bg-gradient-to-r from-primary to-blue-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>

                    {/* Câu hỏi */}
                    <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
                        <div className="mb-6">
                            <span className="inline-block bg-primary/10 text-primary text-sm font-semibold px-3 py-1 rounded-full mb-4">
                                {currentQuestion.topic}
                            </span>
                            <h3 className="text-xl font-bold text-gray-900 mb-6">
                                {currentQuestion.question}
                            </h3>
                        </div>

                        <div className="space-y-3">
                            {currentQuestion.type !== 'short_answer' ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {(currentQuestion.options || []).slice(0, (currentQuestion.type === 'multiple_choice' || !currentQuestion.type) ? 4 : 2).map((option: string, index: number) => {
                                        const isSelected = answers[currentQuestion.id] === index;
                                        const label = currentQuestion.type === 'multiple_choice' ? String.fromCharCode(65 + index) : (index === 0 ? '✓' : '✗');
                                        return (
                                            <button
                                                key={index}
                                                onClick={() => handleAnswerSelect(currentQuestion.id, index)}
                                                className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${isSelected
                                                    ? 'border-primary bg-primary/5 shadow-md'
                                                    : 'border-gray-200 hover:border-primary/50 hover:bg-gray-50'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center font-bold ${isSelected
                                                        ? 'border-primary bg-primary text-white'
                                                        : 'border-gray-200 text-gray-400 bg-gray-50'
                                                        }`}>
                                                        {label}
                                                    </div>
                                                    <span className="font-medium text-gray-900">
                                                        {option}
                                                    </span>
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
                                        value={answers[currentQuestion.id] || ''}
                                        onChange={(e) => handleAnswerSelect(currentQuestion.id, e.target.value)}
                                        className="w-full p-5 rounded-xl border-2 border-gray-200 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-lg font-medium"
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Navigation */}
                    <div className="flex items-center justify-between bg-white rounded-2xl shadow-lg p-6">
                        <button
                            onClick={handlePreviousQuestion}
                            disabled={currentQuestionIndex === 0}
                            className="px-6 py-3 rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:hover:bg-gray-100"
                        >
                            ← Câu trước
                        </button>

                        <div className="flex gap-2">
                            {selectedTest.questions.map((_: any, index: number) => (
                                <button
                                    key={index}
                                    onClick={() => setCurrentQuestionIndex(index)}
                                    className={`w-10 h-10 rounded-lg font-semibold transition-all ${index === currentQuestionIndex
                                        ? 'bg-primary text-white'
                                        : answers[selectedTest.questions[index].id] !== undefined
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }`}
                                >
                                    {index + 1}
                                </button>
                            ))}
                        </div>

                        {currentQuestionIndex === selectedTest.questions.length - 1 ? (
                            <button
                                onClick={handleSubmitTest}
                                className="px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg"
                            >
                                Nộp bài
                            </button>
                        ) : (
                            <button
                                onClick={handleNextQuestion}
                                className="px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-primary to-blue-600 text-white hover:from-primary/90 hover:to-blue-700 transition-all shadow-md hover:shadow-lg"
                            >
                                Câu tiếp →
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Màn hình kết quả
    if (results) {
        const { score, correctCount, totalQuestions, timeUsed, questionResults, evaluation }: any = results;

        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12 px-4">
                <div className="max-w-5xl mx-auto">
                    {/* Header kết quả */}
                    <div className="bg-white rounded-2xl shadow-xl p-8 mb-6 text-center">
                        <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${score >= 90 ? 'bg-green-100' :
                            score >= 75 ? 'bg-blue-100' :
                                score >= 60 ? 'bg-yellow-100' :
                                    'bg-red-100'
                            }`}>
                            {score >= 90 ? (
                                <Trophy className="w-10 h-10 text-green-600" />
                            ) : score >= 75 ? (
                                <CheckCircle2 className="w-10 h-10 text-blue-600" />
                            ) : (
                                <AlertCircle className="w-10 h-10 text-yellow-600" />
                            )}
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">
                            Kết Quả Kiểm Tra
                        </h1>
                        <div className="text-6xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent mb-4">
                            {score}%
                        </div>
                        <p className="text-lg text-gray-600 mb-4">
                            {correctCount} / {totalQuestions} câu đúng
                        </p>
                        <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
                            <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                Thời gian: {formatTime(timeUsed)}
                            </div>
                            <div className="flex items-center gap-2">
                                <Target className="w-4 h-4" />
                                Mức độ: {evaluation.level}
                            </div>
                        </div>
                    </div>

                    {/* Đánh giá tổng quan */}
                    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                        <div className="flex items-start gap-3 mb-4">
                            <TrendingUp className="w-6 h-6 text-primary mt-1" />
                            <div>
                                <h2 className="text-xl font-bold text-gray-900 mb-2">
                                    Đánh Giá Kết Quả
                                </h2>
                                <p className="text-gray-700">
                                    {evaluation.message}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Điểm mạnh */}
                    {evaluation.strengths.length > 0 && (
                        <div className="bg-green-50 border-2 border-green-200 rounded-2xl shadow-lg p-6 mb-6">
                            <div className="flex items-center gap-3 mb-4">
                                <CheckCircle2 className="w-6 h-6 text-green-600" />
                                <h2 className="text-xl font-bold text-gray-900">
                                    Điểm Mạnh
                                </h2>
                            </div>
                            <div className="space-y-3">
                                {evaluation.strengths.map((strength: any, index: number) => (
                                    <div key={index} className="bg-white rounded-xl p-4">
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold text-gray-900">
                                                {strength.topic}
                                            </span>
                                            <span className="text-green-600 font-bold">
                                                {strength.accuracy}%
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Điểm cần cải thiện */}
                    {evaluation.weaknesses.length > 0 && (
                        <div className="bg-red-50 border-2 border-red-200 rounded-2xl shadow-lg p-6 mb-6">
                            <div className="flex items-center gap-3 mb-4">
                                <XCircle className="w-6 h-6 text-red-600" />
                                <h2 className="text-xl font-bold text-gray-900">
                                    Điểm Cần Cải Thiện
                                </h2>
                            </div>
                            <div className="space-y-4">
                                {evaluation.weaknesses.map((weakness: any, index: number) => (
                                    <div key={index} className="bg-white rounded-xl p-4">
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="font-semibold text-gray-900">
                                                {weakness.topic}
                                            </span>
                                            <span className="text-red-600 font-bold">
                                                {weakness.accuracy}%
                                            </span>
                                        </div>
                                        {weakness.questions.length > 0 && (
                                            <div className="mt-3 pt-3 border-t border-gray-200">
                                                <p className="text-sm font-semibold text-gray-700 mb-2">
                                                    Câu hỏi sai:
                                                </p>
                                                {weakness.questions.map((q: any, qIndex: number) => (
                                                    <div key={qIndex} className="mb-3 last:mb-0">
                                                        <p className="text-sm text-gray-700 mb-1">
                                                            <strong>Q{q.id}:</strong> {q.question}
                                                        </p>
                                                        <p className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                                                            <strong>Giải thích:</strong> {q.explanation}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Gợi ý cải thiện */}
                    <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl shadow-lg p-6 mb-6">
                        <div className="flex items-center gap-3 mb-4">
                            <Lightbulb className="w-6 h-6 text-blue-600" />
                            <h2 className="text-xl font-bold text-gray-900">
                                Gợi Ý Cải Thiện
                            </h2>
                        </div>
                        <ul className="space-y-3">
                            {evaluation.recommendations.map((rec: string, index: number) => (
                                <li key={index} className="flex items-start gap-3">
                                    <ArrowRight className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                                    <span className="text-gray-700">{rec}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Chi tiết từng câu hỏi */}
                    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">
                            Chi Tiết Từng Câu Hỏi
                        </h2>
                        <div className="space-y-4">
                            {questionResults.map((q: any) => (
                                <div
                                    key={q.id}
                                    className={`border-2 rounded-xl p-4 ${q.isCorrect
                                        ? 'border-green-200 bg-green-50'
                                        : 'border-red-200 bg-red-50'
                                        }`}
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            {q.isCorrect ? (
                                                <CheckCircle2 className="w-5 h-5 text-green-600" />
                                            ) : (
                                                <XCircle className="w-5 h-5 text-red-600" />
                                            )}
                                            <span className="font-semibold text-gray-900">
                                                Câu {q.id}: {q.question}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="ml-7 space-y-2">
                                        <div className="flex flex-col gap-1">
                                            <p className="text-sm text-gray-700">
                                                <strong>Đáp án đúng:</strong>{' '}
                                                <span className="text-green-700 font-bold">
                                                    {q.type === 'short_answer' 
                                                        ? q.correctAnswer 
                                                        : (q.type === 'true_false' 
                                                            ? (q.correctAnswer === 0 ? 'Đúng (✓)' : 'Sai (✗)')
                                                            : `${String.fromCharCode(65 + q.correctAnswer)}. ${q.options[q.correctAnswer]}`)}
                                                </span>
                                            </p>
                                            {!q.isCorrect && q.userAnswer !== undefined && (
                                                <p className="text-sm text-gray-700">
                                                    <strong>Đáp án của bạn:</strong>{' '}
                                                    <span className="text-red-700 font-bold">
                                                        {q.type === 'short_answer' 
                                                            ? (q.userAnswer || '(Trống)')
                                                            : (q.type === 'true_false'
                                                                ? (q.userAnswer === 0 ? 'Đúng (✓)' : 'Sai (✗)')
                                                                : `${String.fromCharCode(65 + q.userAnswer)}. ${q.options[q.userAnswer]}`)}
                                                    </span>
                                                </p>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-600 bg-white p-2 rounded mt-2 border border-gray-100 italic">
                                            <strong>Giải thích:</strong> {q.explanation}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Nút làm lại */}
                    <div className="text-center">
                        <button
                            onClick={resetTest}
                            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary to-blue-600 text-white font-semibold rounded-xl hover:from-primary/90 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl"
                        >
                            <RotateCcw className="w-5 h-5" />
                            Làm lại bài kiểm tra
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return null;
};

export default PeriodicTest;
