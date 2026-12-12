import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Archive,
    CheckCircle2,
    Clock,
    FolderOpen,
    Search,
    AlertCircle,
    ArrowRight,
    Film,
} from "lucide-react";

import { getMedia } from "../api/media";
import { getCollections } from "../api/collections";

import type { Media, MediaPage } from "../types/media";
import type { Collection } from "../types/collections";

function formatLabel(value: string) {
    return value
        .split("_")
        .map((word) =>
            word.charAt(0).toUpperCase() + word.slice(1)
        )
        .join(" ");
}

function getStatusColor(status: string) {
    switch (status) {
        case "found":
            return "bg-green-400/10 text-green-400";

        case "partially_recovered":
            return "bg-yellow-400/10 text-yellow-400";

        default:
            return "bg-red-400/10 text-red-400";
    }
}

export default function DashboardPage() {
    const [media, setMedia] = useState<Media[]>([]);
    const [collections, setCollections] = useState<Collection[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadDashboard() {
            try {
                setLoading(true);
                setError(null);

                const [mediaData, collectionData] = await Promise.all([
                    getMedia({ page: 1, page_size: 100 }),
                    getCollections(),
                ]);

                setMedia(mediaData.items);
                setCollections(collectionData);
            } catch {
                setError("Failed to load dashboard data.");
            } finally {
                setLoading(false);
            }
        }

        loadDashboard();
    }, []);

    const lostCount = media.filter(
        (item) => item.recovery_status === "lost"
    ).length;

    const partialCount = media.filter(
        (item) => item.recovery_status === "partially_recovered"
    ).length;

    const foundCount = media.filter(
        (item) => item.recovery_status === "found"
    ).length;

    const statistics = [
        {
            label: "Collections",
            value: collections.length,
            icon: FolderOpen,
            color: "text-[#6FC3CE]",
            background: "bg-[#2B6771]/20",
        },
        {
            label: "Total Media",
            value: media.length,
            icon: Archive,
            color: "text-blue-400",
            background: "bg-blue-400/10",
        },
        {
            label: "Lost",
            value: lostCount,
            icon: AlertCircle,
            color: "text-red-400",
            background: "bg-red-400/10",
        },
        {
            label: "Partially Recovered",
            value: partialCount,
            icon: Clock,
            color: "text-yellow-400",
            background: "bg-yellow-400/10",
        },
        {
            label: "Found",
            value: foundCount,
            icon: CheckCircle2,
            color: "text-green-400",
            background: "bg-green-400/10",
        },
    ];

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <p className="text-[#6FC3CE]">
                    Loading dashboard...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6 text-red-400">
                {error}
            </div>
        );
    }

    return (
        <div className="space-y-8">

            {/* Welcome section */}
            <section>
                <h1 className="text-2xl font-bold text-[#E5EEEE]">
                    Welcome to Lost Media Archive
                </h1>

                <p className="mt-2 text-sm text-gray-400">
                    Explore forgotten media and track ongoing recovery efforts.
                </p>
            </section>

            {/* Statistics */}
            <section>
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold">
                        Archive Overview
                    </h2>

                    <span className="text-xs text-gray-500">
                        All archive data
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    {statistics.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.label}
                                className="rounded-xl border border-white/5 bg-[#131D20] p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm text-gray-400">
                                        {stat.label}
                                    </p>

                                    <div className={`rounded-lg p-2 ${stat.background}`}>
                                        <Icon
                                            size={19}
                                            className={stat.color}
                                        />
                                    </div>
                                </div>

                                <p className="mt-4 text-3xl font-bold">
                                    {stat.value}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Collections */}
            <section className="rounded-xl border border-white/5 bg-[#131D20] p-6">

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-[#2B6771]/20 p-2">
                            <FolderOpen
                                size={20}
                                className="text-[#6FC3CE]"
                            />
                        </div>

                        <div>
                            <h2 className="font-semibold">
                                Collections
                            </h2>

                            <p className="text-xs text-gray-500">
                                Organize your archive into groups
                            </p>
                        </div>
                    </div>

                    <Link
                        to="/collections"
                        className="inline-flex items-center gap-2 text-sm text-[#6FC3CE] transition hover:text-white"
                    >
                        View all collections
                        <ArrowRight size={16} />
                    </Link>
                </div>

                <div className="mt-5">
                    {collections.length > 0 ? (
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {collections.slice(0, 6).map((collection) => {
                                const collectionMediaCount = media.filter(
                                    (item) => item.collection_id === collection.id
                                ).length;

                                return (
                                    <Link
                                        key={collection.id}
                                        to={`/collections/${collection.id}`}
                                        className="flex h-full min-h-[170px] flex-col rounded-lg border border-white/5 bg-[#101719] p-4 transition hover:border-[#2B6771]/50 hover:bg-[#152124]"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <h3 className="font-medium text-[#E5EEEE]">
                                                {collection.name}
                                            </h3>

                                            <FolderOpen
                                                size={18}
                                                className="shrink-0 text-[#6FC3CE]"
                                            />
                                        </div>

                                        <p className="mt-2 min-h-[2.5rem] line-clamp-2 text-sm text-gray-500">
                                            {collection.description ||
                                                "No description provided."}
                                        </p>

                                        <div className="mt-auto border-t border-white/5 pt-3">
                                            <p className="text-xs text-gray-500">
                                                {collectionMediaCount}{" "}
                                                {collectionMediaCount === 1
                                                    ? "media entry"
                                                    : "media entries"}
                                            </p>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="py-10 text-center">
                            <FolderOpen
                                size={30}
                                className="mx-auto text-gray-600"
                            />

                            <p className="mt-3 text-sm text-gray-500">
                                No collections available yet.
                            </p>

                            <Link
                                to="/collections"
                                className="mt-3 inline-block text-sm text-[#6FC3CE] hover:text-white"
                            >
                                Create your first collection
                            </Link>
                        </div>
                    )}
                </div>

                <div className="mt-4 border-t border-white/5 pt-4">
                    <p className="text-xs text-gray-500">
                        Showing {Math.min(collections.length, 6)} of {collections.length} collections
                    </p>
                </div>
            </section>

            {/* Media preview */}
            <section className="rounded-xl border border-white/5 bg-[#131D20]">

                <div className="flex flex-col justify-between gap-4 border-b border-white/5 p-6 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="font-semibold">
                            Archive Entries
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                            A preview of media currently tracked in the archive
                        </p>
                    </div>

                    <Link
                        to="/media"
                        className="inline-flex items-center gap-2 text-sm text-[#6FC3CE] transition hover:text-white"
                    >
                        View all media
                        <ArrowRight size={16} />
                    </Link>
                </div>

                {media.length > 0 ? (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="text-xs uppercase text-gray-500">
                                    <tr>
                                        <th className="px-6 py-4">Title</th>
                                        <th className="px-6 py-4">Type</th>
                                        <th className="px-6 py-4">Release Year</th>
                                        <th className="px-6 py-4">Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {media.slice(0, 5).map((item) => (
                                        <tr
                                            key={item.id}
                                            className="border-t border-white/5 transition hover:bg-white/[0.02]"
                                        >
                                            <td className="px-6 py-4 font-medium">
                                                <Link
                                                    to={`/media/${item.id}`}
                                                    className="transition hover:text-[#6FC3CE]"
                                                >
                                                    {item.title}
                                                </Link>
                                            </td>

                                            <td className="px-6 py-4 text-gray-400">
                                                {formatLabel(item.media_type)}
                                            </td>

                                            <td className="px-6 py-4 text-gray-400">
                                                {item.release_year ?? "Unknown"}
                                            </td>

                                            <td className="px-6 py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(item.recovery_status)}`}
                                                >
                                                    {formatLabel(item.recovery_status)}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-col gap-2 border-t border-white/5 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-gray-500">
                                Showing {Math.min(media.length, 5)} of{" "}
                                {media.length} media entries
                            </p>
                        </div>
                    </>
                ) : (
                    <div className="py-14 text-center">
                        <Film
                            size={32}
                            className="mx-auto text-gray-600"
                        />

                        <h3 className="mt-4 font-semibold">
                            No media entries yet
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Start building your archive by adding media.
                        </p>

                        <Link
                            to="/media"
                            className="mt-4 inline-flex items-center gap-2 text-sm text-[#6FC3CE] hover:text-white"
                        >
                            Browse media archive
                            <ArrowRight size={16} />
                        </Link>
                    </div>
                )}
            </section>
        </div>
    );
}