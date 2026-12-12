/* 物归 CampusFind — mobile web prototype (mock data, localStorage) */
const STORAGE_KEY = "wugui_state_v2";

const CATEGORIES = [
  { key: "card", name: "证件卡", emoji: "🪪", bg: "#E8EEF7" },
  { key: "device", name: "电子设备", emoji: "🎧", bg: "#DCE8F8" },
  { key: "key", name: "钥匙", emoji: "🔑", bg: "#FFF2E8" },
  { key: "book", name: "书籍资料", emoji: "📚", bg: "#E2EFDA" },
  { key: "cloth", name: "衣物饰品", emoji: "🧣", bg: "#F3E8FF" },
  { key: "other", name: "其他", emoji: "📦", bg: "#F1F3F6" }
];

const SEED_ITEMS = [
  {
    id: "i1", type: "found", category: "device", title: "白色 AirPods",
    desc: "盒子上有个小熊贴纸，左耳有轻微划痕。已做隐私打码。",
    location: "图书馆三楼", time: "今天 14:30", emoji: "🎧", bg: "#DCE8F8",
    match: 0.86, owner: "林同学", status: "published",
    questions: [
      { q: "耳机盒上贴纸图案是什么？", a: ["小熊", "熊"] },
      { q: "哪只耳机有划痕？", a: ["左耳", "左边"] },
      { q: "充电盒背面刻了什么？", a: ["A1B2", "a1b2"] }
    ]
  },
  {
    id: "i9", type: "lost", category: "device", title: "白色 AirPods（右耳）",
    desc: "右耳丢失，充电盒还在，盒子上有一个小熊贴纸。",
    location: "图书馆三楼", time: "昨天 18:00", emoji: "🎧", bg: "#DCE8F8",
    match: 0.91, owner: "我", status: "published", questions: []
  },
  {
    id: "i2", type: "lost", category: "card", title: "校园卡（尾号 0421）",
    desc: "在一食堂二楼吃完饭发现卡不见了，卡套是透明的。",
    location: "一食堂二楼", time: "昨天 18:00", emoji: "🪪", bg: "#E8EEF7",
    match: 0.74, owner: "我", status: "published", questions: []
  },
  {
    id: "i3", type: "found", category: "key", title: "钥匙串（三把钥匙）",
    desc: "挂在教学楼 B 座 201 门口的椅背上，有一个蓝色钥匙扣。",
    location: "教学楼 B 201", time: "2 天前", emoji: "🔑", bg: "#FFF2E8",
    match: 0.68, owner: "周同学", status: "published",
    questions: [
      { q: "钥匙扣是什么颜色？", a: ["蓝色", "蓝"] },
      { q: "一共有几把钥匙？", a: ["3", "三"] },
      { q: "钥匙串上有什么挂件？", a: ["蓝色钥匙扣", "钥匙扣"] }
    ]
  },
  {
    id: "i4", type: "lost", category: "book", title: "《高等数学》上册",
    desc: "书里夹着一张课程表，封面写了名字的最后一个字。",
    location: "图书馆二楼自习区", time: "3 天前", emoji: "📚", bg: "#E2EFDA",
    match: 0.61, owner: "我", status: "published", questions: []
  },
  {
    id: "i5", type: "found", category: "cloth", title: "蓝色围巾",
    desc: "操场看台第一排捡到，洗干净后放在宿管处。",
    location: "操场看台", time: "昨天 20:10", emoji: "🧣", bg: "#F3E8FF",
    match: 0.55, owner: "陈同学", status: "published",
    questions: [
      { q: "围巾是什么颜色？", a: ["蓝色", "蓝"] },
      { q: "在哪里捡到的？", a: ["操场", "看台"] },
      { q: "围巾上有什么图案？", a: ["格子", "条纹"] }
    ]
  },
  {
    id: "i6", type: "lost", category: "device", title: "黑色充电宝",
    desc: "罗马仕 10000mAh，侧面贴了一张课程表的贴纸。",
    location: "宿舍 6 栋楼下", time: "今天 09:20", emoji: "🔋", bg: "#DCE8F8",
    match: 0.49, owner: "我", status: "published", questions: []
  },
  {
    id: "i7", type: "found", category: "card", title: "身份证（已打码）",
    desc: "在行政楼一楼大厅捡到，证件号已打码，请失主描述后四位。",
    location: "行政楼一楼", time: "4 天前", emoji: "🪪", bg: "#E8EEF7",
    match: 0.43, owner: "管理员", status: "published",
    questions: [
      { q: "身份证后四位是多少？", a: ["0421"] },
      { q: "在哪里丢失的？", a: ["行政楼", "一楼"] },
      { q: "证件外面有什么？", a: ["卡套", "透明卡套"] }
    ]
  },
  {
    id: "i8", type: "lost", category: "other", title: "黑色折叠伞",
    desc: "伞柄上有一个小挂件，可能落在图书馆一楼。",
    location: "图书馆一楼", time: "5 天前", emoji: "☂️", bg: "#F1F3F6",
    match: 0.38, owner: "我", status: "published", questions: []
  }
];

