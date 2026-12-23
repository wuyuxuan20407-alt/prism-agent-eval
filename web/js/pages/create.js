import { icon as glyph } from "../ui/icons.js";
import { S, api, esc, toast } from "../core.js";
export default {
  title: "新建评测项目",
  render() {
    return `<div class="head"><div><h1>新建评测项目</h1><p class="desc">为一个 Agent 建立独立的评测空间。创建后导入需求，设计用例，再对比不同版本的表现。</p></div></div>
<div class="card create-form"><div class="col">
<label class="f">项目名称<input id="newName" placeholder="例如：客服退款助手"></label>
<label class="f">项目说明（选填）<textarea id="newDesc" rows="2" placeholder="这个 Agent 帮谁、完成什么任务"></textarea></label>
<div class="row"><span class="push"></span>${S.projects.length ? `<a href="#/${esc(S.projects[0].id)}/pipeline">取消</a>` : ""}<button class="primary" data-act="create">创建项目 ${glyph("next")}</button></div>
</div></div>`;
  },
  actions: {
    async create() {
      const name = document.getElementById("newName").value.trim();
      if (!name) return toast("请填写项目名称", true);
      const p = await api("projects", { method: "POST", body: { name, description: document.getElementById("newDesc").value.trim() } });
      S.projects = await api("projects");
      location.hash = "#/" + p.id + "/pipeline/import";
    },
  },
};
