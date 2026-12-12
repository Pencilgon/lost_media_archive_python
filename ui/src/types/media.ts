export type MediaType =
    | "movie"
    | "game"
    | "music"
    | "book"
    | "video"
    | "other";

export type RecoveryStatus =
    | "lost"
    | "partially_recovered"
    | "found";

export interface Media {
    id: number;
    title: string;
    media_type: MediaType;
    release_year: number | null;
    recovery_status: RecoveryStatus;
    description: string | null;
    source_url: string | null;
    collection_id: number | null;
}

export interface MediaCreate {
    title: string;
    media_type: MediaType;
    release_year?: number | null;
    recovery_status?: RecoveryStatus;
    description?: string | null;
    source_url?: string | null;
    collection_id?: number | null;
}

export interface MediaUpdate {
    title?: string | null;
    media_type?: MediaType | null;
    release_year?: number | null;
    recovery_status?: RecoveryStatus | null;
    description?: string | null;
    source_url?: string | null;
    collection_id?: number | null;
}

export interface MediaFilters {
    search?: string;
    media_type?: MediaType;
    recovery_status?: RecoveryStatus;
    page?: number;
    page_size?: number;
}

export interface MediaPage {
    items: Media[];
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
}