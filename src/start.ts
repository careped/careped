import { clerkMiddleware } from "@clerk/tanstack-react-start/server";
import { createStart } from "@tanstack/react-start";

import { clerkProxy } from "@/lib/clerk-proxy";

export const startInstance = createStart(() => ({
  requestMiddleware: [clerkProxy, clerkMiddleware()],
}));
