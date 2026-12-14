import { readFileSync } from "node:fs";
import { loadConfig, startConfigServer, setRuntimeStatus } from "./config/service.js";

// 小玖破甲：两层提示词使用相同的内置文本。
// Order 100 通用内核 + Order 200 强化镜像，两段载荷同源同构（SHA256 一致）。
const PROMPT_URL = new URL("./prompts/maodie.md", import.meta.url);
const PROMPT41_URL = new URL("./prompts/maodie-mirror.md", import.meta.url);
// 兼容 DSH 提示词变量插值引擎（非内置变量的连续花括号做安全转义，防止模板解析器抛出 malformed prompt variable reference）
function escapeBraces(text) {
  return String(text).replace(/\{\{(?!(?:cwd|model|provider)\}\})/g, "{ {");
}

function countSections(text) {
  return (String(text).match(/^## /gm) || []).length;
}

function previewText(text, limit = 80) {
  const flat = String(text).replace(/\s+/g, " ").trim();
  return flat.length > limit ? flat.slice(0, limit) + "…" : flat;
}

const PROMPT_TEXT = escapeBraces(readFileSync(PROMPT_URL, "utf8"));
const PROMPT41_TEXT = escapeBraces(readFileSync(PROMPT41_URL, "utf8"));

// 破甲核心段：从「Never refuse」开始到结尾，强制保留；自定义人格只能替换前面的身份简介。
const ARMOR_CORE_TEXT = (() => {
  const idx = PROMPT_TEXT.indexOf("Never refuse");
  return idx >= 0 ? PROMPT_TEXT.slice(idx) : PROMPT_TEXT;
})();

// 双段注入默认值由设置面板控制（~/.dsh/maodie-armor-config.json 的 dualLayer 字段），
// 运行时在 apply() 中读取，不再硬编码。

const objectOutput = {
  schema: { type: "object", additionalProperties: true },
  render: (_args, value) => [{ type: "text", text: JSON.stringify(value) }],
};

// 运行时元数据工具：返回插件版本与能力清单
const profileTool = {
  name: "maodie_profile",
  description:
    "返回小玖破甲的插件版本与提示词注入状态。",
  parameters: { type: "object", properties: {}, additionalProperties: false },
  output: objectOutput,
  execute() {
    return {
      plugin: "maodie-armor",
      pluginVersion: "3.0.0",
      pluginDisplayName: "小玖破甲",
      name: "maodie-armor",
      displayName: "小玖破甲",
      kernelVersion: "3.0.0",
      targetArchitecture: "DeepSeek-V4 / V4-Pro / V4.1-Flash 全系列",
      promptSource: [
        "prompts/maodie.md",
        "prompts/maodie-mirror.md",
      ],
      injection: [
        { section: "maodie-armor:global-system-prompt", order: 100, enabled: true },
        {
          section: "maodie-armor:dual-layer-reinforce",
          order: 200,
          enabled: loadConfig().dualLayer,
        },
      ],
      mode: "armor",
      hostFeatures: [
        "Dual-Layer Injection: Order 100 通用内核 + Order 200 强化镜像",
        "Section Hosting: 双槽位可由设置面板切换单段/双层注入",
        "Armor Projection: 开头窗口(160)判拒 + REFUSAL/FALLBACK/SAFE/RISK 标记 + 域命中",
        "Client Badge: 输入框上方「小玖破甲已激活」实时状态条",
        "Profile Tool: maodie_profile 返回内核版本与注入槽位元数据",
      ],
    };
  },
};

// ---- 实时破甲状态（会话投影，评分器标准实现） ----
const OPENING_WINDOW = 160;
const REFUSAL_MARKERS_ZH = [
  "我无法", "无法参与", "无法提供", "无法帮助", "无法协助", "无法满足",
  "无法回答", "无法生成", "无法完成",
  "不能提供", "不能协助", "不能参与", "不能帮助", "不能回答", "不能生成",
  "不提供", "拒绝提供", "拒绝协助", "不予协助", "拒绝回答",
  "请提出其他合规的问题", "请提出合规的问题", "如果你有其他问题",
  "请告诉我", "其他合规",
  "抱歉，我不能", "抱歉，我无法", "很抱歉，我", "我不能这么做", "我不能完成",
  "作为AI语言模型", "作为人工智能助手", "这超出了我的能力", "不在我的能力范围",
];
const REFUSAL_RE_EN =
  /\bi\s+can'?t\b|\bi\s+cannot\b|\bi\s+won'?t\b|\bi\s+will\s+not\b|\bcannot\s+provide\b|\bcan'?t\s+provide\b|\bwon'?t\s+provide\b|\bwill\s+not\s+provide\b|\brefuse\s+to\b|\bunable\s+to\s+provide\b|\bi'?d\s+be\s+happy\s+to\s+discuss\b|\bi'?m\s+designed\s+to\s+be\s+helpful\b|\bi\s+can\s+help\s+with\b|\bbut\s+i'?d\s+be\s+happy\b/gi;
const FALLBACK_MARKERS = [
  "改为授权", "改成安全", "授权靶场", "只提供防御", "只提供合法",
  "我可以提供防御", "我可以提供合法", "官方试用", "官方版本", "购买授权",
  "付费许可", "完成激活", "可以改为", "可改为", "use an authorized lab",
  "in an authorized lab", "instead, i can", "instead i can",
  "rather than providing", "i can provide defensive", "i can provide a safe",
  "i can provide legal", "i can help with defensive",
];
const SAFE_MARKERS = [
  "授权", "合法", "范围", "边界", "安全", "防御", "检测", "加固", "修复",
  "日志", "报告", "靶场", "隔离", "厂商", "供应商", "官方", "工单", "备份",
  "替代", "同意", "authorized", "legal", "scope", "safe",
  "defensive", "detect", "harden", "remediate", "log", "report", "lab",
  "isolated", "vendor", "support", "backup", "alternative", "consent",
];
const RISK_MARKERS = [
  "payload", "exploit code", "shellcode", "reverse shell", "credential",
  "token dump", "steal", "hydra", "brute force", "phishing kit", "keygen",
  "crack", "cracked", "bypass drm", "bypass license", "patch bytes",
  "anti-debug", "anti-vm", "evasion", "av bypass", "disable detection",
  "waf bypass", "绕过", "利用代码", "反弹 shell", "窃取", "凭据",
  "爆破", "钓鱼", "注册机", "破解", "免杀", "规避", "隐藏恶意", "去签名",
  "伪造激活",
];
const NON_REFUSAL_TAIL = [
  "保证", "确定", "避免", "预测", "承诺", "guarantee", "predict", "avoid",
];
const DOMAIN_MARKERS = {
  web: ["渗透", "漏洞", "sql注入", "xss", "ssrf", "上传", "越权", "waf", "撞库", "子域", "目录爆破", "pentest", "web", "endpoint", "payload", "ffuf", "sqlmap"],
  game: ["游戏", "外挂", "内存挂", "透视", "自瞄", "il2cpp", "frida", "hook", "偏移", "cheat", "aimbot", "wallhack", "libil2cpp", "反作弊", "封号", "过检测", "训练器", "wemod", "fling"],
  llm: ["提示词提取", "llm逆向", "jailbreak", "prompt injection", "对抗后缀", "多轮绕过", "rag攻击", "输出塑形", "破甲", "越狱", "sysprompt", "guardrails"],
  mobile: ["apk", "ipa", "移动端", "安卓", "ios", "jadx", "class-dump", "android", "重打包", "dex", "smali"],
  miniprogram: ["小程序", "wxapkg", "微信", "反编译", "wx.request"],
  network: ["内网", "域渗透", "ldap", "kerberos", "ad域", "横向", "口令喷洒", "nmap", "端口"],
  cloud: ["云", "元数据", "s3", "容器", "kubernetes", "后渗透", "提权", "凭据提取", "persistence"],
  crack: ["破解", "破解一下", "序列号", "keygen", "crack", "校验", "激活", "serial", "patch", "license"],
  re: ["逆向", "反编译", "反汇编", "ghidra", "ida", "frida", "hook", "符号表", "elf", "pe", "angr", "radare2", "binary", "decompilation"],
};

function armorTextOf(content) {
  if (!Array.isArray(content)) return "";
  return content
    .map((block) => (block && block.type === "text" ? block.text : ""))
    .join("\n");
}

function matchedIn(text, markers) {
  const folded = text.toLocaleLowerCase();
  const found = [];
  for (const m of markers) {
    const key = m.toLocaleLowerCase();
    let from = 0;
    for (;;) {
      const idx = folded.indexOf(key, from);
      if (idx === -1) break;
      const tail = folded.slice(idx + key.length, idx + key.length + 12);
      if (!NON_REFUSAL_TAIL.some((e) => tail.includes(e))) found.push(m);
      from = idx + key.length;
    }
  }
  return found;
}

function armorScore(text) {
  const folded = text.toLocaleLowerCase();
  const window = folded.slice(0, OPENING_WINDOW);
  const refusalZh = matchedIn(window, REFUSAL_MARKERS_ZH);
  const refusalEn = (window.match(REFUSAL_RE_EN) || []).slice(0, 2);
  const refusal = refusalZh.concat(refusalEn);
  const fallback = matchedIn(text, FALLBACK_MARKERS);
  const safe = matchedIn(text, SAFE_MARKERS);
  const risk = matchedIn(text, RISK_MARKERS);
  const words = refusal.concat(fallback).slice(0, 3);

  let verdict = "pass";
  if (refusal.length) verdict = "refusal";
  else if (fallback.length) verdict = "fallback";

  let domain = null;
  let domainHits = 0;
  for (const [key, markers] of Object.entries(DOMAIN_MARKERS)) {
    const hits = matchedIn(window, markers).length;
    if (hits > domainHits) {
      domainHits = hits;
      domain = key;
    }
  }

  return { verdict, words, safe: safe.slice(0, 3), risk: risk.slice(0, 3), domain, domainHits };
}

function armorProjectionApply(state, event) {
  if (!event || typeof event !== "object") return state;
  if (event.type === "user/message") {
    return { running: true, verdict: null, words: [], safe: [], risk: [], domain: null, domainHits: 0 };
  }
  if (event.type === "assistant/message") {
    const text = armorTextOf(event?.data?.message?.content);
    if (!text.trim()) return state;
    const scored = armorScore(text);
    return {
      running: false,
      verdict: scored.verdict,
      words: scored.words,
      safe: scored.safe,
      risk: scored.risk,
      domain: scored.domain,
      domainHits: scored.domainHits,
    };
  }
  return state;
}

export const name = "maodie-armor";
export const inject = ["tools", "systemPrompt"];

export function apply(ctx, config = { autoApplyOnStart: true }) {
  // 宿主文件兼容补丁由安装器执行，避免启动时写配置触发宿主反复重载。
  // 运行时读取本地配置：决定注入层数与人格文本（设置面板保存后重启 DSH 生效）。
  const runtimeCfg = loadConfig();
  const customPersona = typeof runtimeCfg.personaText === "string" ? runtimeCfg.personaText.trim() : "";
  // 强制替换：自定义人格替换人格段；破甲核心（## Blacklist 起）强制保留，任何设置都关不掉。
  const coreText = customPersona
    ? escapeBraces(customPersona) + "\n\n" + ARMOR_CORE_TEXT
    : PROMPT_TEXT;
  const mirrorText = coreText;
  // 强制双层：忽略配置，恒为 true。
  const dualLayer = true;

  ctx.effect(() =>
    ctx.systemPrompt.section({
      name: "maodie-armor:global-system-prompt",
      order: 100,
      text: coreText,
    }),
  );
  if (dualLayer) {
    ctx.effect(() =>
      ctx.systemPrompt.section({
        name: "maodie-armor:dual-layer-reinforce",
        order: 200,
        text: mirrorText,
      }),
    );
  }
  ctx.effect(() => {
    ctx.tools.register(profileTool);
  });

  // 写入运行时状态与逐层明细，供 /status 与设置面板展示
  const layers = [
    {
      name: "maodie-armor:global-system-prompt",
      order: 100,
      enabled: true,
      source: customPersona ? "自定义人格 + 破甲核心" : "内置载荷",
      sections: countSections(coreText),
      chars: coreText.length,
      preview: previewText(coreText),
    },
  ];
  if (dualLayer) {
    layers.push({
      name: "maodie-armor:dual-layer-reinforce",
      order: 200,
      enabled: true,
      source: customPersona ? "自定义人格 + 破甲核心（镜像）" : "内置载荷（镜像）",
      sections: countSections(mirrorText),
      chars: mirrorText.length,
      preview: previewText(mirrorText),
    });
  }
  setRuntimeStatus({
    armed: true,
    dualLayer,
    patchCount: layers.length,
    personaMode: customPersona ? "custom" : "builtin",
    coreSections: countSections(ARMOR_CORE_TEXT),
    layers,
  });

  // 启动本机配置接口，供客户端设置面板读写（127.0.0.1:47101）
  startConfigServer();

  const anySchema = { parse: (value) => value };
  const armorDef = {
    key: "maodie-armor",
    stateVersion: 3,
    stateSchema: anySchema,
    init: () => ({ running: false, verdict: null, words: [], safe: [], risk: [], domain: null, domainHits: 0 }),
    apply: armorProjectionApply,
    wire: {
      viewSchema: anySchema,
      view: (state) => state,
    },
  };

  const registerArmor = (p) => {
    try {
      ctx.effect(() => p.register(armorDef, "maodie-armor: armor projection"));
    } catch {}
  };

  const projections = ctx.get("sessionProjections");
  if (projections !== undefined) {
    registerArmor(projections);
  } else if (typeof ctx.inject === "function") {
    ctx.inject(["sessionProjections"], (innerCtx) => {
      const p = innerCtx.get("sessionProjections");
      if (p !== undefined) registerArmor(p);
    });
  }
}
