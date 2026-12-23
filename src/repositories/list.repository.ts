import { prisma } from "../../lib/prisma.js";

import type {
    createListInput,
    updateListInput,
} from "../schemas/list.schema.js";
import { omitUndefined } from "../utils/omitUndefined.js";
import { translatePrismaError } from "../errors/prismaError.js";

export const listRepository = {
    findAll() {
        return prisma.list.findMany();
    },

    findById(listId: string) {
        return prisma.list.findUnique({
            where: {
                id: listId,
            },
            include: {
                movies: { include: { movie: true } },
            },
        });
    },

    create(data: createListInput) {
        return prisma.list.create({
            data: omitUndefined(data),
        });
    },

    async update(listId: string, data: updateListInput) {
        try {
            return await prisma.list.update({
                where: { id: listId },
                data: omitUndefined(data),
            });
        } catch (error) {
            translatePrismaError(error);
        }
    },

    async delete(listId: string) {
        try {
            return await prisma.list.delete({
                where: { id: listId },
            });
        } catch (error) {
            translatePrismaError(error);
        }
    },

    async addMovie(listId: string, movieId: string) {
        try {
            return await prisma.listMovie.create({
                data: { listId, movieId },
            });
        } catch (error) {
            translatePrismaError(error);
        }
    },

    async listExists(listId: string) {
        const list = await prisma.list.findUnique({
            where: { id: listId },
            select: { id: true },
        });

        return list !== null;
    },

    async movieExistsInList(listId: string, movieId: string) {
        const movieInList = await prisma.listMovie.findUnique({
            where: {
                listId_movieId: { listId, movieId },
            },

            select: { listId: true },
        });

        return movieInList !== null;
    },

    deleteMovie(listId: string, movieId: string) {
        return prisma.listMovie.deleteMany({
            where: { listId, movieId },
        });
    },
};
