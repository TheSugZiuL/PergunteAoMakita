import { access, readFile, readdir } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import type { FastifyBaseLogger } from "fastify";
import { config } from "../config.js";
import { normalizePostUrl } from "./normalize.js";

export type RepoPost = {
  url: string;
  title: string;
  publishedAt?: string;
  text: string;
};

export async function discoverRepoPosts(logger: FastifyBaseLogger): Promise<RepoPost[]> {
  const repoPath = path.resolve(process.cwd(), config.blogRepoPath);
  if (!(await pathExists(repoPath))) {
    if (config.blogRepoAutoSync) {
      await syncRepo(repoPath, logger);
    } else {
      logger.info({ repoPath }, "repo discovery skipped: path not found");
      return [];
    }
  } else if (config.blogRepoAutoSync) {
    await syncRepo(repoPath, logger);
  }

  if (!(await pathExists(repoPath))) return [];

  const preferredRoot = path.join(repoPath, "content");
  const scanRoot = (await pathExists(preferredRoot)) ? preferredRoot : repoPath;
  const files = await collectMarkdownFiles(scanRoot);
  const byUrl = new Map<string, RepoPost>();

  for (const file of files) {
    const raw = decodeMarkdownBuffer(await readFile(file));
    const parsed = parseFrontMatter(raw);
    const content = markdownToText(parsed.body);
    if (!content) continue;

    const rel = path.relative(repoPath, file).replace(/\\/g, "/");
    const { url, dateGuess, titleGuess } = deriveUrlAndTitle(rel);
    const finalUrl = normalizePostUrl(parsed.meta.url || parsed.meta.permalink || url);
    const finalTitle = parsed.meta.title || titleGuess || "Sem titulo";
    const finalDate = parsed.meta.date || dateGuess;

    byUrl.set(finalUrl, {
      url: finalUrl,
      title: cleanInline(finalTitle),
      publishedAt: finalDate,
      text: content
    });
  }

  const out = Array.from(byUrl.values());
  logger.info({ count: out.length, repoPath, scanRoot }, "discovered repo markdown posts");
  return out;
}

async function syncRepo(repoPath: string, logger: FastifyBaseLogger): Promise<void> {
  const parent = path.dirname(repoPath);
  const exists = await pathExists(repoPath);
  if (exists) {
    logger.info({ repoPath }, "syncing blog repo (git pull)");
    await runGit(["pull", "--ff-only"], repoPath);
    return;
  }

  logger.info({ repoPath, url: config.blogRepoUrl }, "cloning blog repo");
  await runGit(["clone", config.blogRepoUrl, repoPath], parent);
}

function runGit(args: string[], cwd: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn("git", args, { cwd, shell: false, stdio: "ignore" });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`git ${args.join(" ")} failed with code ${code}`));
    });
  });
}

async function pathExists(target: string): Promise<boolean> {
  try {
    await access(target, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

async function collectMarkdownFiles(root: string): Promise<string[]> {
  const out: string[] = [];
  async function walk(dir: string): Promise<void> {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (["node_modules", "vendor", "assets", "images", "css", "js", "public"].includes(entry.name)) continue;
        await walk(full);
      } else if (entry.isFile() && /\.(md|markdown)$/i.test(entry.name)) {
        out.push(full);
      }
    }
  }
  await walk(root);
  return out;
}

function parseFrontMatter(content: string): { meta: Record<string, string>; body: string } {
  const normalized = content.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { meta: {}, body: normalized };
  }

  const end = normalized.indexOf("\n---\n", 4);
  if (end === -1) return { meta: {}, body: normalized };

  const rawMeta = normalized.slice(4, end);
  const body = normalized.slice(end + 5);
  const meta: Record<string, string> = {};

  for (const line of rawMeta.split("\n")) {
    const idx = line.indexOf(":");
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim().replace(/^['"]|['"]$/g, "");
    if (key && value) meta[key] = value;
  }

  return { meta, body };
}

function decodeMarkdownBuffer(buffer: Buffer): string {
  const utf8 = buffer.toString("utf8");
  const repaired = Buffer.from(utf8, "latin1").toString("utf8");
  return mojibakeScore(repaired) < mojibakeScore(utf8) ? repaired : utf8;
}

function mojibakeScore(input: string): number {
  const matches = input.match(/[ÃÂâ�]/g);
  return matches ? matches.length : 0;
}

function markdownToText(input: string): string {
  return input
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]+`/g, " ")
    .replace(/!\[[^\]]*]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)]\([^)]+\)/g, "$1")
    .replace(/^>\s?/gm, "")
    .replace(/^#+\s*/gm, "")
    .replace(/[*_~\-]{2,}/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function deriveUrlAndTitle(relPath: string): { url: string; dateGuess?: string; titleGuess?: string } {
  const noExt = relPath.replace(/\.(md|markdown)$/i, "").replace(/\\/g, "/");
  const withoutContent = noExt.replace(/^content\//i, "");

  const datedTree = withoutContent.match(/^(\d{4})\/(\d{2})\/(\d{2})\/([^/]+)(?:\/index)?$/i);
  if (datedTree) {
    const [, y, mo, d, slug] = datedTree;
    return {
      url: `https://akitaonrails.com/${y}/${mo}/${d}/${slug}/`,
      dateGuess: `${y}-${mo}-${d}`,
      titleGuess: slug.replace(/[-_]+/g, " ")
    };
  }

  const fileName = withoutContent.split("/").pop() ?? withoutContent;
  const m = fileName.match(/^(\d{4})-(\d{2})-(\d{2})-(.+)$/);
  if (m) {
    const [, y, mo, d, slug] = m;
    return {
      url: `https://akitaonrails.com/${y}/${mo}/${d}/${slug}/`,
      dateGuess: `${y}-${mo}-${d}`,
      titleGuess: slug.replace(/[-_]+/g, " ")
    };
  }

  const noIndex = withoutContent.replace(/\/index$/i, "");
  const slug = noIndex.split("/").filter(Boolean).pop() ?? "sem-titulo";
  return {
    url: `https://akitaonrails.com/${noIndex}/`,
    titleGuess: slug.replace(/[-_]+/g, " ")
  };
}

function cleanInline(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}
