require('dotenv').config();
const app = require('./src/app');
const port = process.env.PORT || 4000;

app.listen(port, () => {
    console.log(`🚀 Server running on port ${port}`);
});

// Force the process to stay alive
setInterval(() => {}, 1000 * 60 * 60);

process.on('uncaughtException', (err) => {
    console.error('CRITICAL: Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('CRITICAL: Unhandled Rejection at:', promise, 'reason:', reason);
});
