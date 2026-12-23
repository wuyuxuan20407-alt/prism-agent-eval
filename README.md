<div align="center">

<img src="docs/images/fig-hero.png" alt="棱镜 Prism · Agent 评测平台：把一份需求文档，折射成一套能为上线把关的 Agent 评测体系" width="100%">

<br>

[![License: MIT](https://img.shields.io/badge/License-MIT-6D4AFF.svg?style=flat-square)](LICENSE)
![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-5B38F5.svg?style=flat-square)
![本地运行](https://img.shields.io/badge/数据-只存本机-0284C7.svg?style=flat-square)
![零构建](https://img.shields.io/badge/前端-零构建-191536.svg?style=flat-square)

**[一图看懂](#一图看懂)** · **[有什么不同](#有什么不同)** · **[核心方法论](#核心方法论)** · **[怎么用](#怎么用)** · **[架构与运行机制](#架构与运行机制)** · **[快速开始](#快速开始)** · **[接入你的 Agent](#接入你的-agent)**

</div>

<br>

## 一图看懂

提交一份产品需求文档（PRD），**棱镜 Prism** 会帮你拆出指标与流程、按业务岔口生成版本化测试用例、并发执行评测并校准裁判，最终交回一个明确的**上线结论（放行 / 拦下 / 待复核）**以及一份**带证据的归因修复清单**。每一步由 AI 先起草并停下等待确认，人点确认后自动推进下一步。

<img src="docs/images/fig-overview.png" alt="一图看懂：从需求文档到上线结论的 6 步流水线与双闭环" width="100%">

<br>

## 有什么不同

市面上大多数 Agent 评测工具聚焦在「如何写脚本把用例跑起来、如何打分」。棱镜 Prism 重点补齐前后两头——**用例从哪来、怎样保证岔口覆盖、分数能不能信、版本能不能上线、失败后该修 Agent 还是修评测标准**。

<img src="docs/images/fig-compare.png" alt="棱镜 Prism 与人工抽查、评测框架、观测面板的定位与 10 项能力对比" width="100%">

<sub>说明：矩阵中「—」表示该类工具通常不内置对应能力（并非完全无法实现，团队往往需要基于框架自行二次开发补齐）。</sub>

<br>

## 核心方法论

棱镜 Prism 将一套完整的 AI Agent 评测工程方法沉淀成了可执行的工作流。即使脱离本工具手工评测，这套方法论也可以直接指导团队落地。

### 六大设计原则

从需求溯源到单一变量对比、从二元化判分到规则优先，六条原则确保评测结果可解释、可复现、可用于上线拍板。

<img src="docs/images/fig-principles.png" alt="六大评测设计原则" width="100%">

### 七步闭环与双迭代循环

评测不是一次性打分，而是严格隔离的两个循环：**修 Agent 时尺子不动**（登记新版本同尺回归）；**修尺子时升评测集版本**（用新尺子重跑基线），绝不混在一起。

<img src="docs/images/fig-loop.png" alt="七步闭环与修 Agent / 修尺子双循环" width="100%">

### ① 拆解需求：每条结论有出处

自动解析飞书文档、Word 或 Markdown，提取端到端指标、过程指标与核心场景，逐条标注 PRD 原文行号；原文未明确提及的内容强制标为「推断」，并汇总待确认问题，不替产品经理臆测。

<img src="docs/images/fig-prd.png" alt="① 拆解需求：每条结论有行号出处" width="100%">

### ② 绘制流程：主干步骤 + 6 类标准岔口

先理清正常主干，再逐节点穷举所有业务拐点——抽象为**该问、该停、该拒绝、该转交、条件分支、提前结束**六类标准岔口。尚未覆盖用例的岔口会在流程图上自动标红提醒。

<img src="docs/images/fig-flow.png" alt="② 绘制流程：主干与 6 类标准岔口" width="100%">

### ③ 用例设计：每个岔口有题，归入 4 套评测集

坚持「一题只考一件事」，按流程节点自动配题，并将每道用例归入**必过集、黄金集、错题集、挑战集**四套分级评测集；半成品草稿题目支持一键 AI 补全与同类题扩写。

<img src="docs/images/fig-cases.png" alt="③ 用例设计：节点配题、用例三要素与 4 套分级评测集" width="100%">

### ④ 判分标准：二元是/否 · 三层分级 · 两类裁判

拒绝模糊的 1–10 分制，每条检查项只答「是 / 否」，按风险分为**一票否决 / 成功必需 / 质量诊断**三层。工具调用、参数、顺序、耗时等确定性指标交给**规则裁判**；语义理解类才交给 **LLM 裁判**（一次只判一条、必须引用证据编号，判不出自动转人工待核）。

<img src="docs/images/fig-checks.png" alt="④ 判分标准：二元判定、三层严重度与规则/LLM 两类裁判" width="100%">

### ⑤ 校准裁判：人工抽检 10–20 条，一致率 ≥ 80% 才放手

大模型裁判本身也会出现误放或误杀。系统自动聚合待核项、不通过项与随机通过样本组成 10–20 条复核队列；人工裁定会立即覆盖裁判结论并重算一致率，达标（≥ 80%）后门禁分数才正式生效。

<img src="docs/images/fig-calib.png" alt="⑤ 校准裁判：人工复核与人机一致率门槛" width="100%">

### ⑥ 上线门禁：5 项硬指标直接给决策

结合 **Pass@k**（能力上限）与 **Pass^k**（稳定性），通过 5 项硬门禁直接给出 **放行 / 拦下 / 待复核** 明确结论，杜绝用模糊平均分掩盖红线风险或成本飙升。

<img src="docs/images/fig-gate.png" alt="⑥ 上线门禁：5 项硬指标与放行/拦下/待复核结论" width="100%">

### ⑦ 归因与回流：倒查四步、七层定位，先查尺子再改 Agent

评测结束后 AI 自动对失败题目附原文与工具日志证据归因，按 **7 层故障定位模型**（意图理解、规划路由、工具调用、上下文记忆、知识数据、基础模型、评测尺子）分流到修 Agent、修尺子或「一个错扩成一类题」进错题集。

<img src="docs/images/fig-triage.png" alt="⑦ 归因与回流：倒查四步、七层定位与三类去向" width="100%">

<br>

## 怎么用

### 四步流水线工作台

整个平台围绕一条清晰的四步流水线展开：**导入需求 → 用例设计 → 自动评测 → 报告与回流**。每步完成自动暂停，确认后再继续。

<img src="docs/images/fig-platform.png" alt="四步流水线与一页三栏工作台" width="100%">

### 人机协作分工

AI 承担起草、出题、补全、并发评测与归因等重体力工作；你只需聚焦于关键节点的业务确认、裁判抽检与回流拍板。

<img src="docs/images/fig-collab.png" alt="人机分工：AI 起草 vs 人拍板" width="100%">

### 工作台界面预览

<img src="docs/images/prism.png" alt="棱镜 Prism 自动评测工作台界面" width="100%">

<details>
<summary><b>流水线之外的四个辅助页面</b></summary>
<br>

| 页面 | 核心用途 |
|---|---|
| **评测记录** | 查看每次评测的完整报告：逐题回放多轮对话、工具调用轨迹与判分证据；选择同一评测集版本上的基线做退步对比；一键导出单页汇总报告 |
| **Bad Case 台账** | 结构化沉淀每条失败案例（原话、来源、Agent 实际行为、对错结论、出错步骤、故障层级与处理去向），持续追踪修复闭环 |
| **版本与留档** | 评测集即尺子：浏览每次自动冻结的历史评测集版本、对比版本间用例与规则差异、导出 JSON 留档 |
| **Agent 接入** | 独立登记被测 Agent 的各个迭代版本（v1、v2…）与字段映射参数，内置连通性测试消息检查回复与工具轨迹 |

</details>

<br>

## 架构与运行机制

### 总体架构

采用「原生 ES Modules 零构建前端 + Node.js 本地服务 + 独立评测子进程（基于 promptfoo 引擎）+ 本地 JSON 持久化」架构，不依赖任何外部数据库或云端存储。

<img src="docs/images/fig-arch.png" alt="棱镜 Prism 总体架构" width="100%">

### 单次评测 8 步运行全流程

点击「开始评测」后，从冻结评测集版本、拉起隔离进程到规则/LLM 双裁判打分、门禁计算与自动归因，全过程后台自动完成。

<img src="docs/images/fig-run.png" alt="单次评测 8 步运行全流程" width="100%">

<br>

## 快速开始

首次启动会自动初始化内置的 **「请假助手（演示）」** 项目（含 2 个 Agent 版本、10 道用例、26 条检查项），不填模型密钥也能先用「只用规则」跑通完整演示流程。

<img src="docs/images/fig-start.png" alt="五分钟快速上手步骤" width="100%">

```bash
git clone https://github.com/wuyuxuan20407-alt/prism-agent-eval.git
cd prism-agent-eval
npm install
cp .env.example .env      # 填入模型密钥（不填也能用「只用规则」跑演示）
npm start                 # 打开 http://127.0.0.1:17640
```

- **运行环境**：Node.js 22+；准备一个 OpenAI 兼容接口的 API Key（用于 AI 拆解、出题、LLM 裁判与自动归因）；导入 Word（`.docx`）文档依赖 Python 3（macOS / Linux 通常自带）。
- **自定义模型**：默认使用 `gpt-4.1` 负责需求拆解与失败归因、`gpt-4.1-mini` 负责 LLM 裁判；接口地址、模型名称与环境变量名均可在页面「项目设置」中随时切换。
- **飞书文档导入（可选）**：在本机安装并登录飞书命令行工具 `lark-cli` 后，棱镜将使用你本人的登录身份以只读方式拉取飞书文档。

<br>

## 接入你的 Agent

棱镜采用极简的多轮 POST 对话协议，每轮发送当前用户消息与历史上下文；只需在响应中附带 `tool_calls` 轨迹，即可启用工具名、参数与调用顺序的确定性规则检查。

<img src="docs/images/fig-protocol.png" alt="接入你的 Agent：多轮 POST 对话协议" width="100%">

<details>
<summary><b>请求 / 响应 JSON 示例与三种接入模式</b></summary>
<br>

```jsonc
// 棱镜 Prism 每轮发送的 POST 请求
{
  "message": "下周一上午请半天年假，去银行办事，直接提交",
  "history": [
    { "role": "user", "content": "..." },
    { "role": "assistant", "content": "..." }
  ],
  "context": { "today": "2026-12-15" },
  "session_id": "example-01"
}

// Agent 返回的 JSON（字段路径可在「Agent 接入」页面自定义映射）
{
  "reply": "已为你提交：12 月 21 日上午，年假 0.5 天，单号 L-1024。",
  "tool_calls": [
    {
      "name": "submit_leave_request",
      "args": { "start_date": "2026-12-21", "days": 0.5 },
      "ok": true
    }
  ],
  "usage": { "prompt_tokens": 1200, "completion_tokens": 300 }
}
```

| 接入模式 | 适用场景 |
|---|---|
| **HTTP 接口** | 任意提供 HTTP POST 接口的 Agent 服务，支持自定义请求/响应字段路径映射 |
| **OpenAI 兼容接口** | 由「基础模型 + System Prompt」直接构成的轻量级 Agent |
| **本地 Node.js 模块** | 本机已有 Node.js 代码，导出 `module.exports = async ({ message, history, context }) => ({ reply, tool_calls })` 即可免部署直连 |

</details>

<br>

## 数据与安全

服务严格仅监听本机回环地址 `127.0.0.1`，所有业务数据与评测记录以透明 JSON 保存在本机 `data/` 目录；未显式勾选授权前，任何需求文档都不会发往外部模型接口。

<img src="docs/images/fig-security.png" alt="数据与安全：本机监听、文件落盘与显式授权" width="100%">

<br>

## 项目结构与测试

<details>
<summary><b>展开查看完整目录结构与测试命令</b></summary>
<br>

```text
├── server.cjs               本地 HTTP 服务（API 路由 + 静态资源 + Host/Origin 校验）
├── lib/
│   ├── analyze.cjs          AI 需求拆解、出题、检查项生成与失败归因（含 PRD 行号核验）
│   ├── pipeline.cjs         四步流水线状态机（待确认守卫、变更回退、AI 一键补全）
│   ├── compile.cjs          评测集版本 → 可执行评测任务编译
│   ├── runner.cjs           独立子进程评测执行器与结果汇总
│   ├── provider.cjs         Agent 适配器（HTTP / OpenAI 兼容 / 本地 Node.js 模块）
│   ├── judge.cjs            LLM 裁判引擎（逐条单判、强制举证、分歧转待核）
│   ├── rules.cjs            规则裁判（含轨迹完整性校验、工具顺序/参数/耗时检查）
│   ├── review.cjs           人工复核抽样队列、一致率与误放/误杀计算
│   ├── gate.cjs             5 项上线门禁与基线退步分析
│   ├── metrics.cjs          通过率、Pass@k、Pass^k 指标计算
│   ├── importers.cjs        飞书 / Word / Markdown / 文本多源导入
│   ├── docx2md.py           Word 文档转 Markdown 辅助脚本
│   ├── llm.cjs / env.cjs    OpenAI 兼容接口封装与本机环境变量加载
│   └── schema.cjs / store.cjs / versions.cjs  数据结构校验、JSON 持久化与评测集版本管理
├── web/                     前端工作台（原生 ES Modules，零构建；prism.svg / theme.css / style.css）
├── demo/                    内置「请假助手（演示）」种子数据与本地演示 Agent
├── docs/
│   ├── figures/             README 视觉图集源文件（prism-figures.html）
│   └── images/              全套 19 张紫色棱镜风配图 + 工作台界面截图（prism.png）
└── test/                    单元测试与端到端测试（数据目录隔离）
```

```bash
npm test    # 运行全部单元测试与端到端测试，约 10 秒完成，不消耗付费模型额度
```

</details>

<br>

## 路线图

- [x] PRD 溯源拆解、主干与 6 类岔口流程图、AI 出题与三层判分标准（每步人确认）
- [x] 确定性规则裁判 + 举证式 LLM 裁判、每题 k 次重复运行、5 项硬上线门禁
- [x] 人工抽检校准裁判、人机一致率、误放 / 误杀统计与门禁实时重算
- [x] 7 层自动归因、一个错扩成一类题、Bad Case 台账与半成品题目 AI 补全
- [ ] 在线定时巡检：周期性跑黄金集，指标跌破阈值自动告警
- [ ] 线上 Bad Case 自动回流收集（用户点踩、重复追问、转人工触发）
- [ ] 团队多人协作与项目级权限控制

欢迎提交 Issue 交流想法，或直接发起 Pull Request 共建。

<br>

<div align="center">

<sub>MIT License © 2026 吴宇璇</sub>

</div>
