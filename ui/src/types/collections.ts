export interface Collection {
    id: number;
    name: string;
    description: string | null;
    created_at: string;
}

export interface CollectionCreate {
    name: string;
    description?: string | null;
}

export interface CollectionUpdate {
    name?: string | null;
    description?: string | null;
}