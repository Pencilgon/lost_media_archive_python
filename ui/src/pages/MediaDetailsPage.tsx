
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
    ArrowLeft,
    ExternalLink,
    Calendar,
    Film,
    Gamepad2,
    Music,
    BookOpen,
    Video,
    Archive,
    Clock,
    CheckCircle2,
    AlertCircle,
    Plus,
    Pencil,
    Trash2,
    X,
} from "lucide-react";

import {
    getMediaById,
    updateMedia,
    deleteMedia,
} from "../api/media";

import { getCollections } from "../api/collections";

import {
    getMediaAttempts,
    createRecoveryAttempt,
} from "../api/attempts";

import { useAuth } from "../context/AuthContext";

import type {
    Media,
    MediaUpdate,
    RecoveryStatus,
    MediaType,
} from "../types/media";

import type { Collection } from "../types/collections";

import type {
    RecoveryAttempt,
    RecoveryAttemptCreate,
    RecoveryOutcome,
} from "../types/attempts";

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

function getOutcomeColor(outcome: RecoveryOutcome) {
    switch (outcome) {
        case "success":
            return "bg-green-400/10 text-green-400";

        case "partial":
            return "bg-yellow-400/10 text-yellow-400";

        default:
            return "bg-red-400/10 text-red-400";
    }
}

function getMediaIcon(type: MediaType) {
    switch (type) {
        case "movie":
            return Film;
        case "game":
            return Gamepad2;
        case "music":
            return Music;
        case "book":
            return BookOpen;
        case "video":
            return Video;
        default:
            return Archive;
    }
}

