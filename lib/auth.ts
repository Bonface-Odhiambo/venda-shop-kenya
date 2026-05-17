// Re-export for backward compatibility
// Server-side code should import from "./auth-server"
// Client-side code should import from "./auth-client"

export { auth } from "./auth-server";
export { authClient } from "./auth-client";
