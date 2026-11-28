import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";

import api from "../api/client";

import type {
    LoginRequest,
    SignupRequest,
    User,
} from "../types/auth";

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (credentials: LoginRequest) => Promise<void>;
    signup: (credentials: SignupRequest) => Promise<void>;
    logout: () => void;
    updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadUser() {
            const token = sessionStorage.getItem("access_token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const response = await api.get<User>("/auth/me");
                setUser(response.data);
            } catch {
                sessionStorage.removeItem("access_token");
                setUser(null);
            } finally {
                setLoading(false);
            }
        }

        loadUser();
    }, []);

    async function login(credentials: LoginRequest) {
        const response = await api.post("/auth/login", credentials);

        sessionStorage.setItem(
            "access_token",
            response.data.access_token
        );

        try {
            const userResponse = await api.get<User>("/auth/me");
            setUser(userResponse.data);
        } catch (error) {
            sessionStorage.removeItem("access_token");
            throw error;
        }
    }

    async function signup(credentials: SignupRequest) {
        await api.post("/auth/signup", credentials);
    }

    function logout() {
        sessionStorage.removeItem("access_token");
        setUser(null);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                signup,
                logout,
                updateUser: (updatedUser) => setUser(updatedUser),
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}