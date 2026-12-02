// The resume link carries a short fingerprint of the PDF, so when the file in public/files is
// replaced, the link changes too and browsers fetch the new copy instead of a cached old one.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const path = "/files/Nilesh-Jain-Resume.pdf";
let v = "";
try { v = createHash("sha1").update(readFileSync(`public${path}`)).digest("hex").slice(0, 8); } catch {}
export const resumeHref = v ? `${path}?v=${v}` : path;
