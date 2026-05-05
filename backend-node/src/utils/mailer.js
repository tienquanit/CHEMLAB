const nodemailer = require('nodemailer');

/**
 * Sends a password reset email using Ethereal Email service for development.
 * In production, replace this with your actual SMTP credentials (e.g., Gmail, SendGrid).
 */
const sendResetEmail = async (email, resetToken) => {
    try {
        // Create a test account on standard Ethereal SMTP service
        // This is purely for development/testing
        const testAccount = await nodemailer.createTestAccount();

        // Create reusable transporter object using the default SMTP transport
        const transporter = nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            secure: false, // true for 465, false for other ports
            auth: {
                user: testAccount.user, // generated ethereal user
                pass: testAccount.pass, // generated ethereal password
            },
        });

        const resetLink = `http://localhost:3000/reset-password?token=${resetToken}`;

        const mailOptions = {
            from: '"ChemLab Support" <support@chemlab.com>',
            to: email,
            subject: 'Khôi phục mật khẩu - ChemLab',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
                    <h2 style="color: #4CAF50; text-align: center;">Khôi phục mật khẩu</h2>
                    <p>Chào bạn,</p>
                    <p>Bạn nhận được email này vì bạn (hoặc ai đó) đã yêu cầu đặt lại mật khẩu cho tài khoản của bạn trên hệ thống ChemLab.</p>
                    <p>Vui lòng click vào nút bên dưới để tiến hành thay đổi mật khẩu. Đường dẫn này có hiệu lực trong <b>1 giờ</b>.</p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${resetLink}" style="background-color: #4CAF50; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Đặt lại mật khẩu</a>
                    </div>
                    <p>Nếu bạn không yêu cầu thay đổi này, hãy bỏ qua email này. Mật khẩu của bạn vẫn sẽ được giữ nguyên.</p>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                    <p style="font-size: 12px; color: #888;">ChemLab - Hệ thống soạn giáo án mầm non thông minh</p>
                </div>
            `,
        };

        const info = await transporter.sendMail(mailOptions);

        console.log('Message sent: %s', info.messageId);
        // Preview only available when sending through an Ethereal account
        console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));

        return {
            success: true,
            previewUrl: nodemailer.getTestMessageUrl(info)
        };
    } catch (error) {
        console.error('Error sending reset email:', error);
        throw new Error('Lỗi khi gửi email khôi phục');
    }
};

module.exports = { sendResetEmail };
