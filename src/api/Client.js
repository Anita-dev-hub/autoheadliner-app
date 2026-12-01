import { createClient } from "@supabase/supabase-js";
import { getAppParams } from "@/lib/app-params";

const { appId, token, functionsVersion, appBaseUrl } = getAppParams();

export const supabase = createClient({ appId, token: token ?? undefined, functionsVersion, serverUrl: "", appBaseUrl });