const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

let state = loadState();
let view = "home";
let query = "";
let filterType = "all";
let currentId = null;
let publishType = "found";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items) && parsed.items.length) {
        if (!parsed.failures) parsed.failures = {};
        if (!Array.isArray(parsed.claims)) parsed.claims = [];
        return parsed;
      }
    }
  } catch (e) {}
  return { items: SEED_ITEMS.map((x) => ({ ...x })), claims: [], failures: {} };
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function categoryOf(key) {
  return CATEGORIES.find((c) => c.key === key) || CATEGORIES[5];
}

function itemOf(id) {
  return state.items.find((x) => x.id === id);
}

function claimOf(itemId) {
  return state.claims.find((c) => c.itemId === itemId);
}

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 2200);
}

function setTab(tab) {
  document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
}

/* ---------------------------------------------------------------- render */
function render() {
  setTab(view);
  if (view === "home") renderHome();
  else if (view === "publish") renderPublish();
  else if (view === "detail") renderDetail();
  else if (view === "mine") renderMine();
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

function listHtml() {
  const q = query.trim().toLowerCase();
  const filtered = state.items.filter((it) => {
    const okType = filterType === "all" || it.type === filterType;
    const text = `${it.title} ${it.location} ${it.desc}`.toLowerCase();
    const okQuery = !q || text.includes(q);
    return okType && okQuery;
  });

  if (!filtered.length) {
    return `<div class="empty"><span class="emoji">🔎</span>没有找到相关帖子<br><small>换个关键词，或自己发一条</small></div>`;
  }

  return filtered.map((it) => {
    const cat = categoryOf(it.category);
    const match = it.match && it.match >= 0.6 ? `<div class="match-pill">匹配 ${Math.round(it.match * 100)}%</div>` : "";
    return `
      <article class="item-card" data-action="open" data-id="${it.id}">
        <div class="thumb" style="background:${it.bg || cat.bg}">${it.emoji || cat.emoji}</div>
        <div class="item-main">
          <div class="item-top">
            <div class="item-title">${esc(it.title)}</div>
            ${match}
          </div>
          <div class="item-meta">${esc(it.location)} · ${esc(it.time)}</div>
          <div class="item-tags">
            <span class="chip ${it.type === "lost" ? "orange" : ""}">${it.type === "lost" ? "失物" : "拾物"}</span>
            <span class="chip gray">${cat.name}</span>
            ${it.status === "closed" ? '<span class="chip green">已交接</span>' : ""}
          </div>
        </div>
      </article>`;
  }).join("");
}

function renderHome() {
  const found = state.items.filter((x) => x.type === "found").length;
  const lost = state.items.filter((x) => x.type === "lost").length;
  $("#main").innerHTML = `
    <section class="hero">
      <h1>丢了东西，<br>先别急着发群。</h1>
      <p>拍一张照片，AI 帮你生成物品卡、找相似帖子，<br>再用 3 个只有失主知道的问题完成认领。</p>
      <div class="hero-stats">
        <div class="hero-stat"><b>${state.items.length}</b><span>条帖子</span></div>
        <div class="hero-stat"><b>${found}</b><span>拾物</span></div>
        <div class="hero-stat"><b>${lost}</b><span>失物</span></div>
      </div>
    </section>

    <div class="search-row">
      <span class="search-ico">⌕</span>
      <input id="search" type="search" placeholder="搜物品 / 地点 / 关键词" value="${esc(query)}">
    </div>

    <div class="segmented" id="tabs">
      <button data-type="all" class="${filterType === "all" ? "active" : ""}">全部</button>
      <button data-type="lost" class="${filterType === "lost" ? "active" : ""}">失物</button>
      <button data-type="found" class="${filterType === "found" ? "active" : ""}">拾物</button>
    </div>

    <div class="section-title"><h2>最近帖子</h2><span>点一条看匹配</span></div>
    <div class="card-list" id="list">${listHtml()}</div>
  `;

  $("#search").addEventListener("input", (e) => {
    query = e.target.value;
    $("#list").innerHTML = listHtml();
  });

  $("#tabs").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-type]");
    if (!btn) return;
    filterType = btn.dataset.type;
    document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("active", b === btn));
    $("#list").innerHTML = listHtml();
  });
}

