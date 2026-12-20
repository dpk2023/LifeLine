const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const bloodBankRoutes = require("./routes/bloodBankRoutes");
const bloodInventoryRoutes = require("./routes/bloodInventoryRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

dotenv.config();

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/blood-requests", require("./routes/bloodRequestRoutes"));
app.use("/api/donors", require("./routes/donorRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/blood-banks", bloodBankRoutes);
app.use("/api/blood-inventory", bloodInventoryRoutes);
app.use("/api/notifications", notificationRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();