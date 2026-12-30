import express from 'express';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/globalError.js';
import compression from 'compression';
import { requestId } from './middleware/requestId.js';
import hpp from "hpp";
import requestTimeout from './middleware/requestTimeout.js';
import { apiLimiter } from './middleware/apiLimiter.js';
import { timingMiddleware } from './middleware/timing.js';
import cors from "cors"
import { checkDatabase, connectDatabase } from './config/prisma.js';
import cookieParser from 'cookie-parser';
import authRouter from './routes/auth.routes.js';

const app = express();

app.set("trust proxy", 1)
app.use(compression())

app.use(
  cors({
    origin: function (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) {
      if (!origin) return callback(null, true)
      if (env.nodeEnv === "development") return callback(null, true)
      if ([process.env.FRONTEND_URL].indexOf(origin) !== -1) {
        callback(null, true)
      } else {
        console.warn(`[CORS] Origin not explicitly allowed: ${origin}`)
        callback(null, false)
      }
    },
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"]
  })
)

app.use(express.json({ limit: "2mb" }))
app.use(express.urlencoded({ limit: '2mb', extended: true }))
app.use(cookieParser());
app.use(requestId)
app.use(requestTimeout())
app.use("/api", timingMiddleware)
app.use(hpp())
app.use("/api", apiLimiter)

app.get("/api/health", async (_req: express.Request, res: express.Response) => {
  const db = await checkDatabase();
  const ok = db === "connected";

  res.status(ok ? 200 : 503).json({
    ok,
    status: ok ? "healthy" : "degraded",
    db,
    version: env.api_version,
    uptime: Math.round(process.uptime()),
    environment: env.nodeEnv,
    timestamp: new Date().toISOString()
  });
});


app.use("/api/auth", authRouter)



app.use("/api", notFoundHandler)
app.use(errorHandler)

app.listen(env.port, () => {
  console.log(`Server running in ${env.nodeEnv} mode on port ${env.port} (build ${env.api_version})`)
  connectDatabase()
})