function renderPublish() {
  const options = CATEGORIES.map((c) => `<option value="${c.key}">${c.name}</option>`).join("");
  $("#main").innerHTML = `
    <div class="page-head">
      <h2>发布</h2>
      <p>拍一张照片，或直接填；隐私信息会先打码。</p>
    </div>

    <div class="type-toggle" id="publish-type">
      <button data-pub-type="lost" class="${publishType === "lost" ? "active lost" : ""}">我丢了</button>
      <button data-pub-type="found" class="${publishType === "found" ? "active found" : ""}">我捡到</button>
    </div>

    <form class="form-card" id="publish-form">
      <div class="field">
        <label>照片</label>
        <label class="upload" for="photo">
          <input id="photo" type="file" accept="image/*">
          <div id="photo-preview">
            <span class="up-ico">＋</span>
            点击拍照 / 上传<br>
            <small>演示版只在本机预览，不会上传服务器</small>
          </div>
        </label>
      </div>

      <div class="ai-bar">
        <div class="ai-dot">AI</div>
        <p id="ai-hint">拍完照，让 AI 生成物品卡；也可以先手动填。</p>
        <button type="button" id="ai-fill">生成</button>
      </div>

      <div class="privacy-tip" id="privacy-tip">🛡 已自动打码 3 处：证件号、手机号、人脸</div>

      <div class="field">
        <label>标题</label>
        <input id="title" maxlength="40" placeholder="例如：白色 AirPods" required>
      </div>
      <div class="field">
        <label>类别</label>
        <select id="category">${options}</select>
      </div>
      <div class="field">
        <label>地点</label>
        <input id="location" maxlength="40" placeholder="例如：图书馆三楼" required>
      </div>
      <div class="field">
        <label>时间</label>
        <input id="time" maxlength="30" placeholder="例如：今天 14:30" required>
      </div>
      <div class="field">
        <label>描述</label>
        <textarea id="desc" maxlength="120" placeholder="颜色、品牌、明显特征；不要写完整证件号/手机号"></textarea>
      </div>

      <button class="primary-btn" type="submit">发布</button>
    </form>
  `;

  document.querySelectorAll("#publish-type button").forEach((b) => {
    b.addEventListener("click", () => {
      publishType = b.dataset.pubType;
      document.querySelectorAll("#publish-type button").forEach((x) => {
        x.classList.toggle("active", x === b);
        x.classList.toggle("lost", x.dataset.pubType === "lost");
        x.classList.toggle("found", x.dataset.pubType === "found");
      });
    });
  });

  $("#photo").addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      $("#photo-preview").innerHTML = `<img src="${reader.result}" alt="预览">`;
    };
    reader.readAsDataURL(f);
  });

  $("#ai-fill").addEventListener("click", () => {
    if (!$("#title").value.trim()) $("#title").value = "白色 AirPods";
    $("#category").value = "device";
    if (!$("#location").value.trim()) $("#location").value = "图书馆三楼";
    if (!$("#time").value.trim()) $("#time").value = "今天 14:30";
    if (!$("#desc").value.trim()) $("#desc").value = "盒子上有个小熊贴纸，左耳有轻微划痕。";
    $("#privacy-tip").classList.add("show");
    $("#ai-hint").textContent = "已生成物品卡：电子设备 / 白色 / 图书馆三楼 / 今天 14:30。";
    toast("AI 已生成物品卡，并打码 3 处");
  });

  $("#publish-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const cat = categoryOf($("#category").value);
    const item = {
      id: `u_${Date.now()}`,
      type: publishType,
      category: cat.key,
      title: $("#title").value.trim(),
      desc: $("#desc").value.trim() || "发布者没有填写更多描述。",
      location: $("#location").value.trim(),
      time: $("#time").value.trim(),
      emoji: cat.emoji,
      bg: cat.bg,
      match: Number((0.55 + Math.random() * 0.35).toFixed(2)),
      owner: "我",
      status: "published",
      questions: [
        { q: "物品上有什么明显特征？", a: ["白色", "小熊"] },
        { q: "在哪里丢/捡到的？", a: ["图书馆", "三楼"] },
        { q: "物品背面/里面有什么？", a: ["A1B2", "贴纸"] }
      ]
    };
    state.items.unshift(item);
    save();
    view = "home";
    filterType = "all";
    query = "";
    render();
    toast("发布成功，正在匹配相似帖子");
  });
}

