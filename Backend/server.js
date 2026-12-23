const connectDB = require('./src/config/database');
const app = require('./app');

const port = process.env.PORT || 3000;
connectDB().then(() => {
    app.listen(port, "0.0.0.0", () => {
        console.log(`Server is running on port ${port}`);
    });
});
