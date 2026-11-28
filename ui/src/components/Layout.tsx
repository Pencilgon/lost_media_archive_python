import { Outlet } from "react-router-dom";
import Sidebar from "./layout/Sidebar";
import Header from "./layout/Header";

export default function Layout() {
    return (
        <div className="min-h-screen bg-[#101719] text-[#E5EEEE]">
            <Sidebar />

            <div className="ml-64 min-h-screen">
                <Header />

                <main className="p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}