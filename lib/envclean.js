// Secrets paste karte waqt aksar extra cheez aa jaati hai: spaces/new line, quotes, ya "YT_CLIENT_ID=" prefix.
// Ye sab hata do, aur saaf batao ki value sahi format me hai ya nahi (value kabhi print nahi hoti).
import { readFileSync } from "node:fs";
const env = process.env;
let CFG = {};
try { CFG = JSON.parse(readFileSync(new URL("../config.json", import.meta.url), "utf8")); } catch {}
const KEYS = ["YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKENS", "FB_USER_TOKEN", "OPENROUTER_API_KEY", "PEXELS_API_KEY", "YT_API_KEY"];
for (const k of KEYS) {
  const raw = env[k];
  if (!raw) continue;
  let v = raw.trim().replace(new RegExp(`^${k}\\s*=\\s*`), "").replace(/^["']|["']$/g, "").trim();
  if (k === "YT_REFRESH_TOKENS") v = v.split(/[\s,]+/).filter(Boolean).join(",");
  else v = v.replace(/\s+/g, "");
  if (v !== raw) console.log(`ℹ️ ${k}: extra spaces/quotes/prefix hata diye`);
  env[k] = v;
}
// GitHub Secret ka OAuth Client ID pehle use karo; config.json sirf fallback hai.
// Isse Desktop OAuth client ko rotate/replace karne par code change ki zaroorat nahi.
const ID_RE = /^\d+-[a-z0-9]+\.apps\.googleusercontent\.com$/;
if (env.YT_CLIENT_ID && ID_RE.test(env.YT_CLIENT_ID)) {
  if (CFG.youtubeClientId && env.YT_CLIENT_ID !== CFG.youtubeClientId) {
    console.log("ℹ️ YT_CLIENT_ID: GitHub Secret wala OAuth client use ho raha hai");
  }
} else if (CFG.youtubeClientId && ID_RE.test(CFG.youtubeClientId)) {
  env.YT_CLIENT_ID = CFG.youtubeClientId;
}
export const checks = {
  YT_CLIENT_ID: !env.YT_CLIENT_ID || /^\d+-[a-z0-9]+\.apps\.googleusercontent\.com$/.test(env.YT_CLIENT_ID),
  YT_CLIENT_SECRET: !env.YT_CLIENT_SECRET || /^GOCSPX-[\w-]+$/.test(env.YT_CLIENT_SECRET),
};
for (const [k, ok] of Object.entries(checks)) if (!ok) console.log(`⚠️ ${k} ka format galat lag raha hai (length ${env[k].length}). GitHub secret dobara paste karo.`);
