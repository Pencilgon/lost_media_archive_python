import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { Pencil, Trash2 } from "lucide-react";

import {
    deleteCollection,
    getCollection,
    getCollectionMedia,
    updateCollection,
} from "../api/collections";

import type { Collection } from "../types/collections";
import type { Media } from "../types/media";

import { useAuth } from "../context/AuthContext";

export default function CollectionDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const collectionId = Number(id);
    const validId = Number.isInteger(collectionId) && collectionId > 0;

    const [collection, setCollection] = useState<Collection | null>(null);
    const [media, setMedia] = useState<Media[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [editing, setEditing] = useState(false);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!validId) {
            setError("Invalid collection ID.");
            setLoading(false);
            return;
        }

        async function loadCollection() {
            try {
                const [collectionData, mediaData] = await Promise.all([
                    getCollection(collectionId),
                    getCollectionMedia(collectionId),
                ]);

                setCollection(collectionData);
                setMedia(mediaData);

                setName(collectionData.name);
                setDescription(collectionData.description ?? "");
            } catch {
                setError("Failed to load collection.");
            } finally {
                setLoading(false);
            }
        }

        loadCollection();
    }, [collectionId, validId]);

    async function handleUpdate(event: FormEvent) {
        event.preventDefault();

        if (!collection || !name.trim()) {
            return;
        }

        try {
            setSubmitting(true);
            setError("");

            const updated = await updateCollection(collectionId, {
                name: name.trim(),
                description: description.trim() || null,
            });

            setCollection(updated);
            setEditing(false);
        } catch {
            setError("Failed to update collection.");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDelete() {
        const confirmed = window.confirm(
            "Are you sure you want to delete this collection?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");
            await deleteCollection(collectionId);
            navigate("/collections");
        } catch {
            setError("Failed to delete collection.");
        }
    }

    if (loading) {
        return <p className="text-gray-400">Loading collection...</p>;
    }

    if (error && !collection) {
        return <p className="text-red-400">{error}</p>;
    }

    if (!collection) {
        return <p className="text-gray-400">Collection not found.</p>;
    }

    return (
        <div className="space-y-8">
            <Link
                to="/collections"
                className="text-sm text-[#6FC3CE] hover:underline"
            >
                ← Back to Collections
            </Link>

            {error && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400">
                    {error}
                </div>
            )}

            <section className="rounded-xl border border-[#26383C] bg-[#131D20] p-8">
                {editing ? (
                    <form onSubmit={handleUpdate} className="space-y-4">
                        <h1 className="text-2xl font-bold">
                            Edit Collection
                        </h1>

                        <div>
                            <label className="mb-2 block text-sm text-gray-300">
                                Name
                            </label>

                            <input
                                value={name}
                                onChange={(event) =>
                                    setName(event.target.value)
                                }
                                required
                                maxLength={100}
                                className="w-full rounded-lg border border-[#304448] bg-[#101719] px-4 py-3 outline-none focus:border-[#2B6771]"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm text-gray-300">
                                Description
                            </label>

                            <textarea
                                value={description}
                                onChange={(event) =>
                                    setDescription(event.target.value)
                                }
                                rows={4}
                                className="w-full resize-none rounded-lg border border-[#304448] bg-[#101719] px-4 py-3 outline-none focus:border-[#2B6771]"
                            />
                        </div>

                        <div className="flex gap-3">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="rounded-lg bg-[#2B6771] px-5 py-3 font-medium hover:bg-[#367F8A] disabled:opacity-50"
                            >
                                {submitting ? "Saving..." : "Save Changes"}
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setName(collection.name);
                                    setDescription(
                                        collection.description ?? ""
                                    );
                                    setEditing(false);
                                }}
                                className="rounded-lg border border-[#304448] px-5 py-3 hover:bg-[#1B292D]"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                ) : (
                    <>
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <h1 className="text-3xl font-bold">
                                {collection.name}
                            </h1>

                            {user && (
                                <div className="flex shrink-0 gap-2">
                                    <button
                                        onClick={() => setEditing(true)}
                                        className="inline-flex items-center gap-2 rounded-lg bg-[#2B6771] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#347C87]"
                                    >
                                        <Pencil size={15} />
                                        Edit
                                    </button>

                                    <button
                                        onClick={handleDelete}
                                        className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
                                    >
                                        <Trash2 size={15} />
                                        Delete
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="my-5 border-t border-white/10" />

                        <p className="text-gray-400">
                            {collection.description ||
                                "No description provided."}
                        </p>

                        <p className="mt-4 text-xs text-gray-500">
                            Created{" "}
                            {new Date(
                                collection.created_at
                            ).toLocaleDateString()}
                        </p>
                    </>
                )}
            </section>

            <section className="space-y-5">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold">Collection Media</h2>

                    <span className="text-sm text-gray-400">
                        {media.length} {media.length === 1 ? "item" : "items"}
                    </span>
                </div>

                {media.length === 0 ? (
                    <div className="rounded-xl border border-[#26383C] bg-[#131D20] p-8 text-center">
                        <p className="text-gray-400">
                            This collection doesn't contain any media yet.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {media.map((item) => (
                            <Link
                                key={item.id}
                                to={`/media/${item.id}`}
                                className="rounded-xl border border-[#26383C] bg-[#131D20] p-6 transition hover:border-[#2B6771] hover:bg-[#172428]"
                            >
                                <h3 className="text-lg font-semibold">
                                    {item.title}
                                </h3>

                                <p className="mt-2 text-sm capitalize text-gray-400">
                                    {item.media_type.replace("_", " ")}
                                </p>

                                <p className="mt-4 text-sm text-gray-400">
                                    Status:{" "}
                                    <span className="capitalize text-[#6FC3CE]">
                                        {item.recovery_status.replace(
                                            "_",
                                            " "
                                        )}
                                    </span>
                                </p>

                                {item.release_year && (
                                    <p className="mt-2 text-sm text-gray-500">
                                        Release year: {item.release_year}
                                    </p>
                                )}

                                <p className="mt-4 text-sm font-medium text-[#6FC3CE]">
                                    View media →
                                </p>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}