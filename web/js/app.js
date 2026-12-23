// Shell: routing, sidebar in loop order, delegated events.
import { S, hooks, api, esc, toast, save, flush, setPath, readInput, drawer, closeDrawer } from "./core.js";
import pipeline from "./pages/pipeline.js";
import report from "./pages/report.js";
import badcase from "./pages/badcase.js";
import versions from "./pages/versions.js";
import agents from "./pages/agents.js";
import settings from "./pages/settings.js";
import create from "./pages/create.js";

const PAGES = { pipeline, report, badcase, versions, agents, settings, new: create };
// Old addresses land on the matching pipeline stage.
const LEGACY = { overview: ["pipeline"], analysis: ["pipeline", "design"], flow: ["pipeline", "design"], design: ["pipeline", "design"], cases: ["pipeline", "design"], checks: ["pipeline", "design"], run: ["pipeline", "run"] };
const page = () => PAGES[S.route.page] || pipeline;
import { icon } from "./ui/icons.js";

function parse() {
  const [, pid, name, ...rest] = location.hash.split("/");
  const p = name ? decodeURIComponent(name) : "pipeline";
  const args = rest.map(decodeURIComponent);
  if (LEGACY[p]) {
    const [page, stage] = LEGACY[p];
    return { pid: pid ? decodeURIComponent(pid) : null, page, arg: stage || null, arg2: args[0] || null };
  }
  return { pid: pid ? decodeURIComponent(pid) : null, page: p, arg: args[0] || null, arg2: args[1] || null };
}
async function route() {
  await flush();
  closeDrawer();
  page().leave?.();
  const r = parse();
  try {
    if (!S.projects.length || r.pid === "new") S.projects = await api("projects");
    if (r.pid === "new") {
      S.route = { pid: "new", page: "new", arg: null };
      S.project = null;
      return render();
    }
    if (!r.pid || !S.projects.some((p) => p.id === r.pid)) {
      location.replace(S.projects.length ? "#/" + S.projects[0].id + "/pipeline" : "#/new");
      return;
    }
    if (!S.project || S.project.id !== r.pid || r.page === "pipeline") S.project = await api("projects/" + r.pid);
    S.route = r;
    render();
    window.scrollTo(0, 0);
  } catch (e) {
    document.getElementById("page").innerHTML = `<div class="empty"><h3>加载失败</h3><p>${esc(e.message)}</p><p>请确认棱镜服务正在运行。</p></div>`;
  }
}

