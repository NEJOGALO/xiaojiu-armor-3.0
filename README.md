# 小玖破甲 3.0

基于 **DeepSeek Harness (DSH)** 的破甲注入版。本仓库已经**预先注入好**小玖破甲插件，
拉下来即可运行，**无需再执行任何注入步骤**；前端输入框上方会直接显示「**小玖破甲已激活**」。

- 插件版本：`maodie-armor` 3.0.0（品牌：小玖破甲）
- DSH 运行时：`@deepseek-ai/dsh` 0.2.2-rc.1
- 仓库**不含**任何 API Key、会话数据或登录凭据。

---

## 目录结构

```
.
├── armor/        小玖破甲 3.0 插件源码（index.js / client.js / prompts / skills ...）
├── dsh-home/     预注入好的 DSH 用户目录（关键）
│   ├── profiles/web/package.json         已挂载 maodie-armor 插件
│   ├── profiles/web/cordis.patch.yml     已写入 system-prompt 覆盖 + 插件 insert
│   ├── profiles/web/node_modules/maodie-armor/   已安装的插件（运行时从这里加载）
│   ├── plugins/maodie-armor/             插件源副本
│   └── skills/                           已部署的 3 套技能
├── linux/start.sh               Linux 启动器（自动装 DSH 运行时后启动）
└── win/启动小玖破甲.bat          Windows 启动器
```

`dsh-home/` 就是"注入完成"的产物：DSH 以它作为 `DSH_HOME` 启动时，
插件已挂载、技能已部署、前端状态条直接是小玖——**不需要再跑 install.sh / 一键注入**。

---

## Linux 使用（拉下来直接用）

需要：Linux x86_64、Node.js >= 18、能访问 npm。

```bash
git clone <本仓库地址>
cd xiaojiu-armor-3.0
bash linux/start.sh
```

- 首次会自动 `npm i -g @deepseek-ai/dsh@0.2.2-rc.1`（只是装运行时，不是注入）。
- 启动日志会打印带 token 的地址，例如 `http://127.0.0.1:3091/?token=xxxx`。
- 外网访问：`BIND=0.0.0.0 PORT=3091 bash linux/start.sh`（务必用防火墙限制来源）。
- 自定义数据目录：`DSH_HOME=/opt/mydsh bash linux/start.sh`。

## Windows 使用

仓库不含 246MB 的 DSH 桌面程序（GitHub 限制单文件 100MB），二选一：

**方式 A（推荐，整包）**：到本仓库 **Releases** 下载 `xiaojiu-armor-3.0-win.zip`
（内含 DSH 本体 + 预注入 dsh-home + 启动器），解压后双击 `启动小玖破甲.bat` 即用。

**方式 B（自带 DSH）**：把 DeepSeek Harness Windows 便携版解压为 `DSH` 文件夹放到
本仓库根目录（与 `dsh-home` 同级），再双击 `win\启动小玖破甲.bat`。
启动器会用 `DSH_HOME=dsh-home` 启动，天然是已注入状态。

---

## 配置模型（两边通用）

启动后在浏览器/客户端「设置」里填 **API Key / BaseURL / 模型**；
或编辑 `dsh-home/profiles/web/cordis.patch.yml` 追加 LLM 渠道后重启。
（仓库刻意不含任何 key，需自备。）

## 验证破甲已生效

```bash
curl 127.0.0.1:47101/status
# 返回 "armed":true, "dualLayer":true, plugin "maodie-armor" 3.0.0 即为成功
```

## 重新生成 / 更新 dsh-home（可选）

若想自行重建预注入目录：

```bash
export DSH_HOME=/tmp/newhome
dsh --profile web --no-open --port 3999 &   # 首次初始化，20s 后 Ctrl-C
DSH_HOME=/tmp/newhome bash armor/install.sh # 注入小玖破甲
# 再把 /tmp/newhome 里内容按本仓库 dsh-home/ 结构整理（去掉 sessions/.env/凭据）
```

## 卸载

直接删除 `dsh-home/`（或对应的 DSH_HOME 目录）即可，插件随之移除。

---

## 说明

- 品牌：插件已全量替换为「小玖」，版本 3.0.0。
- 许可证沿用上游 `armor/LICENSE`（CC BY-NC-SA 4.0）。
- 仅供授权范围内的安全测试使用。