export default function MediaDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const navigate = useNavigate();

    const mediaId = Number(id);
    const validId = Number.isInteger(mediaId) && mediaId > 0;

    const [media, setMedia] = useState<Media | null>(null);
    const [attempts, setAttempts] = useState<RecoveryAttempt[]>([]);
    const [collections, setCollections] = useState<Collection[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Recovery attempt form
    const [showAttemptForm, setShowAttemptForm] = useState(false);
    const [creating, setCreating] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    const [formData, setFormData] = useState<RecoveryAttemptCreate>({
        outcome: "failed",
        notes: "",
    });

    // Edit media modal
    const [showEditModal, setShowEditModal] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [editError, setEditError] = useState<string | null>(null);

    const [editData, setEditData] = useState<MediaUpdate>({
        title: "",
        media_type: "other",
        release_year: null,
        recovery_status: "lost",
        description: "",
        source_url: "",
        collection_id: null,
    });

    useEffect(() => {
        if (!validId) {
            setError("Invalid media ID.");
            setLoading(false);
            return;
        }

        async function loadDetails() {
            try {
                setLoading(true);
                setError(null);

                const [mediaData, attemptsData] = await Promise.all([
                    getMediaById(mediaId),
                    getMediaAttempts(mediaId),
                ]);

                setMedia(mediaData);
                setAttempts(attemptsData);

                // Collections are loaded separately so a collection
                // loading error does not prevent the media page opening.
                try {
                    const collectionsData = await getCollections();
                    setCollections(collectionsData);
                } catch {
                    console.error("Failed to load collections.");
                }
            } catch {
                setError(
                    "Failed to load media details. The entry may not exist."
                );
            } finally {
                setLoading(false);
            }
        }

        loadDetails();
    }, [mediaId, validId]);

    // Open edit modal and populate it with current media data.
    function handleOpenEdit() {
        if (!media) return;

        setEditData({
            title: media.title,
            media_type: media.media_type,
            release_year: media.release_year,
            recovery_status: media.recovery_status,
            description: media.description ?? "",
            source_url: media.source_url ?? "",
            collection_id: media.collection_id,
        });

        setEditError(null);
        setShowEditModal(true);
    }

    // Update media.
    async function handleUpdateMedia(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!media) return;

        try {
            setUpdating(true);
            setEditError(null);

            const updatedMedia = await updateMedia(mediaId, {
                title: editData.title?.trim(),
                media_type: editData.media_type,
                release_year: editData.release_year,
                recovery_status: editData.recovery_status,
                description: editData.description?.trim() || null,
                source_url: editData.source_url?.trim() || null,
                collection_id: editData.collection_id,
            });

            setMedia(updatedMedia);
            setShowEditModal(false);
        } catch {
            setEditError("Failed to update media. Please try again.");
        } finally {
            setUpdating(false);
        }
    }

    // Delete media.
    async function handleDeleteMedia() {
        if (!media) return;

        const confirmed = window.confirm(
            `Are you sure you want to delete "${media.title}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            await deleteMedia(mediaId);
            navigate("/media");
        } catch {
            setError("Failed to delete media. Please try again.");
        }
    }

    // Create recovery attempt.
    async function handleCreateAttempt(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        try {
            setCreating(true);
            setFormError(null);

            const newAttempt = await createRecoveryAttempt(mediaId, {
                outcome: formData.outcome,
                notes: formData.notes?.trim() || null,
            });

            setAttempts((previous) => [
                newAttempt,
                ...previous,
            ]);

            setFormData({
                outcome: "failed",
                notes: "",
            });

            setShowAttemptForm(false);
        } catch {
            setFormError(
                "Failed to submit recovery attempt. Please try again."
            );
        } finally {
            setCreating(false);
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <p className="text-[#6FC3CE]">
                    Loading media details...
                </p>
            </div>
        );
    }

    if (error || !media) {
        return (
            <div className="space-y-5">
                <Link
                    to="/media"
                    className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white"
                >
                    <ArrowLeft size={17} />
                    Back to archive
                </Link>

                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
                    <p className="text-red-400">
                        {error || "Media entry not found."}
                    </p>
                </div>
            </div>
        );
    }

    const Icon = getMediaIcon(media.media_type);

    const collectionName = media.collection_id
        ? collections.find(
              (collection) => collection.id === media.collection_id
          )?.name ?? "Unknown collection"
        : "Not assigned";

    return (
        <div className="space-y-8">
            {/* Back navigation */}
            <Link
                to="/media"
                className="inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-[#6FC3CE]"
            >
                <ArrowLeft size={17} />
                Back to Media Archive
            </Link>

            {/* Media information */}
            <section className="rounded-xl border border-white/5 bg-[#131D20] p-6 sm:p-8">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#2B6771]/20">
                            <Icon
                                size={27}
                                className="text-[#6FC3CE]"
                            />
                        </div>

                        <div>
                            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                                {formatLabel(media.media_type)}
                            </p>

                            <h1 className="mt-2 text-2xl font-bold text-[#E5EEEE] sm:text-3xl">
                                {media.title}
                            </h1>

                            <p className="mt-2 text-sm text-gray-500">
                                Media ID: #{media.id}
                            </p>
                        </div>
                    </div>

                    {/* Status and action buttons */}
                    <div className="flex flex-col items-start gap-3 sm:items-end">
                        <span
                            className={`w-fit rounded-full px-4 py-2 text-sm font-medium ${getStatusColor(media.recovery_status)}`}
                        >
                            {formatLabel(media.recovery_status)}
                        </span>

                        {user && (
                            <div className="flex gap-2">
                                <button
                                    onClick={handleOpenEdit}
                                    className="inline-flex items-center gap-2 rounded-lg bg-[#2B6771] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#347C87]"
                                >
                                    <Pencil size={15} />
                                    Edit
                                </button>

                                <button
                                    onClick={handleDeleteMedia}
                                    className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
                                >
                                    <Trash2 size={15} />
                                    Delete
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="my-8 border-t border-white/5" />

                {/* Description */}
                <div>
                    <h2 className="text-lg font-semibold">
                        Description
                    </h2>

                    <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-400">
                        {media.description || "No description available."}
                    </p>
                </div>

                {/* Metadata */}
                <div className="mt-8 grid gap-5 border-t border-white/5 pt-6 sm:grid-cols-2">
                    <div className="flex items-center gap-3">
                        <Calendar
                            size={19}
                            className="text-gray-500"
                        />

                        <div>
                            <p className="text-xs text-gray-500">
                                Release Year
                            </p>

                            <p className="mt-1 text-sm font-medium">
                                {media.release_year ?? "Unknown"}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Archive
                            size={19}
                            className="text-gray-500"
                        />

                        <div>
                            <p className="text-xs text-gray-500">
                                Media Type
                            </p>

                            <p className="mt-1 text-sm font-medium">
                                {formatLabel(media.media_type)}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Clock
                            size={19}
                            className="text-gray-500"
                        />

                        <div>
                            <p className="text-xs text-gray-500">
                                Recovery Attempts
                            </p>

                            <p className="mt-1 text-sm font-medium">
                                {attempts.length}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <CheckCircle2
                            size={19}
                            className="text-gray-500"
                        />

                        <div>
                            <p className="text-xs text-gray-500">
                                Collection
                            </p>

                            <p className="mt-1 text-sm font-medium">
                                {collectionName}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Source */}
                {media.source_url && (
                    <div className="mt-8 border-t border-white/5 pt-6">
                        <a
                            href={media.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-sm font-medium text-[#6FC3CE] transition hover:text-white"
                        >
                            View Original Source
                            <ExternalLink size={16} />
                        </a>
                    </div>
                )}
            </section>

            {/* Edit media modal */}
            {showEditModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
                    <div className="my-auto w-full max-w-2xl rounded-xl border border-white/10 bg-[#131D20] p-6 shadow-2xl sm:p-8">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold">
                                    Edit Media
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Update this media entry.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowEditModal(false)}
                                disabled={updating}
                                className="rounded-lg p-2 text-gray-400 transition hover:bg-white/5 hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleUpdateMedia}
                            className="space-y-5"
                        >
                            {/* Title */}
                            <div>
                                <label className="mb-2 block text-sm text-gray-300">
                                    Title *
                                </label>

                                <input
                                    type="text"
                                    required
                                    minLength={1}
                                    maxLength={200}
                                    value={editData.title ?? ""}
                                    onChange={(event) =>
                                        setEditData((previous) => ({
                                            ...previous,
                                            title: event.target.value,
                                        }))
                                    }
                                    className="w-full rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm outline-none focus:border-[#2B6771]"
                                />
                            </div>

                            {/* Media type and release year */}
                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm text-gray-300">
                                        Media Type
                                    </label>

                                    <select
                                        value={editData.media_type ?? "other"}
                                        onChange={(event) =>
                                            setEditData((previous) => ({
                                                ...previous,
                                                media_type: event.target.value as MediaType,
                                            }))
                                        }
                                        className="w-full rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm outline-none focus:border-[#2B6771]"
                                    >
                                        <option value="movie">Movie</option>
                                        <option value="game">Game</option>
                                        <option value="music">Music</option>
                                        <option value="book">Book</option>
                                        <option value="video">Video</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm text-gray-300">
                                        Release Year
                                    </label>

                                    <input
                                        type="number"
                                        min="1"
                                        max="9999"
                                        value={editData.release_year ?? ""}
                                        onChange={(event) =>
                                            setEditData((previous) => ({
                                                ...previous,
                                                release_year: event.target.value
                                                    ? Number(event.target.value)
                                                    : null,
                                            }))
                                        }
                                        placeholder="e.g. 1998"
                                        className="w-full rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm outline-none focus:border-[#2B6771]"
                                    />
                                </div>
                            </div>

                            {/* Recovery status and collection */}
                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm text-gray-300">
                                        Recovery Status
                                    </label>

                                    <select
                                        value={editData.recovery_status ?? "lost"}
                                        onChange={(event) =>
                                            setEditData((previous) => ({
                                                ...previous,
                                                recovery_status: event.target.value as RecoveryStatus,
                                            }))
                                        }
                                        className="w-full rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm outline-none focus:border-[#2B6771]"
                                    >
                                        <option value="lost">Lost</option>
                                        <option value="partially_recovered">
                                            Partially Recovered
                                        </option>
                                        <option value="found">Found</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm text-gray-300">
                                        Collection
                                    </label>

                                    <select
                                        value={editData.collection_id ?? ""}
                                        onChange={(event) =>
                                            setEditData((previous) => ({
                                                ...previous,
                                                collection_id: event.target.value
                                                    ? Number(event.target.value)
                                                    : null,
                                            }))
                                        }
                                        className="w-full rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm outline-none focus:border-[#2B6771]"
                                    >
                                        <option value="">
                                            No Collection
                                        </option>

                                        {collections.map((collection) => (
                                            <option
                                                key={collection.id}
                                                value={collection.id}
                                            >
                                                {collection.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="mb-2 block text-sm text-gray-300">
                                    Description
                                </label>

                                <textarea
                                    rows={4}
                                    value={editData.description ?? ""}
                                    onChange={(event) =>
                                        setEditData((previous) => ({
                                            ...previous,
                                            description: event.target.value,
                                        }))
                                    }
                                    className="w-full resize-none rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm outline-none focus:border-[#2B6771]"
                                />
                            </div>

                            {/* Source URL */}
                            <div>
                                <label className="mb-2 block text-sm text-gray-300">
                                    Source URL
                                </label>

                                <input
                                    type="url"
                                    value={editData.source_url ?? ""}
                                    onChange={(event) =>
                                        setEditData((previous) => ({
                                            ...previous,
                                            source_url: event.target.value,
                                        }))
                                    }
                                    placeholder="https://example.com"
                                    className="w-full rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm outline-none focus:border-[#2B6771]"
                                />
                            </div>

                            {editError && (
                                <p className="text-sm text-red-400">
                                    {editError}
                                </p>
                            )}

                            {/* Actions */}
                            <div className="flex justify-end gap-3 border-t border-white/5 pt-5">
                                <button
                                    type="button"
                                    disabled={updating}
                                    onClick={() => setShowEditModal(false)}
                                    className="rounded-lg border border-white/10 px-5 py-3 text-sm text-gray-300 transition hover:bg-white/5 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={updating}
                                    className="rounded-lg bg-[#2B6771] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#347C87] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {updating ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Recovery attempts */}
            <section className="space-y-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-xl font-bold">
                            Recovery History
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Track attempts made to recover this media.
                        </p>
                    </div>

                    {user ? (
                        <button
                            onClick={() => {
                                setFormError(null);
                                setShowAttemptForm(!showAttemptForm);
                            }}
                            className="flex items-center justify-center gap-2 rounded-lg bg-[#2B6771] px-5 py-3 text-sm font-medium transition hover:bg-[#347C87]"
                        >
                            <Plus size={18} />
                            Submit Attempt
                        </button>
                    ) : (
                        <Link
                            to="/login"
                            className="rounded-lg border border-white/10 px-5 py-3 text-center text-sm text-gray-300 transition hover:bg-white/5"
                        >
                            Sign in to contribute
                        </Link>
                    )}
                </div>

                {/* Attempt form */}
                {showAttemptForm && user && (
                    <div className="rounded-xl border border-[#2B6771]/30 bg-[#131D20] p-6">
                        <h3 className="font-semibold">
                            Submit Recovery Attempt
                        </h3>

                        <form
                            onSubmit={handleCreateAttempt}
                            className="mt-5 space-y-5"
                        >
                            <div>
                                <label className="mb-2 block text-sm text-gray-300">
                                    Outcome *
                                </label>

                                <select
                                    required
                                    value={formData.outcome}
                                    onChange={(event) =>
                                        setFormData((previous) => ({
                                            ...previous,
                                            outcome: event.target.value as RecoveryOutcome,
                                        }))
                                    }
                                    className="w-full rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm outline-none focus:border-[#2B6771]"
                                >
                                    <option value="failed">
                                        Failed
                                    </option>

                                    <option value="partial">
                                        Partially Successful
                                    </option>

                                    <option value="success">
                                        Successful
                                    </option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm text-gray-300">
                                    Notes
                                </label>

                                <textarea
                                    rows={4}
                                    value={formData.notes ?? ""}
                                    onChange={(event) =>
                                        setFormData((previous) => ({
                                            ...previous,
                                            notes: event.target.value,
                                        }))
                                    }
                                    placeholder="Describe what you tried and what happened..."
                                    className="w-full resize-none rounded-lg border border-white/10 bg-[#101719] px-4 py-3 text-sm outline-none focus:border-[#2B6771]"
                                />
                            </div>

                            {formError && (
                                <p className="text-sm text-red-400">
                                    {formError}
                                </p>
                            )}

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    disabled={creating}
                                    onClick={() => setShowAttemptForm(false)}
                                    className="rounded-lg border border-white/10 px-5 py-3 text-sm text-gray-300 hover:bg-white/5 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={creating}
                                    className="rounded-lg bg-[#2B6771] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#347C87] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {creating ? "Submitting..." : "Submit Attempt"}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Attempts list */}
                {attempts.length === 0 ? (
                    <div className="rounded-xl border border-white/5 bg-[#131D20] py-14 text-center">
                        <AlertCircle
                            size={34}
                            className="mx-auto text-gray-600"
                        />

                        <h3 className="mt-4 font-semibold">
                            No recovery attempts yet
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Be the first to contribute to this recovery effort.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {attempts.map((attempt) => (
                            <article
                                key={attempt.id}
                                className="rounded-xl border border-white/5 bg-[#131D20] p-5"
                            >
                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                    <div>
                                        <p className="font-medium">
                                            Recovery Attempt #{attempt.id}
                                        </p>

                                        <p className="mt-1 text-xs text-gray-500">
                                            User #{attempt.user_id}
                                        </p>
                                    </div>

                                    <span
                                        className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${getOutcomeColor(attempt.outcome)}`}
                                    >
                                        {formatLabel(attempt.outcome)}
                                    </span>
                                </div>

                                <div className="mt-4 border-t border-white/5 pt-4">
                                    <p className="text-xs text-gray-500">
                                        Attempted at
                                    </p>

                                    <p className="mt-1 text-sm text-gray-300">
                                        {new Date(
                                            attempt.attempted_at
                                        ).toLocaleString()}
                                    </p>

                                    {attempt.notes && (
                                        <div className="mt-4">
                                            <p className="text-xs text-gray-500">
                                                Notes
                                            </p>

                                            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-400">
                                                {attempt.notes}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
