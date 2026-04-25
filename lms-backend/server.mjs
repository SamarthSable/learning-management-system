import express from "express";
import { connect, disconnect } from "./config/db.mjs";
import chalk from "chalk";
import cors from "cors";
import userRouter from "./routes/user-router.mjs";
import courseRouter from "./routes/course-router.mjs";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/user", userRouter);
app.use("/api/course", courseRouter);

const server = app.listen(process.env.PORT, async () => {
  console.log(
    chalk.greenBright(`Server is running on port ${process.env.PORT}`),
  );
  await connect(process.env.CONNECTION_STRING);
});

app.get("/test-server", (req, res) => {
  res.send("MY SERVER IS RUNNING ✅");
});
process.on("SIGINT", async () => {
  console.log(
    chalk.yellowBright("Received SIGINT. Shutting down gracefully..."),
  );
  await disconnect();
  await server.close();
  process.exit(0);
});

process.on("uncaughtException", async (err) => {
  console.error(chalk.redBright("Uncaught Exception:", err));
  await disconnect();
  process.exit(1);
});

process.on("unhandledRejection", async (reason, promise) => {
  console.error(
    chalk.redBright("Unhandled Rejection at:", promise, "reason:", reason),
  );
  await disconnect();
  process.exit(1);
});
