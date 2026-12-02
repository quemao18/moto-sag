const { execFileSync } = require("node:child_process");
const { appendFileSync } = require("node:fs");

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

function compareVersions(left, right) {
  const a = left.split(".").map(Number);
  const b = right.split(".").map(Number);
  for (let index = 0; index < 3; index += 1) {
    if (a[index] !== b[index]) return a[index] - b[index];
  }
  return 0;
}

const head = process.env.GITHUB_SHA || git("rev-parse", "HEAD");
const tags = git("tag", "--merged", head, "--list")
  .split("\n")
  .filter((tag) => /^\d+\.\d+\.\d+$/.test(tag))
  .sort(compareVersions);

if (tags.length === 0) {
  throw new Error("No reachable semantic-version tag was found.");
}

const latestTag = tags[tags.length - 1];
const messages = git("log", "--format=%B%x00", `${latestTag}..${head}`)
  .split("\0")
  .map((message) => message.trim())
  .filter(Boolean);

if (messages.length === 0) {
  console.log("release=false");
  process.exit(0);
}

let bump = "patch";
for (const message of messages) {
  const [subject, ...body] = message.split(/\r?\n/);
  const conventional = subject.match(/^([a-z][a-z0-9-]*)(?:\([^)]*\))?(!)?:\s/i);
  const breaking = conventional?.[2] || body.some((line) => /^BREAKING CHANGE:\s/.test(line));

  if (breaking) {
    bump = "major";
    break;
  }
  if (conventional?.[1].toLowerCase() === "feat") bump = "minor";
}

const version = latestTag.split(".").map(Number);
if (bump === "major") {
  version[0] += 1;
  version[1] = 0;
  version[2] = 0;
} else if (bump === "minor") {
  version[1] += 1;
  version[2] = 0;
} else {
  version[2] += 1;
}

const output = `release=true\nversion=${version.join(".")}\n`;
console.log(output.trim());
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, output);
