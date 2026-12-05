/**
 * Optional role mapping by email (for Authorization later).
 * Firebase Auth itself only stores identity; roles can also be custom claims.
 */
export const userRoles: Record<string, "admin" | "officer" | "customer"> = {
  "admin@pixell-river.com": "admin",
  "officer@pixell-river.com": "officer",
  "customer@pixell-river.com": "customer",
};
