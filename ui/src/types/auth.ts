export interface LoginRequest {
    username: string;
    password: string;
}

export interface SignupRequest {
    username: string;
    password: string;
}

export interface User {
    id: number;
    username: string;
}

export interface TokenResponse {
    access_token: string;
    token_type: string;
}

export interface UsernameUpdate {
    username: string;
}

export interface PasswordUpdate {
    current_password: string;
    new_password: string;
}