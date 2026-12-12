import { useEffect, useCallback, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
    Search,
    Plus,
    Archive,
    X,
    ExternalLink,
} from "lucide-react";

import { getMedia, createMedia } from "../api/media";
import { useAuth } from "../context/AuthContext";
import { getCollections } from "../api/collections";
import type { Collection } from "../types/collections";

import type {
    Media,
    MediaCreate,
    MediaType,
    RecoveryStatus,
} from "../types/media";

const mediaTypes: MediaType[] = [
    "movie",
    "game",
    "music",
    "book",
    "video",
    "other",
];

const recoveryStatuses: RecoveryStatus[] = [
    "lost",
    "partially_recovered",
    "found",
];

const PAGE_SIZE = 12;

function formatLabel(value: string) {
    return value
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

function getStatusColor(status: RecoveryStatus) {
    switch (status) {
        case "found":
            return "bg-green-400/10 text-green-400";

        case "partially_recovered":
            return "bg-yellow-400/10 text-yellow-400";

        default:
            return "bg-red-400/10 text-red-400";
    }
}

export default function MediaPage() {
    const { user } = useAuth();

    // Read filters and pagination from URL
    const [searchParams, setSearchParams] = useSearchParams();

    const search = searchParams.get("search") ?? "";

    const selectedType = searchParams.get("media_type") ?? "all";

    const selectedStatus = searchParams.get("recovery_status") ?? "all";

    const page = Math.max(
        1,
        Number(searchParams.get("page")) || 1
    );

    const [media, setMedia] = useState<Media[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [total, setTotal] = useState(0);

    const totalPages = Math.ceil(total / PAGE_SIZE);

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [creating, setCreating] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    const [collections, setCollections] = useState<Collection[]>([]);

    const [formData, setFormData] = useState<MediaCreate>({
        title: "",
        media_type: "movie",
        release_year: null,
        recovery_status: "lost",
        description: "",
        source_url: "",
        collection_id: null,
    });

    // Update URL parameters without reloading the page
    function updateFilters(updates: Record<string, string>) {
        const params = new URLSearchParams(searchParams);

        Object.entries(updates).forEach(([key, value]) => {
            if (!value || value === "all") {
                params.delete(key);
            } else {
                params.set(key, value);
            }
        });

        setSearchParams(params, { replace: true });
    }

    // Load collections
    useEffect(() => {
        async function loadCollections() {
            try {
                const data = await getCollections();
                setCollections(data);
            } catch {
                setFormError("Failed to load collections.");
            }
        }

        loadCollections();
    }, []);

    // Load media from API
    const loadMedia = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const data = await getMedia({
                search: search.trim() || undefined,

                media_type:
                    selectedType === "all"
                        ? undefined
                        : selectedType as MediaType,

                recovery_status:
                    selectedStatus === "all"
                        ? undefined
                        : selectedStatus as RecoveryStatus,

                page,
                page_size: PAGE_SIZE,
            });

            setMedia(data.items);
            setTotal(data.total);
        } catch {
            setError("Failed to load media archive. Please try again.");
        } finally {
            setLoading(false);
        }
    }, [search, selectedType, selectedStatus, page]);

    // Debounce API requests when filters change
    useEffect(() => {
        const timeout = setTimeout(() => {
            loadMedia();
        }, 500);

        return () => clearTimeout(timeout);
    }, [loadMedia]);

    // Update form fields
    function updateField<K extends keyof MediaCreate>(
        field: K,
        value: MediaCreate[K]
    ) {
        setFormData((previous) => ({
            ...previous,
            [field]: value,
        }));
    }

    // Close and reset create modal
    function closeModal() {
        setShowCreateModal(false);
        setFormError(null);

        setFormData({
            title: "",
            media_type: "movie",
            release_year: null,
            recovery_status: "lost",
            description: "",
            source_url: "",
            collection_id: null,
        });
    }

    // Create media entry
    async function handleCreateMedia(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        try {
            setCreating(true);
            setFormError(null);

            const payload: MediaCreate = {
                ...formData,
                title: formData.title.trim(),
                description: formData.description?.trim() || null,
                source_url: formData.source_url?.trim() || null,
            };

            await createMedia(payload);

            closeModal();

            if (page === 1) {
                await loadMedia();
            } else {
                updateFilters({ page: "" });
            }
        } catch {
            setFormError(
                "Failed to create media entry. Please check your information."
            );
        } finally {
            setCreating(false);
        }
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold">
                        Media Archive
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Discover and explore lost media entries.
                    </p>
                </div>

                {user ? (
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="flex items-center justify-center gap-2 rounded-lg bg-[#2B6771] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#347C87]"
                    >
                        <Plus size={18} />
                        Add Media
                    </button>
                ) : (
                    <Link
                        to="/login"
                        className="rounded-lg border border-white/10 px-5 py-3 text-center text-sm text-gray-300 transition hover:bg-white/5"
                    >
                        Sign in to contribute
                    </Link>
                )}
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-xl border border-white/5 bg-[#131D20] p-5">
                    <p className="text-sm text-gray-400">Total Entries</p>
                    <p className="mt-2 text-2xl font-bold">{total}</p>
                </div>

                <div className="rounded-xl border border-white/5 bg-[#131D20] p-5">
                    <p className="text-sm text-gray-400">Lost</p>
                    <p className="mt-2 text-2xl font-bold">
                        {media.filter(
                            (item) => item.recovery_status === "lost"
                        ).length}
                    </p>
                </div>

                <div className="rounded-xl border border-white/5 bg-[#131D20] p-5">
                    <p className="text-sm text-gray-400">
                        Partially Recovered
                    </p>
                    <p className="mt-2 text-2xl font-bold">
                        {media.filter(
                            (item) =>
                                item.recovery_status === "partially_recovered"
                        ).length}
                    </p>
                </div>

                <div className="rounded-xl border border-white/5 bg-[#131D20] p-5">
                    <p className="text-sm text-gray-400">Found</p>
                    <p className="mt-2 text-2xl font-bold">
                        {media.filter(
                            (item) => item.recovery_status === "found"
                        ).length}
                    </p>
                </div>
            </section>

            {/* Filters */}
            <section className="flex flex-col gap-4 rounded-xl border border-white/5 bg-[#131D20] p-5 lg:flex-row">
                <div className="relative flex-1">
                    <Search
                        size={19}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <input
                        type="text"
                        value={search}
                        onChange={(event) => {
                            updateFilters({
                                search: event.target.value,
                                page: "",
                            });
                        }}
                        placeholder="Search media by title..."
                        className="w-full rounded-lg border border-white/10 bg-[#101719] py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-600 focus:border-[#2B6771]"
                    />
                </div>

                <select
                    value={selectedType}
                    onChange={(event) => {
                        updateFilters({
                            media_type: event.target.value,
                            page: "",
                        });
                    }}
                    className="rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm text-gray-300 outline-none focus:border-[#2B6771]"
                >
                    <option value="all">All Types</option>

                    {mediaTypes.map((type) => (
                        <option key={type} value={type}>
                            {formatLabel(type)}
                        </option>
                    ))}
                </select>

                <select
                    value={selectedStatus}
                    onChange={(event) => {
                        updateFilters({
                            recovery_status: event.target.value,
                            page: "",
                        });
                    }}
                    className="rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm text-gray-300 outline-none focus:border-[#2B6771]"
                >
                    <option value="all">All Statuses</option>

                    {recoveryStatuses.map((status) => (
                        <option key={status} value={status}>
                            {formatLabel(status)}
                        </option>
                    ))}
                </select>
            </section>

            {/* Archive Entries */}
            <section>
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-lg font-semibold">
                        Archive Entries
                    </h2>

                    <div className="flex items-center gap-3">
                        {loading && (
                            <span className="text-xs text-[#6FC3CE]">
                                Searching...
                            </span>
                        )}

                        <p className="text-sm text-gray-500">
                            {total} results
                        </p>
                    </div>
                </div>

                {error ? (
                    <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
                        <p className="text-red-400">{error}</p>

                        <button
                            onClick={loadMedia}
                            className="mt-4 rounded-lg bg-[#2B6771] px-4 py-2 text-sm hover:bg-[#347C87]"
                        >
                            Try again
                        </button>
                    </div>
                ) : media.length === 0 && !loading ? (
                    <div className="rounded-xl border border-white/5 bg-[#131D20] py-16 text-center">
                        <Archive
                            size={36}
                            className="mx-auto text-gray-600"
                        />

                        <h3 className="mt-4 font-semibold">
                            No media found
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Try changing your search or filters.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {media.map((item) => (
                            <Link
                                key={item.id}
                                to={`/media/${item.id}`}
                                className="flex flex-col rounded-xl border border-white/5 bg-[#131D20] p-5 transition hover:border-[#2B6771]/50"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#2B6771]/20">
                                        <Archive
                                            size={21}
                                            className="text-[#6FC3CE]"
                                        />
                                    </div>

                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(item.recovery_status)}`}
                                    >
                                        {formatLabel(item.recovery_status)}
                                    </span>
                                </div>

                                <h3 className="mt-5 text-lg font-semibold">
                                    {item.title}
                                </h3>

                                <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                                    <span>
                                        {formatLabel(item.media_type)}
                                    </span>

                                    <span>•</span>

                                    <span>
                                        {item.release_year ?? "Unknown year"}
                                    </span>
                                </div>

                                <p className="mt-4 line-clamp-3 flex-1 text-sm leading-relaxed text-gray-400">
                                    {item.description ||
                                        "No description available."}
                                </p>

                                <div className="mt-5 flex items-center justify-between border-t border-white/5 pt-4">
                                    <span className="text-xs text-gray-500">
                                        {collections.find(
                                            (collection) =>
                                                collection.id === item.collection_id
                                        )?.name ?? "No Collection"}
                                    </span>

                                    {item.source_url && (
                                        <a
                                            href={item.source_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={(event) =>
                                                event.stopPropagation()
                                            }
                                            className="flex items-center gap-1 text-xs text-[#6FC3CE] hover:text-white"
                                        >
                                            Source
                                            <ExternalLink size={13} />
                                        </a>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="mt-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
                        <p className="text-sm text-gray-500">
                            Showing {(page - 1) * PAGE_SIZE + 1}-
                            {Math.min(page * PAGE_SIZE, total)} of {total} entries
                        </p>

                        <div className="flex flex-wrap items-center justify-center gap-2">
                            <button
                                onClick={() =>
                                    updateFilters({
                                        page: String(page - 1),
                                    })
                                }
                                disabled={page === 1 || loading}
                                className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                            >
                                Previous
                            </button>

                            {Array.from(
                                { length: totalPages },
                                (_, index) => index + 1
                            ).map((pageNumber) => (
                                <button
                                    key={pageNumber}
                                    onClick={() =>
                                        updateFilters({
                                            page: String(pageNumber),
                                        })
                                    }
                                    disabled={loading}
                                    className={`h-9 min-w-9 rounded-lg px-3 text-sm transition ${
                                        page === pageNumber
                                            ? "bg-[#2B6771] text-white"
                                            : "border border-white/10 text-gray-400 hover:bg-white/5"
                                    }`}
                                >
                                    {pageNumber}
                                </button>
                            ))}

                            <button
                                onClick={() =>
                                    updateFilters({
                                        page: String(page + 1),
                                    })
                                }
                                disabled={page === totalPages || loading}
                                className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </section>

            {/* Create Media Modal */}
            {showCreateModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeModal();
                        }
                    }}
                >
                    <div className="my-auto w-full max-w-xl rounded-2xl border border-white/10 bg-[#131D20] p-6 shadow-2xl">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold">
                                    Add Media
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Add a new entry to the archive.
                                </p>
                            </div>

                            <button
                                onClick={closeModal}
                                disabled={creating}
                                className="rounded-lg p-2 text-gray-400 hover:bg-white/5 hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleCreateMedia}
                            className="space-y-5"
                        >
                            <div>
                                <label className="mb-2 block text-sm text-gray-300">
                                    Title *
                                </label>

                                <input
                                    required
                                    minLength={1}
                                    maxLength={200}
                                    value={formData.title}
                                    onChange={(event) =>
                                        updateField(
                                            "title",
                                            event.target.value
                                        )
                                    }
                                    placeholder="Enter media title"
                                    className="w-full rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm outline-none focus:border-[#2B6771]"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm text-gray-300">
                                        Media Type *
                                    </label>

                                    <select
                                        value={formData.media_type}
                                        onChange={(event) =>
                                            updateField(
                                                "media_type",
                                                event.target.value as MediaType
                                            )
                                        }
                                        className="w-full rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm outline-none focus:border-[#2B6771]"
                                    >
                                        {mediaTypes.map((type) => (
                                            <option key={type} value={type}>
                                                {formatLabel(type)}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm text-gray-300">
                                        Release Year
                                    </label>

                                    <input
                                        type="number"
                                        min="1800"
                                        max="2100"
                                        value={formData.release_year ?? ""}
                                        onChange={(event) =>
                                            updateField(
                                                "release_year",
                                                event.target.value
                                                    ? Number(event.target.value)
                                                    : null
                                            )
                                        }
                                        placeholder="e.g. 1998"
                                        className="w-full rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm outline-none focus:border-[#2B6771]"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm text-gray-300">
                                    Collection
                                </label>

                                <select
                                    value={formData.collection_id ?? ""}
                                    onChange={(event) =>
                                        updateField(
                                            "collection_id",
                                            event.target.value
                                                ? Number(event.target.value)
                                                : null
                                        )
                                    }
                                    className="w-full rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm outline-none focus:border-[#2B6771]"
                                >
                                    <option value="">No Collection</option>

                                    {collections.map((collection) => (
                                        <option
                                            key={collection.id}
                                            value={collection.id}
                                        >
                                            {collection.name}
                                        </option>
                                    ))}
                                </select>

                                <p className="mt-2 text-xs text-gray-500">
                                    Optionally organize this media entry into a collection.
                                </p>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm text-gray-300">
                                    Recovery Status
                                </label>

                                <select
                                    value={formData.recovery_status}
                                    onChange={(event) =>
                                        updateField(
                                            "recovery_status",
                                            event.target.value as RecoveryStatus
                                        )
                                    }
                                    className="w-full rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm outline-none focus:border-[#2B6771]"
                                >
                                    {recoveryStatuses.map((status) => (
                                        <option key={status} value={status}>
                                            {formatLabel(status)}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm text-gray-300">
                                    Description
                                </label>

                                <textarea
                                    rows={4}
                                    maxLength={5000}
                                    value={formData.description ?? ""}
                                    onChange={(event) =>
                                        updateField(
                                            "description",
                                            event.target.value
                                        )
                                    }
                                    placeholder="Describe the media..."
                                    className="w-full resize-none rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm outline-none focus:border-[#2B6771]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm text-gray-300">
                                    Source URL
                                </label>

                                <input
                                    type="url"
                                    value={formData.source_url ?? ""}
                                    onChange={(event) =>
                                        updateField(
                                            "source_url",
                                            event.target.value
                                        )
                                    }
                                    placeholder="https://example.com"
                                    className="w-full rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm outline-none focus:border-[#2B6771]"
                                />
                            </div>

                            {formError && (
                                <p className="text-sm text-red-400">
                                    {formError}
                                </p>
                            )}

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={creating}
                                    className="rounded-lg border border-white/10 px-5 py-3 text-sm text-gray-300 hover:bg-white/5 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={creating}
                                    className="rounded-lg bg-[#2B6771] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#347C87] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {creating ? "Creating..." : "Create Entry"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}