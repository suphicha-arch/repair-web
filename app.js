// Repair system: custom username/password_hash authentication through secure Supabase RPC.
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
const STATUS = ["รอดำเนินการ", "กำลังซ่อม", "รออะไหล่", "ซ่อมเสร็จ"];
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const day = d => new Date(d).toLocaleDateString("th-TH");
let user = null;
const token = () => sessionStorage.getItem("repair_token") || "";
async function rpc(name, args) {
  const { data, error } = await db.rpc(name, args);
  if (error) throw new Error(error.message.replace(/^.*ERROR:\s*/, ""));
  return data;
}
const authReady = (async () => {
  const page = location.pathname.split("/").pop() || "index.html";
  const publicPages = ["index.html", "register.html", ""];
  if (token()) {
    try { user = await rpc("api_me", { p_token: token() }); }
    catch { sessionStorage.removeItem("repair_token"); sessionStorage.removeItem("user"); }
  }
  if (!publicPages.includes(page) && !user) { location.replace("index.html"); return; }
  if (user && !publicPages.includes(page)) {
    if (page === "report.html" && user.role !== "admin") { location.replace("dashboard.html"); return; }
    const links = [["dashboard", "ภาพรวม"], ["new", "แจ้งซ่อม"], ["list", "รายการซ่อม"]];
    if (user.role === "admin") links.push(["report", "รายงาน"]);
    document.body.insertAdjacentHTML("afterbegin", "<nav>" +
      links.map(([f,t]) => `<a href="${f}.html" class="${page === f + ".html" ? "on" : ""}">${t}</a>`).join("") +
      `<span>${esc(user.username)} (${esc(user.role)})</span><a href="#" id="out">ออกจากระบบ</a></nav>`);
    $("out").onclick = async e => { e.preventDefault(); try { await rpc("api_logout", { p_token: token() }); } catch {} sessionStorage.clear(); location.href="index.html"; };
  }
})();
const api = {
  async login(username,password) { return await rpc("api_login", { p_username: username, p_password: password }); },
  async register(username,password) { return await rpc("api_register", { p_username: username, p_password: password }); },
  async list() { return await rpc("api_list_repairs", { p_token: token() }); },
  async get(id) { return (await this.list()).find(r => String(r.id) === String(id)); },
  async add(row) { return await rpc("api_add_repair", { p_token:token(), p_reporter:row.reporter, p_room:row.room, p_device:row.device, p_problem:row.problem }); },
  async update(id,row) { return await rpc("api_update_repair", { p_token:token(), p_id:Number(id), p_status:row.status, p_note:row.note || "" }); },
  async remove(id) { return await rpc("api_delete_repair", { p_token:token(), p_id:Number(id) }); }
};
const table = rows => rows.length ? "<table><tr><th>วันที่</th><th>อุปกรณ์</th><th>ห้อง</th><th>ผู้แจ้ง</th><th>สถานะ</th><th></th></tr>" +
  rows.map(r => `<tr><td>${day(r.created_at)}</td><td>${esc(r.device)}</td><td>${esc(r.room)}</td><td>${esc(r.reporter)}</td><td>${esc(r.status)}</td><td><a href="detail.html?id=${r.id}">ดู</a></td></tr>`).join("") + "</table>" : "ยังไม่มีข้อมูล";
const counts = rows => STATUS.map(s => `<div class="card">${s}<div class="num">${rows.filter(r => r.status === s).length}</div></div>`).join("");
