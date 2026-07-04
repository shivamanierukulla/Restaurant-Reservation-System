import exp from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import authApi from "./Routes/authRoutes.js";
import tableApi from "./Routes/tableRoute.js";
import resApi from "./Routes/reservationRoutes.js";
import userApi from "./Routes/userRoutes.js";
import seedTable from "./seed/seedTables.js";
import seedAdmin from "./seed/seedAdmin.js";

dotenv.config();

const app = exp();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || "*", credentials: true }));
app.use(exp.json());

// Routes
app.use("/auth-api", authApi);
app.use("/table-api", tableApi);
app.use("/res-api", resApi);
app.use("/user-api", userApi);

// Health check
app.get("/", (req, res) => res.json({ message: "Restaurant Reservation API is running" }));

// Start server
const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL);
    console.log(`MongoDB connected to ${process.env.MONGODB_URL}`);
    await seedTable();
    await seedAdmin();
    app.listen(process.env.PORT || 5050, () => {
      console.log(`Server running on port ${process.env.PORT || 5050}`);
    });
  } catch (err) {
    console.error("Server failed to start:", err);
    process.exit(1);
  }
};

startServer();

// Centralized error handler
app.use((err, req, res, next) => {
  console.error(err);
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});
