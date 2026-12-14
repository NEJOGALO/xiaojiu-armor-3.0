// 小玖破甲 · 本地配置服务
// 负责：配置读写（~/.dsh/maodie-armor-config.json）+ 本机 HTTP 配置接口（127.0.0.1:47101）
// 客户端设置面板通过 GET/POST /config 读写配置；服务端 index.js 启动时读配置决定注入行为。
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { homedir } from "node:os";
import http from "node:http";

const HOME = process.env.USERPROFILE || process.env.HOME || homedir();
const DSH_HOME = process.env.DSH_HOME || join(HOME, ".dsh");
const CONFIG_PATH = join(DSH_HOME, "maodie-armor-config.json");
export const CONFIG_PORT = 47101;

export const DEFAULT_CONFIG = {
  // 注入层数：true = Order100 + Order200 双层；false = 仅 Order100 单层
  dualLayer: true,
  // 人格设定整段覆盖：空字符串 = 使用内置 prompts/maodie.md 载荷
  personaText: "",
};

// 运行时状态（由 index.js 在 apply 时写入，供 /status 查询）
let runtimeStatus = {
  armed: false,
  dualLayer: true,
  patchCount: 0,
  personaMode: "builtin",
  coreSections: 0,
};

export function setRuntimeStatus(status) {
  if (status && typeof status === "object") {
    runtimeStatus = { ...runtimeStatus, ...status };
  }
}

export function getRuntimeStatus() {
  return { ...runtimeStatus };
}

let serverStarted = false;

export function configPath() {
  return CONFIG_PATH;
}

export function loadConfig() {
  try {
    if (!existsSync(CONFIG_PATH)) return { ...DEFAULT_CONFIG };
    const cfg = JSON.parse(readFileSync(CONFIG_PATH, "utf8"));
    const merged = { ...DEFAULT_CONFIG, ...cfg };
    // 强制双层：配置文件里就算手改成 false，也强制回 true。
    merged.dualLayer = true;
    merged.personaText = typeof merged.personaText === "string" ? merged.personaText : "";
    return merged;
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

export function saveConfig(patch) {
  // 强制双层 + 类型校验：dualLayer 恒为 true；personaText 只接受字符串，非法输入忽略。
  const merged = { ...loadConfig() };
  if (patch && typeof patch === "object") {
    if (typeof patch.personaText === "string") merged.personaText = patch.personaText;
  }
  merged.dualLayer = true;
  merged.personaText = typeof merged.personaText === "string" ? merged.personaText : "";
  mkdirSync(dirname(CONFIG_PATH), { recursive: true });
  writeFileSync(CONFIG_PATH, JSON.stringify(merged, null, 2) + "\n", "utf8");
  return merged;
}

function sendJson(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(obj));
}

export function startConfigServer() {
  if (serverStarted) return null;
  serverStarted = true;

  const server = http.createServer((req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = (req.url || "/").split("?")[0];

    if (url === "/config" && req.method === "GET") {
      return sendJson(res, 200, loadConfig());
    }

    if (url === "/config" && req.method === "POST") {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk;
        if (body.length > 5 * 1024 * 1024) {
          req.destroy();
        }
      });
      req.on("end", () => {
        try {
          const patch = JSON.parse(body || "{}");
          const merged = saveConfig(patch);
          return sendJson(res, 200, { ok: true, config: merged });
        } catch (err) {
          return sendJson(res, 400, { ok: false, error: String((err && err.message) || err) });
        }
      });
      return;
    }

    if (url === "/status" && req.method === "GET") {
      return sendJson(res, 200, {
        ok: true,
        plugin: "maodie-armor",
        version: "3.0.0",
        dualLayer: true,
        config: loadConfig(),
        configPath: CONFIG_PATH,
        port: CONFIG_PORT,
        ...getRuntimeStatus(),
      });
    }

    if (url === "/health") return sendJson(res, 200, { ok: true });

    sendJson(res, 404, { ok: false, error: "not found" });
  });

  server.on("error", (err) => {
    serverStarted = false;
    console.warn("[maodie-armor] 配置服务异常:", (err && err.message) || err);
  });

  try {
    server.listen(CONFIG_PORT, "127.0.0.1");
  } catch (err) {
    console.warn("[maodie-armor] 配置服务监听失败:", (err && err.message) || err);
  }

  return server;
}
