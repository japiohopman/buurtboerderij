import { env } from "cloudflare:workers";
import { httpServerHandler } from "cloudflare:node";
import { createKitchenApp } from "../server/app.js";
import { PinAttemptLimiter } from "./pin-attempt-limiter.js";

// Getters keep secret and binding reads tied to the current Worker environment.
// Route handlers read these values when each request runs rather than caching
// credentials when the isolate first initializes.
const liveConfiguration = {
  get APP_ACCESS_PIN() { return env.APP_ACCESS_PIN; },
  get APP_SESSION_SECRET() { return env.APP_SESSION_SECRET; },
  get APP_PIN_LIMITER_SECRET() { return env.APP_PIN_LIMITER_SECRET; },
  get APP_SESSION_HOURS() { return env.APP_SESSION_HOURS; },
  get SUPABASE_URL() { return env.SUPABASE_URL; },
  get SUPABASE_SECRET_KEY() { return env.SUPABASE_SECRET_KEY; },
  get PIN_ATTEMPT_LIMITER() { return env.PIN_ATTEMPT_LIMITER; }
};

const app = createKitchenApp(liveConfiguration, {
  isDevelopment: false,
  requireDurablePinLimiter: true
});

// Cloudflare's Express adapter listens on this virtual Node HTTP port.
app.listen(3000);

export { PinAttemptLimiter };
export default httpServerHandler({ port: 3000 });
