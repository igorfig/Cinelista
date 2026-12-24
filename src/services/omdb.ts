import "dotenv/config";
import type {
    OmdbMovieResponse,
    OmdbSearch,
    OmdbSearchResponse,
} from "../types/omdb.types.js";
import type { SearchQuery } from "../schemas/movie.schema.js";
import {
    SearchTooBroadError,
    ExternalServiceError,
} from "../errors/AppError.js";

const OMDB_API_KEY = process.env.OMDB_API_KEY;
if (!OMDB_API_KEY) throw new Error("OMDB_API_KEY não definida no .env");

const BASE_URL = `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}`;

function clean(value?: string) {
    return !value || value === "N/A" ? null : value;
}

function throwExternalServiceError(
    operation: "busca por título" | "consulta por IMDb ID",
    providerError: string,
): never {
    console.error(`[OMDb] Falha (${operation}): ${providerError}`);
    throw new ExternalServiceError();
}

export interface SearchMoviesResult {
    results: {
        imdbId: string;

        title: string;

        type: "movie" | "series";

        poster: string | null;
    }[];

    totalResults: number;

    totalPages: number;

    page: number;
}

export async function searchMovies({
    title,
    page,
    type,
}: SearchQuery): Promise<SearchMoviesResult> {
    // consumir os filmes da API
    const query = encodeURIComponent(title);

    const request = await fetch(
        `${BASE_URL}&s=${query}&page=${page}&type=${type}`,
    );
    const data: OmdbSearchResponse = await request.json();

    if (data.Response === "False") {
        if (data.Error === "Movie not found!") {
            return {
                results: [],
                totalResults: 0,
                totalPages: 0,
                page,
            };
        } else if (data.Error === "Too many results.") {
            throw new SearchTooBroadError();
        }

        throwExternalServiceError("busca por título", data.Error);
    }

    const totalResults = Number(data.totalResults);

    return {
        results: data.Search.filter(
            (item): item is OmdbSearch & { Type: "movie" | "series" } =>
                item.Type === "movie" || item.Type === "series",
        ).map((item) => ({
            imdbId: item.imdbID,
            title: item.Title,
            type: item.Type,
            poster: clean(item.Poster),
        })),

        totalResults,
        totalPages: Math.ceil(totalResults / 10),
        page,
    };
}

export async function getMovieByImdbId(imdbId: string) {
    const query = encodeURIComponent(imdbId);

    const request = await fetch(`${BASE_URL}&i=${query}&plot=full`);
    const data: OmdbMovieResponse = await request.json();

    if (data.Response === "False") {
        if (
            data.Error === "Movie not found!" ||
            data.Error === "Incorrect IMDb ID."
        )
            return null;

        throwExternalServiceError("consulta por IMDb ID", data.Error);
    }

    if (data.Type === "episode") return null;

    const releasedDate = new Date(data.Released);

    const hasSeasons =
        data.Type === "series" &&
        data.totalSeasons &&
        data.totalSeasons !== "N/A";

    return {
        imdbId: data.imdbID,
        title: data.Title,
        released: isNaN(releasedDate.getTime()) ? null : releasedDate,
        runtime: clean(
            hasSeasons ? `${data.totalSeasons} seasons` : data.Runtime,
        ),
        genre: clean(data.Genre),
        plot: clean(data.Plot),
        poster: clean(data.Poster),
        type: data.Type,
    };
}
