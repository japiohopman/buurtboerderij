import { env } from "cloudflare:workers";
import { httpServerHandler } from "cloudflare:node";
import { createKitchenApp } from "../server/app.js";
import { PinAttemptLimiter } from "./pin-attempt-limiter.js";

const app = createKitchenApp(env, {
  isDevelopment: false,
  requireDurablePinLimiter: true
});

// Cloudflare's Express adapter listens on this virtual Node HTTP port.
app.listen(3000);

export { PinAttemptLimiter };
export default httpServerHandler({ port: 3000 });
