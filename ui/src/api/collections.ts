import api from "./client";
import type {
    Collection,
    CollectionCreate,
    CollectionUpdate,
} from "../types/collections";

export async function getCollections(): Promise<Collection[]> {
    const response = await api.get<Collection[]>("/collections");
    return response.data;
}

export async function getCollection(id: number): Promise<Collection> {
    const response = await api.get<Collection>(`/collections/${id}`);
    return response.data;
}

export async function createCollection(
    data: CollectionCreate
): Promise<Collection> {
    const response = await api.post<Collection>("/collections", data);
    return response.data;
}

export async function updateCollection(
    id: number,
    data: CollectionUpdate
): Promise<Collection> {
    const response = await api.patch<Collection>(
        `/collections/${id}`,
        data
    );
    return response.data;
}

export async function deleteCollection(id: number): Promise<void> {
    await api.delete(`/collections/${id}`);
}

export async function getCollectionMedia(id: number): Promise<Media[]> {
    const response = await api.get(`/collections/${id}/media`);
    return response.data;
}