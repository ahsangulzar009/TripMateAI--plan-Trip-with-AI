import { env } from "@/config/env.js";
import type { NextFunction, Request, Response } from "express";
import { requestIdOf } from "./requestId.js";


type CustomError = Error & {
  status?: number;
  statusCode?: number;
  type?: string
}

type DbError = {
  status: number;
  code: string;
  message: string;
};

function mapDbError(err: Error): DbError | null {
  const source = err.cause instanceof Error ? err.cause : err;
  const prismaCode = "code" in source
    ? String(source.code)
    : "";

  switch (prismaCode) {
    // Unique constraint violation
    case "P2002":
      return {
        status: 409,
        code: "duplicate",
        message: "This record already exists",
      };

    // Foreign key constraint violation
    case "P2003":
      return {
        status: 409,
        code: "reference_conflict",
        message: "A related record is missing or still in use",
      };

    // Required field is missing
    case "P2011":
    case "P2012":
      return {
        status: 400,
        code: "missing_field",
        message: "A required field is missing",
      };

    // Record not found
    case "P2025":
      return {
        status: 404,
        code: "not_found",
        message: "The requested record was not found",
      };

    // Value too long for column
    case "P2000":
      return {
        status: 400,
        code: "value_too_long",
        message: "A value is too long",
      };

    // Invalid value for field
    case "P2006":
    case "P2007":
    case "P2008":
    case "P2009":
      return {
        status: 400,
        code: "invalid_value",
        message: "A provided value is invalid",
      };

    // Database connection errors
    case "P1001":
    case "P1002":
    case "P1008":
    case "P1017":
    case "P2024":
      return {
        status: 503,
        code: "db_unavailable",
        message: "Database is not available, try again shortly",
      };
  }

  return null;
}

function mapJwtError(err: Error) {
  switch (err.name) {
    case "JsonWebTokenError":
      return {
        status: 401,
        code: "invalid_token",
        message: "Invalid authentication token",
      };

    case "TokenExpiredError":
      return {
        status: 401,
        code: "token_expired",
        message: "Your authentication token has expired",
      };

    case "NotBeforeError":
      return {
        status: 401,
        code: "token_not_active",
        message: "Your authentication token is not active yet",
      };

    default:
      return null;
  }
}

export function errorHandler(err: CustomError, req: Request, res: Response, _next: NextFunction) {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : (err.statusCode ?? err.status ?? 500)
  let message = err.message || "Something went wrong"
  let code = "error"
  let hint: string | undefined = undefined
  const dbError = mapDbError(err);
  const jwtError = mapJwtError(err);

  if (err.type === "entity.parse.failed") {
    statusCode = 400
    code = "bad_json"
    message = "The request body is not valid JSON"
  } else if (err.type === "entity.too.large") {
    statusCode = 413
    code = "too_large"
    message = "The request body is too large (limit 2 MB)"
  } else if (dbError) {
    statusCode = dbError.status
    code = dbError.code
    message = dbError.message
  } else if (jwtError) {
    statusCode = jwtError.status;
    code = jwtError.code;
    message = jwtError.message;
  } else if (statusCode === 500) {
    code = "server_error"
  } else if (statusCode === 401) {
    code = "unauthorized"
  } else if (statusCode === 403) {
    code = "forbidden"
  } else if (statusCode === 404) {
    if (code !== "not_found") {
      code = "not_found_error";
      hint = `This API is build ${env.api_version}; a client expecting a newer route needs the API restarted.`;
    }
  } else if (statusCode === 400) {
    code = "bad_request"
  } else if (statusCode === 409) {
    code = "conflict"
  } else if (statusCode === 429) {
    code = "rate_limited"
  }

  const requestId = requestIdOf(res);
  if (statusCode >= 500) {
    console.error(`[api] ${req.method} ${req.originalUrl} -> ${statusCode}:`, err)
    if (statusCode === 500 && env.nodeEnv === "production") {
      message = `Something went wrong on our side. The team has been notified - Quote request ${requestId}`
    }
  }

  if (res.headersSent) return;

  res.status(statusCode).json({
    success: false,
    code,
    message,
    path: req.originalUrl,
    ...(requestId ? { requestId } : {}),
    ...(hint ? { hint } : {}),
    ...(env.nodeEnv !== "production" ? { stack: err.stack } : {})
  })

}


export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({
    success: false,
    code: "not_found",
    message: `No route for ${req.method} ${req.originalUrl}`,
    path: req.originalUrl,
    requestId: requestIdOf(res),
    hint: `This API is build ${env.api_version}. If a client expects a route this build does not serve, restart the API after pulling.`,
    version: env.api_version
  })
}