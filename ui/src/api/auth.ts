import api from "./client";

import type {
    User,
    UsernameUpdate,
    PasswordUpdate,
} from "../types/auth";

export async function updateUsername(data: UsernameUpdate): Promise<User> {
    const response = await api.patch<User>("/auth/me/username", data);
    return response.data;
}

export async function updatePassword(data: PasswordUpdate): Promise<void> {
    await api.patch("/auth/me/password", data);
}