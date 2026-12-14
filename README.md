# pi-subagents-lean (upstream 0.27.0)

<!-- token-benchmark:summary:start -->
> **Token 基准：Lean 276，上游 `@tintinweb/pi-subagents@0.27.0` 8,927 — 少 96.9%。**
<!-- token-benchmark:summary:end -->

**启动优化：**首次执行工作流时才加载执行器和宿主适配器。会话、工具和任务回报事件仍在启动时注册。 安装脚本仅修改扩展目录内校验通过的 @tintinweb/pi-subagents@0.27.0 入口。共享依赖、校验不符或禁用安装脚本时，保留上游行为。

[English](README.en.md)

给 [`@tintinweb/pi-subagents`](https://github.com/tintinweb/pi-subagents) 的一层轻量外壳。上游子代理引擎完整保留——发现、启动、后台执行、取结果、干预（steer）、生命周期处理都不动——只把所有代理操作压成一个紧凑的工具 schema。

## 上下文开销基准

<!-- token-benchmark:benchmark:start -->
只启用这个扩展时，它每轮模型可见的初始化贡献：

| 变体 | 工具与提示词贡献 | 合计 |
|---|---|---:|
| Lean `pi-subagents-lean@0.27.0` | `subagent` (276) | **276** |
| 上游 `@tintinweb/pi-subagents@0.27.0` | `Agent` (2,541) + `SubagentWorkflow` (6,020) + `get_subagent_result` (183) + `steer_subagent` (183) | **8,927** |

省 **8,651 token（96.9%）**。

测量条件：Pi 1.10.0，在同一进程内分别使用独立的临时工作目录和空配置。不含内置工具、技能、上下文文件、会话历史、用户消息、其他扩展、运行时 UI 与斜杠命令；含 `before_agent_start` 追加的内容。Token 是按 `ceil(字符数 / 4)` 的固定字符代理估算，不是供应商分词器账单值。
<!-- token-benchmark:benchmark:end -->

## 核心特性

- **完整上游运行时**：代理发现、启动、后台执行、结果获取、干预、生命周期处理全部原样保留。
- **统一工具入口**：`Agent`、`get_subagent_result`、`steer_subagent` 三个工具合并为一个 `subagent`。
- **高级选项按需取**：详细参数与 schema 留在 `help` 和 `input` 里，默认提示里不占地方。
- **可用代理名可见**：`subagent_type` 会给出扩展启动时捕获的已启用类型。改了代理定义或设置后需要重载扩展；如果上游描述格式无法识别，用 `help` 配合 `input: "run"` 查。

这个包不裁剪、不改写底层引擎，只压瘦暴露给模型的提示占用。

## 安装

```bash
pi install git:github.com/QUNIXNG/pi-subagents-lean
```

不要和其他 `pi-subagents` 外壳同时加载，否则同一个工具会注册两遍。

## 用法

模型只面对一个工具：

```text
subagent
```

支持的操作：`run`、`result`、`steer`、`workflow`、`help`。

```json
{
  "op": "run",
  "prompt": "找出缓存键的实现。",
  "description": "定位缓存键",
  "subagent_type": "Explore",
  "run_in_background": true
}
```

- `result` 配 `agent_id` 取已完成任务的输出。
- `steer` 配 `agent_id` 与 `message` 改正在跑的方向。
- `help` 查上游的高级参数。
- 省略 `op` 时只在无歧义的情况下推断：有 `prompt` 或 `subagent_type` 当 `run`；有 `agent_id` 当 `result`，若同时有 `message` 则当 `steer`。两种信号混在一起就交给校验去拒。
- `input` 传对象而不是 JSON 字符串时，会自动序列化。

## 注意：先检查你的代理定义

上游运行时会自动发现全局、工作区、项目目录下的内置与自定义代理。本仓库不打包你的私有代理、会话或记忆，但**有意保留**了这套发现机制。

装完之后：

1. 过一遍发现到的代理定义，确认每个 `model` 字段指向你环境里真实可用的模型；
2. 删掉不需要的代理类型；
3. 按自己的工作流调整提示词、工具与扩展白名单；
4. 检查重名：自定义代理与内置类型同名时，按发现优先级可能互相覆盖。

上游自带 `general-purpose`、`Explore`、`Plan` 三种类型；你的环境可能还会加载额外的自定义定义。

## 版本

上游运行时钉在 `@tintinweb/pi-subagents@0.27.0`，要求 Pi 1.1.0 或更新。

## 开发

```bash
npm ci
npm run check
```

### 升级上游

`@tintinweb/pi-subagents` 发新版后，一个脚本就能完成改钉版本、重测两边、改写本文档里的数字：

```bash
npm run sync-upstream                 # 只报告：版本、每个工具的 token、省下的量
npm run sync-upstream -- --to 0.24.0  # 装新版、重测、改写 package.json 与中英两份 README
```

它不跑任何 git 命令：提交、打 tag、发 Release 仍由人工完成。若脚本报 `lean should register exactly one subagent tool`，说明上游改了工具名，先去改 `index.ts` 里的名字查找。

## 许可

MIT。本项目包装的 [`@tintinweb/pi-subagents`](https://github.com/tintinweb/pi-subagents) 亦为 MIT。

## 上游与本仓库的关系

本仓库 fork 自 [kunkun9527/pi-subagents-lean](https://github.com/kunkun9527/pi-subagents-lean)，在其基础上跟随上游重新钉版本并更新仓库元数据（owner 改名）。外壳设计、测量方法与 `sync-upstream.mjs` 均出自上游作者。