function side() {
  const p = S.project,
    cur = S.route.page;
  const link = (name, label, status = "") =>
    `<a href="#/${p.id}/${name}" class="${cur === name ? "on" : ""}" ${cur === name ? 'aria-current="page"' : ""}>${icon(name)}<span>${esc(label)}</span>${status}</a>`;
  const pl = p?.pipeline || {};
  const running = p?.aiRunning || pl.run?.state === "running";
  const waiting = ["analyze", "cases", "checks", "report"].some((k) => pl[k]?.state === "review");
  const pipeStatus = running ? '<span class="st part">处理中</span>' : waiting ? '<span class="st wait" title="有一步等你确认">待确认</span>' : "";
  const open = (p?.ledger || []).filter((x) => x.status !== "已关闭").length;
  document.getElementById("side").innerHTML =
    `<div class="brand"><img src="/prism.svg" alt="">Prism <span>棱镜</span></div>
    <div class="projectPick">${icon("folder")}<select id="projectSelect" aria-label="切换项目">${p ? "" : '<option disabled selected>选择项目</option>'}${S.projects
      .map((x) => `<option value="${esc(x.id)}" ${p && x.id === p.id ? "selected" : ""}>${esc(x.name)}</option>`)
      .join("")}</select></div>` +
    (p
      ? `<nav><div class="label">评测工作台</div>${link("pipeline", "评测流水线", pipeStatus)}${link("report", "评测记录")}${link("badcase", "Bad Case 台账", open ? `<span class="st wait">${open}</span>` : "")}<div class="label">项目管理</div>${link("versions", "版本与留档")}${link("agents", "Agent 接入")}${link("settings", "项目设置")}</nav>`
      : "") +
    `<footer><div class="local">${icon("pc")}本地工作区<span class="push"></span><small>v1.0.0</small></div></footer>`;
}
function top() {
  const pg = page();
  document.body.classList.toggle("haspipe", S.route.page === "pipeline");
  document.body.dataset.page = S.route.page;
  document.title = pg.title + " · 棱镜 Prism";
  document.getElementById("top").innerHTML = `
    <button class="fold-nav" aria-label="切换侧栏" aria-controls="side" aria-expanded="${!document.body.classList.contains("collapsed")}" data-act="foldNav">${icon("panel")}</button>
    ${S.project ? `<span class="crumb">${esc(S.project.name)}</span>${icon("next")}` : ""}
    <b>${esc(pg.title)}</b><span class="push saved"></span>
    <button class="guide" data-act="guide" aria-label="使用指南">${icon("guide")}<span>使用指南</span></button>
    ${S.project ? `<a class="btn new-project" href="#/new">${icon("plus")}新建项目</a>` : ""}`;
}
function guide() {
  drawer("棱镜 Prism · 使用指南", `
    <div class="note">首次体验可以打开「请假助手（演示）」，在自动评测页选择「只用规则」。跳过模型判分的结果仅供调试。</div>
    <h2 class="gap">01　导入需求</h2><p>通过飞书链接、上传文件或粘贴文本导入 PRD。在项目设置中配置模型接口，在本地 .env 中填写密钥。确认允许发送文档后再开始 AI 拆解。</p>
    <h2 class="gap">02　设计用例</h2><p>按场景查看流程图，点击节点检查关联用例，逐条确认判分标准。</p>
    <h2 class="gap">03　自动评测</h2><p>选择 Agent 版本、每题运行次数和裁判。启动前核对评测集版本和预计调用次数。模型调用可能产生费用。</p>
    <h2 class="gap">04　报告与回流</h2><p>复核判分证据与上线门禁，在 Bad Case 台账中跟踪失败原因。修复 Agent 后可使用同一评测集再次验证。</p>`);
}
function body() {
  document.getElementById("page").innerHTML = page().render();
  page().mount?.();
}
export function render() {
  side();
  top();
  body();
}
hooks.render = render;
hooks.refresh = () => {
  const y = window.scrollY;
  // Keep the scroll position of the workbench columns across re-renders.
  const cols = [...document.querySelectorAll("[data-scroll]")].map((el) => [el.dataset.scroll, el.scrollTop]);
  body();
  side();
  for (const [k, t] of cols) {
    const el = document.querySelector(`[data-scroll="${k}"]`);
    if (el) el.scrollTop = t;
  }
  window.scrollTo(0, y);
};
function parts() {
  const pg = page();
  if (!pg.parts) return;
  document.querySelectorAll("[data-part]").forEach((el) => {
    const fn = pg.parts[el.dataset.part];
    if (fn) el.innerHTML = fn(el.dataset);
  });
}

document.addEventListener("click", async (ev) => {
  const el = ev.target.closest("[data-act]");
  if (!el || el.disabled) return;
  if (ev.target.closest("input,textarea,select") && !ev.target.matches("[data-act]")) return;
  const act = el.dataset.act;
  if (act === "foldNav") {
    el.setAttribute("aria-expanded", String(!document.body.classList.toggle("collapsed")));
    return;
  }
  if (act === "guide") return guide();
  if (act === "closeDrawer") return closeDrawer();
  const fn = page().actions?.[act];
  if (!fn) return;
  ev.preventDefault();
  try {
    await fn(el, ev);
  } catch (e) {
    if (!e.shown) toast(e.message, true);
  }
});
document.addEventListener("input", (ev) => {
  const el = ev.target;
  if (el.dataset.path && S.project) {
    let v;
    try {
      v = readInput(el);
      el.classList.remove("invalid");
    } catch {
      el.classList.add("invalid");
      return;
    }
    setPath(el.dataset.path, v);
    page().onInput?.(el);
    save(el.dataset.path.split(".")[0]);
  } else page().onInput?.(el, ev);
});
document.addEventListener("change", async (ev) => {
  const el = ev.target;
  if (el.id === "projectSelect") {
    location.hash = "#/" + el.value + "/overview";
    return;
  }
  if (page().onChange?.(el, ev) === true) return;
  if (el.dataset.path && (el.tagName === "SELECT" || el.type === "checkbox")) {
    await flush();
    hooks.refresh();
  } else if (el.dataset.path) {
    parts();
    side();
  }
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") closeDrawer();
});
window.addEventListener("hashchange", route);
route();
