import { useLocation, useNavigate } from "react-router-dom";
import { LogOut, UserRound } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const pageTitles: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/media": "Media Archive",
    "/collections": "Collections",
    "/profile": "Profile Settings",
};

export default function Header() {
    const location = useLocation();
    const navigate = useNavigate();

    const { user, logout } = useAuth();

    const title =
        pageTitles[location.pathname] ??
        (location.pathname.startsWith("/media/")
            ? "Media Details"
            : "Lost Media Archive");

    function handleLogout() {
        logout();
        navigate("/dashboard", { replace: true });
    }

    return (
        <header className="flex h-20 items-center justify-between border-b border-white/5 bg-[#131D20] px-8">
            <div>
                <h2 className="text-xl font-semibold text-[#E5EEEE]">
                    {title}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                    Welcome to your workspace
                </p>
            </div>

            <div className="flex items-center gap-4">
                {user ? (
                    <>
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2B6771]/20">
                                <UserRound
                                    size={19}
                                    className="text-[#6FC3CE]"
                                />
                            </div>

                            <div>
                                <p className="text-sm font-medium text-[#E5EEEE]">
                                    {user.username}
                                </p>

                                <p className="text-xs text-gray-500">
                                    Account
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-400 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
                        >
                            <LogOut size={16} />
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <button
                            onClick={() => navigate("/login")}
                            className="text-sm text-gray-400 transition hover:text-white"
                        >
                            Sign in
                        </button>

                        <button
                            onClick={() => navigate("/signup")}
                            className="rounded-lg bg-[#2B6771] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#347C87]"
                        >
                            Create account
                        </button>
                    </>
                )}
            </div>
        </header>
    );
}