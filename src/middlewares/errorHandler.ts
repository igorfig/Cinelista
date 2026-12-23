import type { NextFunction, Request, Response } from "express";
import { AppError, InvalidJsonError } from "../errors/AppError.js";

const isJsonParseError = (
    err: unknown,
): err is { type: "entity.parse.failed" } =>
    typeof err === "object" &&
    err !== null &&
    "type" in err &&
    err.type === "entity.parse.failed";

export const notFoundHandler = (
    req: Request,
    _res: Response,
    next: NextFunction,
) => {
    next(
        new AppError(
            `Rota ${req.method} ${req.path} não encontrada`,
            404,
            "ROUTE_NOT_FOUND",
        ),
    );
};

export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    _next: NextFunction,
) => {
    const error = isJsonParseError(err) ? new InvalidJsonError() : err;

    if (error instanceof AppError) {
        return res.status(error.statusCode).json({
            error: {
                code: error.code,
                message: error.message,
                details: error.details,
            },
        });
    }

    console.error({ err, method: req.method, url: req.originalUrl });

    res.status(500).json({
        error: {
            code: "INTERNAL_ERROR",
            message: "Erro interno do servidor",
        },
    });
};
