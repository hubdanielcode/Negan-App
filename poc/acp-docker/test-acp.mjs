// Protótipo 1 (PoC): testa `agy acp --stdio` dentro de um contêiner Docker endurecido.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";

const pocDir = path.resolve("poc/acp-docker");
const sessionDir = path.join(pocDir, ".session-data");
const workDir = path.join(pocDir, ".work-copy");

mkdirSync(sessionDir, { recursive: true });
mkdirSync(workDir, { recursive: true });

const dockerArgs = [
  "run",
  "--rm",
  "-i",
  "--cap-drop=ALL",
  "--security-opt=no-new-privileges:true",
  "--read-only",
  "--tmpfs",
  "/tmp:rw,noexec,nosuid",
  "-v",
  `${sessionDir}:/home/negan/.gemini`,
  "-v",
  `${workDir}:/workspace`,
  "negan-poc-acp:latest",
  "acp",
  "--stdio",
  "--dangerously-skip-permissions",
];

console.log("[poc] Iniciando:", "docker", dockerArgs.join(" "));

const proc = spawn("docker", dockerArgs, { stdio: ["pipe", "pipe", "pipe"] });

let nextId = 1;
let buffer = "";
let currentSessionId = null;

function sendRpc(method, params = {}) {
  const payload = JSON.stringify({ jsonrpc: "2.0", id: nextId++, method, params });
  console.log("[-> ACP]", payload);
  proc.stdin.write(payload + "\n");
}

proc.stdout.on("data", (chunk) => {
  buffer += chunk.toString("utf8");
  const lines = buffer.split("\n");
  buffer = lines.pop() || "";

  for (const line of lines) {
    if (!line.trim()) continue;
    console.log("[<- ACP]", line);
    try {
      const msg = JSON.parse(line);
      if (msg.id === 1 && msg.result) {
        sendRpc("session/new", { cwd: "/workspace", mcpServers: [] });
      } else if (msg.id === 2 && msg.result?.sessionId) {
        currentSessionId = msg.result.sessionId;
        sendRpc("session/prompt", {
          sessionId: currentSessionId,
          prompt: [{ type: "text", text: "Responda apenas: OK" }],
        });
      }
    } catch {
      // Linha não-JSON ignorada no protótipo
    }
  }
});

proc.stderr.on("data", (chunk) => {
  process.stderr.write(`[stderr] ${chunk.toString("utf8")}`);
});

proc.on("exit", (code) => {
  console.log(`[poc] Processo encerrado com código ${code}`);
});

sendRpc("initialize", {
  protocolVersion: 1,
  clientCapabilities: {},
});

setTimeout(() => {
  if (currentSessionId) {
    console.log("[poc] Testando cancelamento (session/cancel)...");
    sendRpc("session/cancel", { sessionId: currentSessionId });
  }
}, 20000);