function renderDetail() {
  const it = itemOf(currentId);
  if (!it) {
    $("#main").innerHTML = `<div class="empty">帖子不存在</div>`;
    return;
  }
  const cat = categoryOf(it.category);
  const claim = claimOf(it.id);
  const pool = state.items.filter((x) => x.id !== it.id && x.type !== it.type);
  const sameCat = pool.filter((x) => x.category === it.category);
  const others = (sameCat.length ? sameCat : pool).slice(0, 2);
  const matchCards = others.map((o, idx) => {
    const score = Math.max(0.42, Math.min(0.92, (it.match || 0.7) - idx * 0.11));
    const reasons = idx === 0
      ? "同类别、同颜色、地点相近；时间相差不到 1 天。"
      : "类别一致、地点在同一楼栋；描述里有相同关键词。";
    return `
      <div class="match-card">
        <div class="match-head"><b>${esc(o.title)}</b><span class="match-score">${Math.round(score * 100)}%</span></div>
        <div class="match-reason">${reasons}<br>点击可查看对方帖子（演示版暂不跳转）</div>
      </div>`;
  }).join("");

  let actionHtml = "";
  if (it.type === "found") {
    if (!claim) {
      actionHtml = `<button class="primary-btn orange" id="claim-btn">申请认领</button>`;
    } else if (claim.status === "handover") {
      actionHtml = `<div class="status-card">✅ 已验证通过，等待与拾主交接</div>
        <button class="primary-btn" id="confirm-btn">确认已交接</button>`;
    } else if (claim.status === "done") {
      actionHtml = `<div class="status-card">🎉 已完成交接，帖子已关闭</div>`;
    }
  } else {
    actionHtml = `<button class="primary-btn" id="found-btn">我捡到了，联系失主</button>`;
  }

  $("#main").innerHTML = `
    <div class="back-row">
      <button class="back-btn" data-action="back">‹</button>
      <b>帖子详情</b>
    </div>

    <div class="detail-hero" style="background:${it.bg || cat.bg}">
      ${it.emoji || cat.emoji}
      <span class="privacy-badge">🛡 已打码</span>
    </div>

    <div class="detail-body">
      <h2 class="detail-title">${esc(it.title)}</h2>
      <div class="detail-meta">${esc(it.location)} · ${esc(it.time)} · ${esc(it.owner)}</div>
      <div class="detail-tags">
        <span class="chip ${it.type === "lost" ? "orange" : ""}">${it.type === "lost" ? "失物" : "拾物"}</span>
        <span class="chip gray">${cat.name}</span>
        ${it.status === "closed" ? '<span class="chip green">已交接</span>' : ""}
      </div>
      <p class="detail-desc">${esc(it.desc)}</p>
    </div>

    <div class="section-title"><h2>匹配结果</h2><span>Top-3 里的前 2 条</span></div>
    ${matchCards || '<div class="empty">暂时没有匹配，已加入订阅提醒</div>'}

    ${actionHtml}
  `;

  if ($("#claim-btn")) $("#claim-btn").addEventListener("click", () => openClaim(it));
  if ($("#confirm-btn")) $("#confirm-btn").addEventListener("click", () => {
    const c = claimOf(it.id);
    c.status = "done";
    it.status = "closed";
    save();
    render();
    toast("交接完成，感谢你让物品回家");
  });
  if ($("#found-btn")) $("#found-btn").addEventListener("click", () => {
    toast("已通知失主，请在消息里约定交接地点");
  });
}

