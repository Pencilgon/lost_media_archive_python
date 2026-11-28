import {
    BrowserRouter,
    Navigate,
    Route,
    Routes,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import DashboardPage from "./pages/DashboardPage";
import MediaPage from "./pages/MediaPage";
import MediaDetailsPage from "./pages/MediaDetailsPage";
import ProfilePage from "./pages/ProfilePage";
import CollectionsPage from "./pages/CollectionsPage";
import CollectionDetailsPage from "./pages/CollectionDetailsPage";

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    {/* Public authentication pages */}
                    <Route
                        path="/login"
                        element={<LoginPage />}
                    />

                    <Route
                        path="/signup"
                        element={<SignupPage />}
                    />

                    {/* Shared layout */}
                    <Route element={<Layout />}>
                        <Route
                            path="/"
                            element={<Navigate to="/dashboard" replace />}
                        />

                        {/* Public pages */}
                        <Route
                            path="/dashboard"
                            element={<DashboardPage />}
                        />

                        <Route
                            path="/media"
                            element={<MediaPage />}
                        />

                        <Route
                            path="/media/:id"
                            element={<MediaDetailsPage />}
                        />

                        <Route
                            path="/collections"
                            element={<CollectionsPage />}
                        />

                        <Route
                            path="/collections/:id"
                            element={<CollectionDetailsPage />}
                        />

                        {/* Protected pages */}
                        <Route element={<ProtectedRoute />}>
                            <Route
                                path="/profile"
                                element={<ProfilePage />}
                            />
                        </Route>
                    </Route>

                    {/* Unknown routes */}
                    <Route
                        path="*"
                        element={<Navigate to="/dashboard" replace />}
                    />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;