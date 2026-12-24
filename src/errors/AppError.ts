export class AppError extends Error {
    constructor(
        message: string,
        public readonly statusCode = 500,
        public readonly code = "INTERNAL_ERROR",
        public readonly details?: unknown,
    ) {
        super(message);

        Error.captureStackTrace(this, this.constructor);
    }
}

export class NotFoundError extends AppError {
    constructor(resource: string) {
        super(`${resource} não encontrado`, 404, "NOT_FOUND");
    }
}

export class ConflictError extends AppError {
    constructor(message: string) {
        super(message, 409, "CONFLICT");
    }
}

export class ValidationError extends AppError {
    constructor(details: unknown) {
        super("Dados inválidos", 400, "VALIDATION_ERROR", details);
    }
}

export class UnauthorizedError extends AppError {
    constructor(message = "Não autorizado") {
        super(message, 401, "UNAUTHORIZED");
    }
}

export class InvalidJsonError extends AppError {
    constructor() {
        super("JSON inválido", 400, "INVALID_JSON");
    }
}

export class SearchTooBroadError extends AppError {
    constructor() {
        super("Informe um título mais específico.", 400, "SEARCH_TOO_BROAD");
    }
}

export class ExternalServiceError extends AppError {
    constructor() {
        super(
            "Serviço externo indisponível no momento. Tente novamente mais tarde.",
            502,
            "EXTERNAL_SERVICE_ERROR",
        );
    }
}
