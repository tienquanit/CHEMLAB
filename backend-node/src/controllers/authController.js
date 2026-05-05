const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const prisma = require('../prisma');
const { sendResetEmail } = require('../utils/mailer');

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-me-in-production';

const register = async (req, res) => {
    try {
        const { email, password, full_name } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Vui lòng nhập đầy đủ email và mật khẩu' });
        }

        if (password.length < 5) {
            return res.status(400).json({ error: 'Mật khẩu phải có ít nhất 5 ký tự' });
        }

        // Only block 'admin' if requested specifically to keep it unique
        if (email.toLowerCase() === 'admin') {
             return res.status(400).json({ error: 'Không thể đăng ký tài khoản admin mới' });
        }

        /* 
         * Security Enhancement: Unique Email Check
         * (Prisma unique constraint is already in place, but we can catch it here for a cleaner error)
         */
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: 'Email đã được đăng ký cho một tài khoản khác' });
        }

        const hashedPassword = await bcrypt.hash(password, 8);

        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                full_name: full_name || email.split('@')[0],
                role: 'user' // All registrants are regular users
            }
        });

        const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });

        res.status(201).json({
            user: { id: user.id, email: user.email, role: user.role, full_name: user.full_name },
            token
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Lỗi hệ thống khi đăng ký' });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Vui lòng nhập đầy đủ thông tin' });
        }

        // Security Optimization: findUnique is safer and faster with the new unique email index
        const user = await prisma.user.findUnique({ where: { email } });
        
        if (!user) {
            return res.status(400).json({ error: 'Tài khoản hoặc mật khẩu không chính xác' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ error: 'Tài khoản hoặc mật khẩu không chính xác' });
        }

        const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });

        res.json({
            user: { id: user.id, email: user.email, role: user.role, full_name: user.full_name },
            token
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Lỗi hệ thống khi đăng nhập' });
    }
};

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Vui lòng cung cấp email' });
        }

        const user = await prisma.user.findUnique({ where: { email } });
        
        if (!user) {
            // Security Best Practice: Don't reveal if email exists
            return res.json({ message: 'Nếu email này tồn tại trong hệ thống, hướng dẫn đặt lại mật khẩu đã được gửi.' });
        }

        // Generate reset token
        const resetToken = crypto.randomBytes(32).toString('hex');
        const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour from now

        await prisma.user.update({
            where: { id: user.id },
            data: {
                resetPasswordToken: resetToken,
                resetPasswordExpires: resetTokenExpiry
            }
        });

        // Send email (async)
        const mailResult = await sendResetEmail(user.email, resetToken);

        res.json({ 
            message: 'Hướng dẫn đặt lại mật khẩu đã được gửi đến email của bạn.',
            // Only for dev: include preview URL in response
            previewUrl: mailResult.previewUrl 
        });
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ error: 'Lỗi hệ thống khi yêu cầu khôi phục mật khẩu' });
    }
};

const resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;

        if (!token || !password) {
            return res.status(400).json({ error: 'Dữ liệu không đầy đủ' });
        }

        if (password.length < 5) {
            return res.status(400).json({ error: 'Mật khẩu phải có ít nhất 5 ký tự' });
        }

        // Find user with valid token and not expired
        const user = await prisma.user.findFirst({
            where: {
                resetPasswordToken: token,
                resetPasswordExpires: {
                    gt: new Date()
                }
            }
        });

        if (!user) {
            return res.status(400).json({ error: 'Đường dẫn khôi phục không hợp lệ hoặc đã hết hạn' });
        }

        const hashedPassword = await bcrypt.hash(password, 8);

        await prisma.user.update({
            where: { id: user.id },
            data: {
                password: hashedPassword,
                resetPasswordToken: null,
                resetPasswordExpires: null
            }
        });

        res.json({ message: 'Mật khẩu của bạn đã được cập nhật thành công.' });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ error: 'Lỗi hệ thống khi đặt lại mật khẩu' });
    }
};

module.exports = { register, login, forgotPassword, resetPassword };
