import api from "./client";
import type {
    RecoveryAttempt,
    RecoveryAttemptCreate,
} from "../types/attempts";

export async function getMediaAttempts(
    mediaId: number
): Promise<RecoveryAttempt[]> {
    const response = await api.get<RecoveryAttempt[]>(
        `/attempts/media/${mediaId}/attempts`
    );

    return response.data;
}

export async function getAttempt(id: number): Promise<RecoveryAttempt> {
    const response = await api.get<RecoveryAttempt>(`/attempts/${id}`);
    return response.data;
}

export async function createRecoveryAttempt(
    mediaId: number,
    data: RecoveryAttemptCreate
): Promise<RecoveryAttempt> {
    const response = await api.post<RecoveryAttempt>(
        `/attempts/media/${mediaId}/attempts`,
        data
    );

    return response.data;
}