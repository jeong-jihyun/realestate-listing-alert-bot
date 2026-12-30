import "server-only";
import { del, get, put } from "@vercel/blob";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
// 사진과 확인 서류는 모두 비공개 저장소에 두고 앱 서버를 거쳐서만 보여 줍니다. LOCAL_FILES는 시험할 때만 씁니다.
const local = process.env.LOCAL_FILES;
export async function saveFile(path: string, body: Buffer) { if (local) { const p = join(local, path); await mkdir(join(p, ".."), { recursive: true }); await writeFile(p, body); return path; } return (await put(path, body, { access: "private", contentType: "image/webp", addRandomSuffix: true })).pathname; }
export async function readFileAt(path: string): Promise<BodyInit | null> { if (local) return readFile(join(local, path)).then((b) => new Uint8Array(b)).catch(() => null); const r = await get(path, { access: "private" }); return r?.stream ?? null; }
export async function dropFiles(paths: string[]) { if (!paths.length) return; if (local) { await Promise.all(paths.map((p) => rm(join(local, p), { force: true }))); return; } await del(paths); }
