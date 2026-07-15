const API_BASE_URL = "https://homie-restapi.darkube.ir";


const ACCESS_TOKEN_KEY = "hamkhoone_access_token";
const REFRESH_TOKEN_KEY = "hamkhoone_refresh_token";

export function hasAccessToken() {
  return Boolean(localStorage.getItem(ACCESS_TOKEN_KEY));
}

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setTokenPair(tokens) {
  if (tokens?.access) {
    localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access);
  }

  if (tokens?.refresh) {
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh);
  }
}

export function clearTokenPair() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

async function request(path, options = {}) {
  const headers = new Headers(options.headers ?? {});
  const token = getAccessToken();

  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const detail = data?.detail || data?.message || "خطا در ارتباط با سرور";
    throw new Error(typeof detail === "string" ? detail : "خطا در ارتباط با سرور");
  }

  return data;
}

export async function login(username, password) {
  const tokens = await request("/api/profile/auth/login/", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
  setTokenPair(tokens);
  return tokens;
}

export async function signup({ username, password, phone }) {
  const tokens = await request("/api/profile/auth/signup/", {
    method: "POST",
    body: JSON.stringify({ username, password, phone: phone || "" }),
  });
  setTokenPair(tokens);
  return tokens;
}

export function getProfile() {
  return request("/api/profile/get-profile/");
}

export function updateProfile(payload) {
  return request("/api/profile/profile/update/", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function listUsers() {
  return request("/api/profile/list-users/");
}

export function listTags() {
  return request("/api/profile/list-tags/");
}

export function createGroup(data) {
  return request("/api/group/create/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// GET /api/group/list-all/
export function listAllGroups() {
  return request("/api/group/list-all/");
}

// GET /api/group/list-mine/
export function listMyGroups() {
  return request("/api/group/list-mine/");
}

// GET /api/group/list-member/{group_id}/
export function getGroupMembers(groupId) {
  return request(`/api/group/list-member/${groupId}/`);
}

// DELETE /api/group/{group_id}/delete/
export function deleteGroup(groupId) {
  return request(`/api/group/${groupId}/delete/`, {
    method: "DELETE",
  });
}

// POST /api/group/{group_id}/invite/
export function inviteToGroup(groupId, userId) {
  return request(`/api/group/${groupId}/invite/`, {
    method: "POST",
    body: JSON.stringify({ user_id: userId }),
  });
}

// DELETE /api/group/{group_id}/leave/
export function leaveGroup(groupId) {
  return request(`/api/group/${groupId}/leave/`, {
    method: "DELETE",
  });
}

// DELETE /api/group/{group_id}/members/{user_id}/remove/
export function removeMemberFromGroup(groupId, userId) {
  return request(`/api/group/${groupId}/members/${userId}/remove/`, {
    method: "DELETE",
  });
}

// POST /api/group/{group_id}/request/
export function sendGroupJoinRequest(groupId) {
  return request(`/api/group/${groupId}/request/`, {
    method: "POST",
  });
}

// GET /api/group/{group_id}/requests/
export function getGroupRequests(groupId) {
  return request(`/api/group/${groupId}/requests/`);
}

// POST /api/group/{group_id}/requests/{request_id}/accept/
export function acceptGroupRequest(groupId, requestId) {
  return request(`/api/group/${groupId}/requests/${requestId}/accept/`, {
    method: "POST",
  });
}

// GET /api/group/invites/
export function getGroupInvites() {
  return request("/api/group/invites/");
}

// POST /api/group/invites/{invite_id}/accept/
export function acceptGroupInvite(inviteId) {
  return request(`/api/group/invites/${inviteId}/accept/`, {
    method: "POST",
  });
}

// ==================== توابع کمکی برای چت ====================

// اگر بخش جداگانه‌ای برای پیام‌ها دارید، از Swagger ببینید
// فعلاً اینها رو بر اساس نیاز اضافه می‌کنیم

export function getGroupMessages(groupId) {
  // اگر توی Swagger هست، آدرس رو اصلاح کنید
  return request(`/api/group/${groupId}/messages/`);
}

export function sendGroupMessage(groupId, content) {
  return request(`/api/group/${groupId}/messages/`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export function AddToFavorites(advertiseId) {
  return request(`/api/advertisement/favorite/create/`, {
    method: "POST",
    body: JSON.stringify({ advertisement: advertiseId }),
  });
}