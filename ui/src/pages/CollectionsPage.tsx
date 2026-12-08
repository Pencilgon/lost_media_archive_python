import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import {
    createCollection,
    getCollections,
} from "../api/collections";

import type {
    Collection,
    CollectionCreate,
} from "../types/collections";

import { useAuth } from "../context/AuthContext";

export default function CollectionsPage() {
    const { user } = useAuth();

    const [collections, setCollections] = useState<Collection[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        async function loadCollections() {
            try {
                const data = await getCollections();
                setCollections(data);
            } catch {
                setError("Failed to load collections.");
            } finally {
                setLoading(false);
            }
        }

        loadCollections();
    }, []);

    async function handleCreateCollection(event: FormEvent) {
        event.preventDefault();

        if (!name.trim()) {
            return;
        }

        const data: CollectionCreate = {
            name: name.trim(),
            description: description.trim() || null,
        };

        try {
            setSubmitting(true);
            setError("");

            const newCollection = await createCollection(data);

            setCollections((previous) => [...previous, newCollection]);

            setName("");
            setDescription("");
            setShowForm(false);
        } catch {
            setError("Failed to create collection.");
        } finally {
            setSubmitting(false);
        }
    }

    if (loading) {
        return <p className="text-gray-400">Loading collections...</p>;
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Collections</h1>
                    <p className="mt-2 text-gray-400">
                        Browse and organize lost media collections.
                    </p>
                </div>

                {user && (
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="rounded-lg bg-[#2B6771] px-5 py-3 font-medium transition hover:bg-[#367F8A]"
                    >
                        {showForm ? "Cancel" : "+ Add Collection"}
                    </button>
                )}
            </div>

            {error && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400">
                    {error}
                </div>
            )}

            {showForm && (
                <form
                    onSubmit={handleCreateCollection}
                    className="space-y-4 rounded-xl border border-[#26383C] bg-[#131D20] p-6"
                >
                    <h2 className="text-xl font-semibold">
                        Create Collection
                    </h2>

                    <div>
                        <label className="mb-2 block text-sm text-gray-300">
                            Collection Name
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            required
                            maxLength={100}
                            placeholder="Enter collection name"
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
                            rows={3}
                            placeholder="Describe this collection..."
                            className="w-full resize-none rounded-lg border border-[#304448] bg-[#101719] px-4 py-3 outline-none focus:border-[#2B6771]"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="rounded-lg bg-[#2B6771] px-5 py-3 font-medium transition hover:bg-[#367F8A] disabled:opacity-50"
                    >
                        {submitting ? "Creating..." : "Create Collection"}
                    </button>
                </form>
            )}

            {collections.length === 0 ? (
                <div className="rounded-xl border border-[#26383C] bg-[#131D20] p-10 text-center">
                    <h2 className="text-xl font-semibold">
                        No collections yet
                    </h2>
                    <p className="mt-2 text-gray-400">
                        Collections will appear here once they are created.
                    </p>
                </div>
            ) : (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {collections.map((collection) => (
                        <Link
                            key={collection.id}
                            to={`/collections/${collection.id}`}
                            className="flex h-full min-h-[220px] flex-col rounded-xl border border-[#26383C] bg-[#131D20] p-6 transition hover:border-[#2B6771] hover:bg-[#172428]"
                        >
                            <h2 className="text-xl font-semibold">
                                {collection.name}
                            </h2>

                            <p className="mt-3 h-[4.5rem] overflow-hidden text-sm leading-6 text-gray-400 [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:3]">
                                {collection.description ||
                                    "No description provided."}
                            </p>

                            <div className="mt-auto">
                                <p className="mt-5 text-xs text-gray-500">
                                    Created{" "}
                                    {new Date(
                                        collection.created_at
                                    ).toLocaleDateString()}
                                </p>

                                <p className="mt-4 text-sm font-medium text-[#6FC3CE]">
                                    View collection →
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}