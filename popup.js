// Central de Links — extensão MV3 (popup)
// Contrato: header de auth `access-token`; login por `nick`; ver skill central-de-links.
const { API_BASE, SITE_BASE } = window.CDLINK;

const $ = (id) => document.getElementById(id);

async function getState() {
  return new Promise((res) => chrome.storage.local.get(["token", "nick"], res));
}
async function setState(obj) {
  return new Promise((res) => chrome.storage.local.set(obj, res));
}
async function clearState() {
  return new Promise((res) => chrome.storage.local.remove(["token", "nick"], res));
}

async function api(path, { method = "GET", body, auth = true } = {}) {
  const { token } = await getState();
  const headers = { "Content-Type": "application/json" };
  if (auth && token) headers["access-token"] = token;
  const res = await fetch(API_BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch (_) { /* corpo vazio */ }
  if (!res.ok) {
    const msg = (data && data.error) || `Erro ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return data;
}

function show(view) {
  $("view-login").hidden = view !== "login";
  $("view-app").hidden = view !== "app";
}

function setStatus(text) {
  const el = $("status");
  if (!text) { el.hidden = true; el.textContent = ""; return; }
  el.hidden = false;
  el.textContent = text;
}

async function loadLinks() {
  const list = $("links");
  list.innerHTML = "";
  try {
    const data = await api("/links/get");
    const links = data.links || [];
    $("links-empty").hidden = links.length > 0;
    for (const l of links) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = l.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = l.url;
      li.appendChild(a);
      if (l.description) {
        const d = document.createElement("div");
        d.className = "desc";
        d.textContent = l.description;
        li.appendChild(d);
      }
      list.appendChild(li);
    }
  } catch (e) {
    if (e.status === 401 || e.status === 403) return renderLoggedOut();
    setStatus(e.message);
  }
}

async function renderLoggedIn(state) {
  show("app");
  $("me-nick").textContent = "@" + state.nick;
  await loadLinks();
}

function renderLoggedOut() {
  show("login");
  $("form-login").reset();
}

async function onLogin(ev) {
  ev.preventDefault();
  $("login-error").hidden = true;
  const nick = $("login-nick").value.trim();
  const password = $("login-pass").value;
  const btn = ev.target.querySelector("button[type=submit]");
  btn.disabled = true;
  try {
    const data = await api("/auth/login", { method: "POST", auth: false, body: { nick, password } });
    await setState({ token: data.accessToken, nick });
    await renderLoggedIn({ nick });
  } catch (e) {
    const el = $("login-error");
    el.hidden = false;
    el.textContent = e.message;
  } finally {
    btn.disabled = false;
  }
}

async function onSavePage() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url || !/^https?:/.test(tab.url)) {
    setStatus("Esta página não pode ser salva.");
    return;
  }
  const btn = $("btn-save");
  btn.disabled = true;
  setStatus("");
  try {
    const description = (tab.title || tab.url).slice(0, 255);
    await api("/links/add", { method: "POST", body: { url: tab.url, description } });
    setStatus("Página salva!");
    await loadLinks();
  } catch (e) {
    setStatus(e.message);
  } finally {
    btn.disabled = false;
  }
}

async function onCopyPublic() {
  const { nick } = await getState();
  const url = `${SITE_BASE}/u/${nick}`;
  try {
    await navigator.clipboard.writeText(url);
    setStatus("Link público copiado: " + url);
  } catch (_) {
    setStatus(url);
  }
}

async function onLogout() {
  await clearState();
  renderLoggedOut();
}

async function init() {
  const state = await getState();
  if (state.token && state.nick) await renderLoggedIn(state);
  else renderLoggedOut();

  $("form-login").addEventListener("submit", onLogin);
  $("btn-save").addEventListener("click", onSavePage);
  $("btn-copy").addEventListener("click", onCopyPublic);
  $("btn-refresh").addEventListener("click", loadLinks);
  $("btn-logout").addEventListener("click", onLogout);
}

document.addEventListener("DOMContentLoaded", init);
