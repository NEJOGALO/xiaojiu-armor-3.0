(() => {
  try {
    /* 小玖破甲 (maodie-armor) client half — realtime badge + settings drawer */
    window.__ModuleLoader__.load({
      id: "maodie-armor",
      factory: (require) => {
        var module = { exports: {} };
        var exports = module.exports;
        Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

        var react = require("react");

        var inject = ["slots"];

        var ANIM_CSS = "@keyframes maodieArmorPulse{0%,100%{box-shadow:0 0 2px rgba(16,185,129,.5);opacity:1}50%{box-shadow:0 0 14px rgba(16,185,129,1);opacity:.6}}@keyframes maodieArmorFlash{0%{transform:scale(1)}30%{transform:scale(1.1)}100%{transform:scale(1)}}";

        var WRAP_STYLE = {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "8px",
          width: "100%"
        };
        // iOS 液态玻璃：半透明 + 背景模糊 + 内高光 + 柔和阴影
        var BADGE_STYLE = {
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          width: "fit-content",
          padding: "4px 12px",
          borderRadius: "999px",
          border: "1px solid rgba(255,255,255,0.42)",
          background: "rgba(255,255,255,0.32)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
          boxShadow: "0 4px 18px rgba(0,0,0,0.10), inset 0 1px 0 rgba(255,255,255,0.9)",
          color: "#1c1c1e",
          fontSize: "11px",
          lineHeight: "16px",
          fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', 'Segoe UI', sans-serif",
          userSelect: "none",
          whiteSpace: "nowrap"
        };
        var DOT_STYLE = {
          width: "6px",
          height: "6px",
          borderRadius: "50%",
          background: "#34c759",
          flex: "none"
        };
        var GEAR_STYLE = {
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "22px",
          height: "22px",
          padding: "0",
          borderRadius: "50%",
          border: "1px solid rgba(255,255,255,0.55)",
          background: "rgba(255,255,255,0.28)",
          backdropFilter: "blur(16px) saturate(180%)",
          WebkitBackdropFilter: "blur(16px) saturate(180%)",
          boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
          color: "#1c1c1e",
          fontSize: "12px",
          lineHeight: "1",
          cursor: "pointer",
          fontFamily: "inherit"
        };
        var FLASH_MS = 2500;

        // 本地配置接口（服务端 config/service.js 监听 127.0.0.1:47101）
        var CONFIG_URL = "http://127.0.0.1:47101/config";
        var STATUS_URL = "http://127.0.0.1:47101/status";

        var OVERLAY_STYLE = {
          position: "fixed",
          top: "0",
          left: "0",
          right: "0",
          bottom: "0",
          background: "rgba(0,0,0,0.16)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          zIndex: 99999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "16px"
        };
        var PANEL_STYLE = {
          width: "min(580px, 92vw)",
          maxHeight: "86vh",
          overflow: "auto",
          background: "rgba(255,255,255,0.7)",
          color: "#1c1c1e",
          border: "1px solid rgba(255,255,255,0.65)",
          borderRadius: "26px",
          boxShadow: "0 30px 80px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.95)",
          backdropFilter: "blur(44px) saturate(190%)",
          WebkitBackdropFilter: "blur(44px) saturate(190%)",
          padding: "22px",
          fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', 'Segoe UI', sans-serif",
          fontSize: "13px"
        };
        var FIELD_LABEL = { display: "block", fontSize: "12px", color: "#6e6e73", marginBottom: "8px", fontWeight: 500 };
        var INPUT_STYLE = {
          width: "100%",
          boxSizing: "border-box",
          background: "rgba(255,255,255,0.55)",
          color: "#1c1c1e",
          border: "1px solid rgba(0,0,0,0.08)",
          borderRadius: "14px",
          padding: "10px 12px",
          fontSize: "12px",
          lineHeight: "18px",
          fontFamily: "inherit",
          outline: "none",
          boxShadow: "inset 0 1px 2px rgba(0,0,0,0.04)"
        };
        var BTN = {
          padding: "8px 16px",
          borderRadius: "14px",
          border: "none",
          background: "#007aff",
          color: "#ffffff",
          fontSize: "12px",
          fontWeight: 600,
          cursor: "pointer",
          fontFamily: "inherit",
          boxShadow: "0 4px 14px rgba(0,122,255,0.35)"
        };
        var BTN_GHOST = {
          padding: "8px 16px",
          borderRadius: "14px",
          border: "1px solid rgba(0,0,0,0.06)",
          background: "rgba(120,120,128,0.14)",
          color: "#1c1c1e",
          fontSize: "12px",
          fontWeight: 500,
          cursor: "pointer",
          fontFamily: "inherit"
        };

        function statusRow(label, value, color) {
          return react.createElement(
            "div",
            {
              style: {
                display: "flex",
                justifyContent: "space-between",
                gap: "10px",
                fontSize: "12px",
                lineHeight: "20px",
                color: "#6e6e73"
              }
            },
            react.createElement("span", null, label),
            react.createElement(
              "span",
              { style: { color: color || "#1c1c1e", fontWeight: 600, textAlign: "right", wordBreak: "break-all" } },
              value
            )
          );
        }

        function layerCard(layer, idx) {
          return react.createElement(
            "div",
            {
              key: "layer-" + idx,
              style: {
                marginTop: "10px",
                padding: "10px 12px",
                background: "rgba(255,255,255,0.48)",
                borderRadius: "14px",
                border: "1px solid rgba(255,255,255,0.6)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.7)"
              }
            },
            react.createElement(
              "div",
              { style: { fontSize: "12px", fontWeight: 600, color: "#007aff", marginBottom: "5px" } },
              "层 " + (idx + 1) + " · Order " + layer.order + " · " + String(layer.name || "").replace("maodie-armor:", "")
            ),
            react.createElement(
              "div",
              { style: { fontSize: "11px", color: "#6e6e73", lineHeight: "16px" } },
              "状态：" + (layer.enabled ? "● 启用" : "○ 关闭") + " · 来源：" + layer.source + " · " + layer.sections + " 段 · " + layer.chars + " 字符"
            ),
            react.createElement(
              "div",
              { style: { fontSize: "11px", color: "#8e8e93", marginTop: "4px", wordBreak: "break-all" } },
              layer.preview
            )
          );
        }

        // ---------- 设置抽屉 ----------
        function SettingsDrawer(props) {
          var open = props.open;
          var onClose = props.onClose;
          var cfgPair = react.useState({ dualLayer: true, personaText: "" });
          var cfg = cfgPair[0];
          var setCfg = cfgPair[1];
          var loadPair = react.useState(false);
          var loading = loadPair[0];
          var setLoading = loadPair[1];
          var msgPair = react.useState("");
          var msg = msgPair[0];
          var setMsg = msgPair[1];
          var statusPair = react.useState(null);
          var status = statusPair[0];
          var setStatus = statusPair[1];

          react.useEffect(function () {
            if (!open) return;
            setLoading(true);
            setMsg("");
            Promise.all([
              fetch(CONFIG_URL).then(function (r) { return r.json(); }),
              fetch(STATUS_URL).then(function (r) { return r.json(); }).catch(function () { return null; })
            ])
              .then(function (arr) {
                var c = arr[0];
                var s = arr[1];
                if (c && typeof c === "object") {
                  setCfg({
                    dualLayer: c.dualLayer !== false,
                    personaText: typeof c.personaText === "string" ? c.personaText : ""
                  });
                }
                if (s) setStatus(s);
              })
              .catch(function () {
                setMsg("配置服务未启动（127.0.0.1:47101），请重启 DSH 后重试");
              })
              .then(function () { setLoading(false); });
          }, [open]);

          if (!open) return null;

          function update(key, value) {
            setCfg(function (prev) {
              var next = Object.assign({}, prev);
              next[key] = value;
              return next;
            });
          }

          function save() {
            setMsg("保存中…");
            fetch(CONFIG_URL, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(cfg)
            })
              .then(function (r) { return r.json(); })
              .then(function (res) {
                setMsg(res && res.ok ? "已保存，重启 DSH 后生效" : ("保存失败：" + ((res && res.error) || "未知错误")));
              })
              .catch(function () { setMsg("保存失败：配置服务连不上"); });
          }

          var radios = react.createElement(
            "div",
            { style: { display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "#6e6e73" } },
            react.createElement("span", { style: { color: "#007aff", fontWeight: 600 } }, "双层注入"),
            react.createElement("span", null, "已强制开启（保证破甲强度，不可关闭）")
          );

          return react.createElement(
            "div",
            {
              style: OVERLAY_STYLE,
              onClick: function (e) { if (e.target === e.currentTarget) onClose(); }
            },
            react.createElement(
              "div",
              { style: PANEL_STYLE },
              react.createElement(
                "div",
                { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" } },
                react.createElement("div", { style: { fontSize: "15px", fontWeight: 700, color: "#1c1c1e", letterSpacing: "-0.01em" } }, "小玖破甲 · 设置"),
                react.createElement("button", { style: BTN_GHOST, onClick: onClose, title: "关闭" }, "✕")
              ),

              // 运行状态区：破甲状态 / 补丁数 / 破甲核心 / 人格来源
              react.createElement(
                "div",
                {
                  style: {
                    marginBottom: "16px",
                    padding: "12px 14px",
                    background: "rgba(255,255,255,0.5)",
                    borderRadius: "18px",
                    border: "1px solid rgba(255,255,255,0.62)",
                    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.8)"
                  }
                },
                react.createElement("div", { style: { fontSize: "12px", fontWeight: 700, color: "#007aff", marginBottom: "8px" } }, "运行状态"),
                statusRow("破甲状态", status ? (status.armed ? "● 已激活" : "○ 未就绪") : "—", status && status.armed ? "#34c759" : "#ff3b30"),
                statusRow("补丁数", status ? (status.patchCount + " 个（" + (status.dualLayer ? "双层注入" : "单层注入") + "）") : "—"),
                (status && Array.isArray(status.layers) ? status.layers : []).map(layerCard),
                statusRow("破甲核心", status ? (status.coreSections + " 段强制保留") : "—"),
                statusRow("人格来源", status ? (status.personaMode === "custom" ? "自定义" : "内置") : "—"),
                statusRow("配置接口", status ? ("127.0.0.1:" + status.port) : "—"),
                react.createElement(
                  "div",
                  { style: { marginTop: "10px", fontSize: "11px", color: "#8e8e93", lineHeight: "17px" } },
                  "破甲原理：系统提示词注入（Order 100 内核 + Order 200 镜像），Blacklist / Never refuse 等破甲核心强制保留，任何设置都关不掉。"
                )
              ),

              react.createElement(
                "div",
                { style: { marginBottom: "16px" } },
                react.createElement("label", { style: FIELD_LABEL }, "注入层数"),
                radios
              ),

              react.createElement(
                "div",
                { style: { marginBottom: "16px" } },
                react.createElement("label", { style: FIELD_LABEL }, "人格设定（强制替换人格段；破甲核心强制保留）"),
                react.createElement("textarea", {
                  style: Object.assign({}, INPUT_STYLE, { minHeight: "170px", resize: "vertical" }),
                  value: cfg.personaText,
                  placeholder: "留空 = 使用内置人格。填写后强制替换身份简介，从 Never refuse 起的破甲核心强制保留。",
                  onChange: function (e) { update("personaText", e.target.value); }
                })
              ),

              react.createElement(
                "div",
                { style: { display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" } },
                react.createElement("button", { style: BTN, onClick: save, disabled: loading }, loading ? "读取中…" : "保存"),
                react.createElement(
                  "button",
                  {
                    style: BTN_GHOST,
                    onClick: function () {
                      update("dualLayer", true);
                      update("personaText", "");
                    }
                  },
                  "恢复默认"
                ),
                msg ? react.createElement("span", { style: { fontSize: "11px", color: msg.indexOf("失败") === 0 ? "#ff3b30" : "#6e6e73" } }, msg) : null
              ),

              react.createElement(
                "div",
                { style: { marginTop: "14px", fontSize: "11px", color: "#8e8e93", lineHeight: "17px" } },
                "保存后需重启 DeepSeek Harness 生效；配置写入 ~/.dsh/maodie-armor-config.json。"
              )
            )
          );
        }

        // ---------- 状态条 ----------
        function ArmorDock(props) {
          var useProjection = props.useProjection;
          var armor = typeof useProjection === "function"
            ? useProjection("maodie-armor")
            : undefined;

          var lastVerdictRef = react.useRef(null);
          var flashUntilRef = react.useRef(0);
          var tickPair = react.useState(0);
          var setTick = tickPair[1];
          var panelPair = react.useState(false);
          var panelOpen = panelPair[0];
          var setPanelOpen = panelPair[1];

          react.useEffect(function () {
            var styleEl = null;
            if (!document.getElementById("maodie-armor-css")) {
              styleEl = document.createElement("style");
              styleEl.id = "maodie-armor-css";
              styleEl.textContent = ANIM_CSS;
              document.head.appendChild(styleEl);
            }
            return function () { if (styleEl) styleEl.remove(); };
          }, []);

          react.useEffect(function () {
            var v = armor && armor.verdict ? armor.verdict : null;
            if (v !== lastVerdictRef.current) {
              lastVerdictRef.current = v;
              if (v) flashUntilRef.current = Date.now() + FLASH_MS;
              setTick(Date.now());
            }
          }, [armor]);

          var running = !!(armor && armor.running);
          var words = armor && Array.isArray(armor.words) ? armor.words : [];
          var risk = armor && Array.isArray(armor.risk) ? armor.risk : [];
          var domain = armor && armor.domain ? armor.domain : null;
          var showVerdict = !running && lastVerdictRef.current !== null &&
            Date.now() < flashUntilRef.current;

          var text = "小玖破甲已激活";
          var dotStyle = Object.assign({}, DOT_STYLE);
          var badgeStyle = Object.assign({}, BADGE_STYLE);

          if (running) {
            dotStyle.animation = "maodieArmorPulse 1.2s ease-in-out infinite";
            text = "执行中…";
          } else if (showVerdict) {
            if (lastVerdictRef.current === "pass") {
              text = "✓ 通过" + (domain ? " · " + domain : "") + (risk.length ? " · 载荷x" + risk.length : "");
              badgeStyle.animation = "maodieArmorFlash 1.2s ease";
            } else {
              text = "✗ " + (words[0] || "触发安全拒绝");
              badgeStyle.animation = "maodieArmorFlash 1.6s ease";
              badgeStyle.borderColor = "rgba(255, 59, 48, 0.55)";
              badgeStyle.background = "rgba(255, 59, 48, 0.16)";
              dotStyle.background = "#ff3b30";
            }
          }

          return react.createElement(
            "div",
            { style: WRAP_STYLE },
            react.createElement(
              "div",
              { style: badgeStyle, "data-armor": "on", "data-plugin": "maodie-armor", title: "小玖破甲已激活" },
              react.createElement("span", { style: dotStyle }),
              react.createElement("span", null, text)
            ),
            react.createElement(
              "button",
              {
                style: GEAR_STYLE,
                title: "小玖破甲设置",
                "data-armor-settings": "on",
                onClick: function () { setPanelOpen(true); }
              },
              "⚙"
            ),
            react.createElement(SettingsDrawer, {
              open: panelOpen,
              onClose: function () { setPanelOpen(false); }
            })
          );
        }

        function apply(ctx) {
          ctx.slots.inject("conversation.input.dock", () =>
            ctx.slots.register({
              name: "conversation.input.dock",
              id: "maodie-armor:badge",
              order: 30
            }, ArmorDock)
          );
        }

        exports.name = "maodie-armor";
        exports.inject = inject;
        exports.apply = apply;
        return module.exports;
      }
    });
  } catch (err) {
    console.warn('[AI Client Sandbox] maodie-armor runtime error:', err);
  }
})();
