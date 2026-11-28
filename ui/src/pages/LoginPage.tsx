import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { Archive, Lock, User } from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const successMessage = location.state?.message;

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            await login({ username, password });
            navigate("/dashboard", { replace: true });
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.detail ??
                    "Unable to sign in. Please try again."
                );
            } else {
                setError("Something went wrong.");
            }
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-[#101719] flex items-center justify-center px-4 py-10">

            <div className="w-full max-w-md">

                <div className="flex flex-col items-center mb-8">
                    <div className="bg-[#2B6771] p-3 rounded-xl mb-4">
                        <Archive size={32} className="text-white" />
                    </div>

                    <h1 className="text-2xl font-bold text-white">
                        Lost Media Archive
                    </h1>

                    <p className="text-gray-400 mt-2 text-sm">
                        Discover the forgotten.
                    </p>
                </div>

                <div className="bg-[#1C292C] border border-[#344548] rounded-2xl p-8">

                    <h2 className="text-2xl font-semibold text-white">
                        Welcome back
                    </h2>

                    <p className="text-gray-400 mt-2 mb-6">
                        Sign in to access your archive.
                    </p>

                    {successMessage && (
                        <div className="mb-5 p-3 rounded-lg bg-green-900/30 border border-green-700 text-green-300 text-sm">
                            {successMessage}
                        </div>
                    )}

                    {error && (
                        <div className="mb-5 p-3 rounded-lg bg-red-900/30 border border-red-700 text-red-300 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div>
                            <label className="block text-sm text-gray-300 mb-2">
                                Username
                            </label>

                            <div className="relative">
                                <User
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                                />

                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Enter your username"
                                    required
                                    autoComplete="username"
                                    className="w-full bg-[#101719] border border-[#344548] rounded-lg py-3 pl-10 pr-4 text-white placeholder-gray-500 outline-none focus:border-[#2B6771] transition"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm text-gray-300 mb-2">
                                Password
                            </label>

                            <div className="relative">
                                <Lock
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                                />

                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    required
                                    autoComplete="current-password"
                                    className="w-full bg-[#101719] border border-[#344548] rounded-lg py-3 pl-10 pr-4 text-white placeholder-gray-500 outline-none focus:border-[#2B6771] transition"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#2B6771] hover:bg-[#347D89] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition"
                        >
                            {loading ? "Signing in..." : "Sign in"}
                        </button>

                    </form>

                    <p className="text-center text-gray-400 text-sm mt-6">
                        Don't have an account?{" "}
                        <Link
                            to="/signup"
                            className="text-[#63AAB5] hover:text-white transition"
                        >
                            Create one
                        </Link>
                    </p>

                </div>

                <p className="text-center text-gray-600 text-xs mt-6">
                    Lost Media Archive © 2026
                </p>

            </div>
        </div>
    );
}