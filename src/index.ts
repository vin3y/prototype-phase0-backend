import express, { Application, Request, Response } from "express";
import connectDB from "./config/db";

const app: Application = express();
const PORT: number = 8080;

const connectServer = async () => {
  await connectDB();
  app.use(express.json());

  app.use("/", (req: Request, res: Response) => {
    res.json({ message: "Hello word" });
  });

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

connectServer();