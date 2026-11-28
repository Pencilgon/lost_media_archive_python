import { useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";

import {
    updateUsername,
    updatePassword,
} from "../api/auth";

import type {
    UsernameUpdate,
    PasswordUpdate,
} from "../types/auth";

import {
    User,
    Lock,
    ShieldCheck,
    Save,
    KeyRound,
} from "lucide-react";

export default function ProfilePage() {
    const { user, updateUser } = useAuth();

    // Username form
    const [username, setUsername] = useState(user?.username ?? "");
    const [usernameLoading, setUsernameLoading] = useState(false);
    const [usernameMessage, setUsernameMessage] = useState("");
    const [usernameError, setUsernameError] = useState("");

    // Password form
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");

    async function handleUsernameUpdate(event: FormEvent) {
        event.preventDefault();

        setUsernameMessage("");
        setUsernameError("");

        if (!username.trim()) {
            setUsernameError("Username cannot be empty.");
            return;
        }

        if (username.trim().length < 3 || username.trim().length > 50) {
            setUsernameError("Username must contain 3–50 characters.");
            return;
        }

        if (username.trim() === user?.username) {
            setUsernameError("This is already your current username.");
            return;
        }

        try {
            setUsernameLoading(true);

            const data: UsernameUpdate = {
                username: username.trim(),
            };

            const updatedUser = await updateUsername(data);

            // Update AuthContext and Header immediately
            updateUser(updatedUser);

            setUsernameMessage("Username updated successfully.");
        } catch (error: any) {
            if (error.response?.status === 409) {
                setUsernameError("This username is already taken.");
            } else {
                setUsernameError(
                    error.response?.data?.detail ||
                    "Failed to update username."
                );
            }
        } finally {
            setUsernameLoading(false);
        }
    }

    async function handlePasswordUpdate(event: FormEvent) {
        event.preventDefault();

        setPasswordMessage("");
        setPasswordError("");

        if (newPassword.length < 8 || newPassword.length > 128) {
            setPasswordError(
                "New password must contain 8–128 characters."
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordError("New passwords do not match.");
            return;
        }

        if (currentPassword === newPassword) {
            setPasswordError(
                "New password must be different from the current password."
            );
            return;
        }

        try {
            setPasswordLoading(true);

            const data: PasswordUpdate = {
                current_password: currentPassword,
                new_password: newPassword,
            };

            await updatePassword(data);

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            setPasswordMessage("Password changed successfully.");
        } catch (error: any) {
            setPasswordError(
                error.response?.data?.detail ||
                "Failed to change password. Check your current password."
            );
        } finally {
            setPasswordLoading(false);
        }
    }

    return (
        <div className="mx-auto max-w-4xl space-y-8">

            {/* Page heading */}
            <div>
                <h1 className="text-3xl font-bold">
                    Profile Settings
                </h1>

                <p className="mt-2 text-gray-400">
                    Manage your account information and security settings.
                </p>
            </div>

            {/* Account information */}
            <section className="overflow-hidden rounded-xl border border-[#26383C] bg-[#131D20]">

                <div className="flex items-center gap-3 border-b border-[#26383C] p-6">
                    <div className="rounded-lg bg-[#2B6771]/20 p-3">
                        <User className="h-6 w-6 text-[#6FC3CE]" />
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold">
                            Account Information
                        </h2>

                        <p className="text-sm text-gray-400">
                            Your account details
                        </p>
                    </div>
                </div>

                <div className="space-y-6 p-6">

                    {/* Username */}
                    <form
                        onSubmit={handleUsernameUpdate}
                        className="space-y-4"
                    >
                        <div>
                            <label className="mb-2 block text-sm text-gray-400">
                                Username
                            </label>

                            <input
                                type="text"
                                value={username}
                                onChange={(event) => {
                                    setUsername(event.target.value);
                                    setUsernameError("");
                                    setUsernameMessage("");
                                }}
                                minLength={3}
                                maxLength={50}
                                required
                                className="w-full rounded-lg border border-[#304448] bg-[#101719] px-4 py-3 outline-none transition focus:border-[#2B6771]"
                            />
                        </div>

                        {usernameError && (
                            <p className="text-sm text-red-400">
                                {usernameError}
                            </p>
                        )}

                        {usernameMessage && (
                            <p className="text-sm text-green-400">
                                {usernameMessage}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={usernameLoading}
                            className="flex items-center gap-2 rounded-lg bg-[#2B6771] px-5 py-3 font-medium transition hover:bg-[#367F8A] disabled:opacity-50"
                        >
                            <Save size={17} />

                            {usernameLoading
                                ? "Saving..."
                                : "Save Username"}
                        </button>
                    </form>
                </div>
            </section>

            {/* Security */}
            <section className="overflow-hidden rounded-xl border border-[#26383C] bg-[#131D20]">

                <div className="flex items-center gap-3 border-b border-[#26383C] p-6">
                    <div className="rounded-lg bg-[#2B6771]/20 p-3">
                        <ShieldCheck className="h-6 w-6 text-[#6FC3CE]" />
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold">
                            Security
                        </h2>

                        <p className="text-sm text-gray-400">
                            Keep your account secure
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={handlePasswordUpdate}
                    className="space-y-5 p-6"
                >
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                        <KeyRound size={16} />
                        Change your password
                    </div>

                    {/* Current password */}
                    <div>
                        <label className="mb-2 block text-sm text-gray-400">
                            Current Password
                        </label>

                        <input
                            type="password"
                            value={currentPassword}
                            onChange={(event) =>
                                setCurrentPassword(event.target.value)
                            }
                            required
                            autoComplete="current-password"
                            placeholder="Enter current password"
                            className="w-full rounded-lg border border-[#304448] bg-[#101719] px-4 py-3 outline-none transition focus:border-[#2B6771]"
                        />
                    </div>

                    {/* New password */}
                    <div>
                        <label className="mb-2 block text-sm text-gray-400">
                            New Password
                        </label>

                        <input
                            type="password"
                            value={newPassword}
                            onChange={(event) =>
                                setNewPassword(event.target.value)
                            }
                            required
                            minLength={8}
                            maxLength={128}
                            autoComplete="new-password"
                            placeholder="Enter new password"
                            className="w-full rounded-lg border border-[#304448] bg-[#101719] px-4 py-3 outline-none transition focus:border-[#2B6771]"
                        />

                        <p className="mt-2 text-xs text-gray-500">
                            Password must contain 8–128 characters.
                        </p>
                    </div>

                    {/* Confirm password */}
                    <div>
                        <label className="mb-2 block text-sm text-gray-400">
                            Confirm New Password
                        </label>

                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(event) =>
                                setConfirmPassword(event.target.value)
                            }
                            required
                            autoComplete="new-password"
                            placeholder="Confirm new password"
                            className="w-full rounded-lg border border-[#304448] bg-[#101719] px-4 py-3 outline-none transition focus:border-[#2B6771]"
                        />
                    </div>

                    {passwordError && (
                        <p className="text-sm text-red-400">
                            {passwordError}
                        </p>
                    )}

                    {passwordMessage && (
                        <p className="text-sm text-green-400">
                            {passwordMessage}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={passwordLoading}
                        className="flex items-center gap-2 rounded-lg bg-[#2B6771] px-5 py-3 font-medium transition hover:bg-[#367F8A] disabled:opacity-50"
                    >
                        <Lock size={17} />

                        {passwordLoading
                            ? "Changing Password..."
                            : "Change Password"}
                    </button>
                </form>
            </section>

            {/* Account status */}
            <div className="flex items-center gap-3 rounded-xl border border-[#26383C] bg-[#131D20] p-5">
                <ShieldCheck className="h-6 w-6 text-green-400" />

                <div>
                    <p className="font-medium">Account Active</p>

                    <p className="text-sm text-gray-400">
                        You are currently authenticated.
                    </p>
                </div>
            </div>
        </div>
    );
}