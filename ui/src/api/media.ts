import api from "./client";
import type {
    Media,
    MediaCreate,
    MediaUpdate,
    MediaFilters,
    MediaPage
} from "../types/media";

export async function getMedia(filters?: MediaFilters): Promise<MediaPage> {
    const response = await api.get<MediaPage>("/media", {
        params: filters,
    });
    return response.data;
}

export async function getMediaById(id: number): Promise<Media> {
    const response = await api.get<Media>(`/media/${id}`);
    return response.data;
}

export async function createMedia(data: MediaCreate): Promise<Media> {
    const response = await api.post<Media>("/media", data);
    return response.data;
}

export async function updateMedia(
    id: number,
    data: MediaUpdate
): Promise<Media> {
    const response = await api.patch<Media>(`/media/${id}`, data);
    return response.data;
}

export async function deleteMedia(id: number): Promise<void> {
    await api.delete(`/media/${id}`);
}