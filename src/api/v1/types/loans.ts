export type LoanStatus = "pending" | "under_review" | "flagged"

export interface Loan {
    id: number,
    applicant: string,
    amount: number,
    status: LoanStatus,
    createdAt: string
}