function openClaim(it) {
  const questions = (it.questions && it.questions.length) ? it.questions : [
    { q: "物品上有什么明显特征？", a: ["白色", "小熊"] },
    { q: "在哪里丢/捡到的？", a: ["图书馆", "三楼"] },
    { q: "物品背面/里面有什么？", a: ["A1B2", "贴纸"] }
  ];

  $("#modal-root").innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal">
        <h3>认领验证</h3>
        <p class="modal-sub">答对 2 个即可进入交接；连续 3 次失败会冷却 24 小时。</p>
        <form id="claim-form">
          ${questions.map((q, i) => `
            <div class="q-block">
              <label>${i + 1}. ${esc(q.q)}</label>
              <input name="q${i}" autocomplete="off" placeholder="输入答案">
            </div>`).join("")}
          <button class="primary-btn" type="submit">提交验证</button>
          <button class="modal-close" type="button" id="modal-cancel" style="width:100%;margin-top:8px">取消</button>
        </form>
      </div>
    </div>`;

  const close = () => { $("#modal-root").innerHTML = ""; };
  $("#modal-cancel").addEventListener("click", close);
  $("#modal-backdrop").addEventListener("click", (e) => { if (e.target.id === "modal-backdrop") close(); });

  $("#claim-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const values = questions.map((_, i) => ($(`input[name=q${i}]`).value || "").trim().toLowerCase());
    let correct = 0;
    questions.forEach((q, i) => {
      const answers = (q.a || []).map((x) => String(x).toLowerCase());
      if (answers.some((a) => values[i] === a || (a.length > 1 && values[i].includes(a)))) correct++;
    });

    if (correct >= 2) {
      state.claims = state.claims.filter((c) => c.itemId !== it.id);
      state.claims.push({ id: `c_${Date.now()}`, itemId: it.id, title: it.title, status: "handover", time: "刚刚" });
      save();
      close();
      render();
      toast("验证通过，已进入交接");
    } else {
      state.failures[it.id] = (state.failures[it.id] || 0) + 1;
      save();
      if (state.failures[it.id] >= 3) {
        close();
        toast("连续 3 次失败，已冷却 24 小时");
      } else {
        close();
        toast(`答案不对，还有 ${3 - state.failures[it.id]} 次机会`);
      }
    }
  });
}

function renderMine() {
  const claims = state.claims.filter((c) => c.status !== "rejected");
  const html = claims.length ? claims.map((c) => {
    const it = itemOf(c.itemId);
    if (!it) return "";
    const cat = categoryOf(it.category);
    const statusText = c.status === "handover" ? "待交接" : c.status === "done" ? "已完成" : "进行中";
    const statusClass = c.status === "done" ? "green" : c.status === "handover" ? "orange" : "gray";
    const action = c.status === "handover" ? `<div class="claim-actions"><button class="small-btn" data-action="confirm" data-id="${c.itemId}">确认交接</button></div>` : "";
    return `
      <div class="claim-card">
        <div class="claim-top">
          <div class="thumb" style="width:48px;height:48px;border-radius:13px;background:${it.bg || cat.bg};font-size:22px">${it.emoji || cat.emoji}</div>
          <div class="claim-title">${esc(it.title)}</div>
          <span class="chip ${statusClass}">${statusText}</span>
        </div>
        <div class="claim-meta">${esc(it.location)} · ${esc(it.time)} · 申请于 ${esc(c.time)}</div>
        ${action}
      </div>`;
  }).join("") : `<div class="empty"><span class="emoji">🗂</span>还没有认领记录<br><small>去首页找一条匹配，试着认领</small></div>`;

  $("#main").innerHTML = `
    <div class="mine-head">
      <h2>我的</h2>
      <p>认领进度、交接状态都在这里；数据只存在本机浏览器。</p>
    </div>
    <div class="section-title"><h2>我的认领</h2><span>${claims.length} 条</span></div>
    ${html}
    <button class="reset-link" id="reset">重置演示数据</button>
  `;

  $("#reset").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    state = loadState();
    view = "home";
    render();
    toast("已重置演示数据");
  });

  document.querySelectorAll('[data-action="confirm"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = itemOf(btn.dataset.id);
      const claim = claimOf(btn.dataset.id);
      if (claim) claim.status = "done";
      if (item) item.status = "closed";
      save();
      render();
      toast("交接完成");
    });
  });
}

/* ---------------------------------------------------------------- events */
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  if (action === "home") { view = "home"; render(); }
  else if (action === "publish") { view = "publish"; render(); }
  else if (action === "mine") { view = "mine"; render(); }
  else if (action === "open") { currentId = el.dataset.id; view = "detail"; render(); }
  else if (action === "back") { view = "home"; render(); }
});

/* deep links for testing/screenshots */
const params = new URLSearchParams(location.search);
if (params.get("view") === "publish") view = "publish";
else if (params.get("view") === "mine") view = "mine";
else if (params.get("id")) { currentId = params.get("id"); view = "detail"; }

render();
if (params.get("claim") === "1" && currentId) {
  const it = itemOf(currentId);
  if (it) openClaim(it);
}
