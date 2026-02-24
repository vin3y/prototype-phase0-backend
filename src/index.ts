import express from "express";
import connectDB from "./config/db";
import authRoutes from "./modules/auth";

const app = express();
const PORT = 8080;

// Middlewares
app.use(express.json());

// Routes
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