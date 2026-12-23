import { Prisma } from "../generated/prisma/client.js";
import { ConflictError, NotFoundError } from "./AppError.js";

export function translatePrismaError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        switch (error.code) {
            case "P2002":
                throw new ConflictError("Filme/série já está na lista");
            case "P2025":
                throw new NotFoundError("Lista");
            case "P2003":
                throw new NotFoundError("Lista ou filme/série");
        }
    }

    throw error;
}
