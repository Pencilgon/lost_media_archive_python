import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { Archive, Lock, User } from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function SignupPage() {
    const { signup } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            await signup({ username, password });

            navigate("/login", {
                replace: true,
                state: {
                    message: "Account created successfully. You can now sign in.",
                },
            });
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.detail ??
                    "Unable to create your account."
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
                        Become part of the recovery effort.
                    </p>
                </div>

                <div className="bg-[#1C292C] border border-[#344548] rounded-2xl p-8">

                    <h2 className="text-2xl font-semibold text-white">
                        Create account
                    </h2>

                    <p className="text-gray-400 mt-2 mb-6">
                        Join the archive community.
                    </p>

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
                                    placeholder="Choose a username"
                                    required
                                    minLength={3}
                                    maxLength={50}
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
                                    placeholder="Create a password"
                                    required
                                    minLength={8}
                                    maxLength={128}
                                    autoComplete="new-password"
                                    className="w-full bg-[#101719] border border-[#344548] rounded-lg py-3 pl-10 pr-4 text-white placeholder-gray-500 outline-none focus:border-[#2B6771] transition"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm text-gray-300 mb-2">
                                Confirm password
                            </label>

                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Repeat your password"
                                required
                                autoComplete="new-password"
                                className="w-full bg-[#101719] border border-[#344548] rounded-lg py-3 px-4 text-white placeholder-gray-500 outline-none focus:border-[#2B6771] transition"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#2B6771] hover:bg-[#347D89] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition"
                        >
                            {loading ? "Creating account..." : "Create account"}
                        </button>

                    </form>

                    <p className="text-center text-gray-400 text-sm mt-6">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="text-[#63AAB5] hover:text-white transition"
                        >
                            Sign in
                        </Link>
                    </p>

                </div>
            </div>
        </div>
    );
}