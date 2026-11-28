import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Library,
    FolderOpen,
    UserRound,
    Archive,
} from "lucide-react";

const navigation = [
    {
        name: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        name: "Media Archive",
        path: "/media",
        icon: Library,
    },
    {
        name: "Collections",
        path: "/collections",
        icon: FolderOpen,
    },
    {
        name: "Profile",
        path: "/profile",
        icon: UserRound,
    },
];

export default function Sidebar() {
    return (
        <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-white/5 bg-[#131D20]">
            {/* Logo */}
            <div className="flex h-20 items-center gap-3 border-b border-white/5 px-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2B6771]">
                    <Archive size={22} className="text-white" />
                </div>

                <div>
                    <h1 className="text-lg font-bold text-[#E5EEEE]">
                        Lost Media
                    </h1>
                    <p className="text-xs text-gray-500">
                        Archive Platform
                    </p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-2 px-4 py-6">
                <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Workspace
                </p>

                {navigation.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                                    isActive
                                        ? "bg-[#2B6771]/20 text-[#6FC3CE]"
                                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                                }`
                            }
                        >
                            <Icon size={19} />
                            {item.name}
                        </NavLink>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="border-t border-white/5 p-5">
                <p className="text-xs text-gray-500">
                    Lost Media Archive
                </p>
                <p className="mt-1 text-xs text-gray-600">
                    Preserve the forgotten.
                </p>
            </div>
        </aside>
    );
}