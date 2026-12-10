import type { ErrorRequestHandler } from "express";
import { AppError } from "../lib/app-error.js";

const titles: Record<number, string> = {
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  409: "Conflict",
  422: "Unprocessable Content",
  429: "Too Many Requests",
};

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  void _next;
  // 1. Expected errors: we chose the status and the message
  if (err instanceof AppError) {
    req.log.warn({ code: err.code }, err.message);
    res
      .status(err.status)
      .type("application/problem+json")
      .json({
        type: `/errors/${err.code}`,
        title: titles[err.status] ?? "Error",
        status: err.status,
        detail: err.message,
        instance: req.originalUrl,
        requestId: req.id,
        ...(err.errors ? { errors: err.errors } : {}), // ← NEW
      });
    return;
  }

  // 2. Unexpected errors (bugs): log EVERYTHING, show the user NOTHING
  req.log.error({ err }, "Unhandled error");
  res.status(500).type("application/problem+json").json({
    type: "about:blank",
    title: "Internal Server Error",
    status: 500,
    detail: "Something went wrong. Please try again later.",
    instance: req.originalUrl,
    requestId: req.id,
  });
};
