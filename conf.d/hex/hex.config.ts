import { defineHexConfig } from "@hex/commands";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);

const BUILT_IN_COMMANDS = [
  "compact",
  "clear",
  "context",
  "cost",
  "usage",
  "model",
  "plan",
  "default",
  "fast",
  "review",
  "init",
  "help",
  "status",
  "resume",
  "memory",
  "mcp",
  "agents",
  "hooks",
  "permissions",
  "config",
  "export",
  "simplify",
  "code-review",
  "security-review",
  "loop",
  "schedule",
  "run",
  "claude-api",
  "update-config",
  "keybindings-help",
  "plugin-authoring",
  "fewer-permission-prompts",
];

const SKILL_REFRESH_MS = 5 * 60 * 1000;

const normalize = (words: string) =>
  words
    .toLowerCase()
    .replace(/\bcolon\b/g, "")
    .replace(/[^a-z0-9]/g, "");

async function shell(script: string): Promise<string> {
  const { stdout } = await run("/bin/sh", [
    "-c",
    `H="\${HOME:-/Users/angus}"; ${script}`,
  ]);
  return stdout;
}

const listDirs = (dirs: string) =>
  shell(`for d in ${dirs}; do ls -1 "$d" 2>/dev/null; done; true`);

async function readJson(path: string): Promise<any> {
  const contents = await shell(`cat "${path}" 2>/dev/null; true`);
  try {
    return JSON.parse(contents);
  } catch {
    return {};
  }
}

async function enabledPluginSkills(): Promise<string[]> {
  const [settings, installed] = await Promise.all([
    readJson("$H/.claude/settings.json"),
    readJson("$H/.claude/plugins/installed_plugins.json"),
  ]);
  const enabled = Object.entries(settings.enabledPlugins ?? {})
    .filter(([, on]) => on)
    .map(([id]) => id);
  const refs = await Promise.all(
    enabled.map(async (id) => {
      const installs: any[] = installed.plugins?.[id] ?? [];
      const installPath = (
        installs.find((install) => install.scope === "user") ?? installs[0]
      )?.installPath;
      if (!installPath) return [];
      const plugin = id.split("@")[0];
      const manifest = await readJson(
        `${installPath}/.claude-plugin/plugin.json`,
      );
      const declared: string[] = Array.isArray(manifest.skills)
        ? manifest.skills.map((path: string) => path.split("/").pop())
        : [];
      const listed = declared.length
        ? ""
        : await listDirs(`"${installPath}/skills" "${installPath}/commands"`);
      return [...declared, ...listed.split("\n")]
        .map((name) => name.replace(/\.md$/, "").trim())
        .filter(Boolean)
        .map((name) => `${plugin}:${name}`);
    }),
  );
  return refs.flat();
}

async function loadSkillIndex(): Promise<Map<string, string>> {
  const [userSkills, pluginSkills] = await Promise.all([
    listDirs(`"$H/.claude/skills" "$H/.agents/skills"`),
    enabledPluginSkills(),
  ]);
  const bare = [
    ...BUILT_IN_COMMANDS,
    ...userSkills
      .split("\n")
      .map((name) => name.trim())
      .filter(Boolean),
  ];

  const index = new Map<string, string>();
  const shortNames = new Map<string, string[]>();
  for (const ref of pluginSkills) {
    index.set(normalize(ref), ref);
    const short = normalize(ref.split(":")[1]);
    shortNames.set(short, [...(shortNames.get(short) ?? []), ref]);
  }
  for (const [short, refs] of shortNames) {
    if (refs.length === 1) index.set(short, refs[0]);
  }
  for (const name of bare) index.set(normalize(name), name);
  return index;
}

let skillIndex:
  { loadedAt: number; index: Promise<Map<string, string>> } | undefined;

function currentSkillIndex() {
  if (!skillIndex || Date.now() - skillIndex.loadedAt > SKILL_REFRESH_MS) {
    const index = loadSkillIndex();
    index.catch(() => {
      skillIndex = undefined;
    });
    skillIndex = { loadedAt: Date.now(), index };
  }
  return skillIndex.index;
}

const SKILL_REFERENCE =
  /(^|[\s("'])(?:slash\s+|\/\s*)([a-z0-9]+(?:[ \t-]+(?!slash\b)[a-z0-9]+){0,5})([.,;!?])?/gi;

const NEAR_MATCH_SIMILARITY = 0.7;

function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[b.length];
}

type SkillMatch = { skill: string; take: number };

function exactMatch(
  words: string[],
  index: Map<string, string>,
): SkillMatch | undefined {
  for (let take = words.length; take > 0; take--) {
    const skill = index.get(normalize(words.slice(0, take).join(" ")));
    if (skill) return { skill, take };
  }
}

function nearMatch(
  words: string[],
  index: Map<string, string>,
  exact?: SkillMatch,
): SkillMatch | undefined {
  let best: (SkillMatch & { similarity: number }) | undefined;
  for (let take = words.length; take > (exact?.take ?? 0); take--) {
    const spoken = normalize(words.slice(0, take).join(" "));
    for (const [key, skill] of index) {
      if (key.length < 4 || skill === exact?.skill) continue;
      const similarity =
        1 - editDistance(spoken, key) / Math.max(spoken.length, key.length);
      if (similarity < NEAR_MATCH_SIMILARITY) continue;
      if (
        !best ||
        take > best.take ||
        (take === best.take && similarity > best.similarity)
      ) {
        best = { skill, take, similarity };
      }
    }
  }
  return best;
}

function referenceSkills(text: string, index: Map<string, string>): string {
  return text.replace(
    SKILL_REFERENCE,
    (match, lead: string, spoken: string, punctuation = "", offset: number) => {
      const words = spoken.split(/[ \t-]+/);
      const exact = exactMatch(words, index);
      const found = nearMatch(words, index, exact) ?? exact;
      if (!found) return match;
      const rest = words.slice(found.take).join(" ");
      const endsText = offset + match.length >= text.trimEnd().length;
      const after = rest ? ` ${referenceSkills(rest, index)}` : "";
      return `${lead}/${found.skill}${after}${endsText && !rest ? "" : punctuation}`;
    },
  );
}

export default defineHexConfig({
  transformations: {
    "skill-references": {
      name: "Skill references",
      description:
        'Turn a spoken "slash polish" into /polish, matching installed Claude Code skills',
      timeout: 5000,
      transform: async (text) =>
        referenceSkills(text, await currentSkillIndex()),
    },
  },
});
