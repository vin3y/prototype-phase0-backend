import dotenv from 'dotenv';
import express from "express";
import cookieParser from 'cookie-parser';
import connectDB from "./config/db";
import authRoutes from "./modules/auth";


dotenv.config();

const app = express();
const PORT = 8080;


app.use(express.json());
app.use(cookieParser());


app.get("/", (_req, res) => {
  res.status(200).json({ message: "Hello world" });
});

app.use("/api/auth", authRoutes);

// Start Server
const startServer = async () => {
  try {
    await connectDB();
    console.log("Database connected successfully");

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();