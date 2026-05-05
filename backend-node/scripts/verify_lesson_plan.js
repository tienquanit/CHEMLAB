require('dotenv').config();
const { CohereClientV2 } = require("cohere-ai");

// Initialize Cohere
const cohere = new CohereClientV2({
    token: process.env.COHERE_API_KEY,
});

async function testGenerateLessonPlan() {
    const topic = "Tết Nguyên Đán";
    const ageGroup = "Lớp Mầm (3-4 tuổi)";
    const duration = "25-30 phút";
    const objectives = "Trẻ biết ý nghĩa ngày Tết";

    const systemPrompt = `Bạn là một Hiệu phó chuyên môn trường Mầm non với 20 năm kinh nghiệm.
            Nhiệm vụ: Soạn GIÁO ÁN HOẠT ĐỘNG HỌC (Text) chuẩn Bộ Giáo dục Việt Nam.
            
            CẤU TRÚC BẢNG MARKDOWN (4 cột):
            | Hoạt động | Mục đích | Chuẩn bị | Cách tiến hành |
            | :--- | :--- | :--- | :--- |
            ...
            
            Yêu cầu: Lấy trẻ làm trung tâm, STEAM, trải nghiệm thực tế.
            Trả về CHỈ bảng Markdown, không có lời dẫn đầu hay kết thúc.`;

    const userMessage = `Soạn giáo án: Đề tài ${topic}, Lứa tuổi ${ageGroup}, Thời gian ${duration}, Mục tiêu ${objectives}`;

    console.log("Testing Lesson Plan Generation with Cohere...");

    try {
        const result = await cohere.chat({
            model: "command-a-03-2025",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userMessage }
            ]
        });

        const responseText = result.message.content[0].text;
        console.log("\n--- AI RESPONSE ---\n");
        console.log(responseText);
        console.log("\n--- END RESPONSE ---\n");

        if (responseText.includes("|") && responseText.includes("Hoạt động")) {
            console.log("✅ SUCCESS: Response contains a Markdown table.");
        } else {
            console.log("❌ FAILURE: Response does not look like a Markdown table.");
        }
    } catch (error) {
        console.error("❌ ERROR:", error.message);
    }
}

testGenerateLessonPlan();
