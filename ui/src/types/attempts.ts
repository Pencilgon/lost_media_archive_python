export type RecoveryOutcome =
    | "failed"
    | "partial"
    | "success";

export interface RecoveryAttempt {
    id: number;
    media_id: number;
    user_id: number;
    outcome: RecoveryOutcome;
    notes: string | null;
    attempted_at: string;
}

export interface RecoveryAttemptCreate {
    outcome: RecoveryOutcome;
    notes?: string | null;
}