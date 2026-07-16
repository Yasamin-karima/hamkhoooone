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
  const isFormData = options.body instanceof FormData;

  if (!isFormData && !headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: isFormData ? undefined : headers,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const error = new Error(
      data?.detail || 
      data?.message || 
      response.statusText || 
      "خطا در ارتباط با سرور"
    );
     error.response = {
      status: response.status,
      statusText: response.statusText,
      data: data,
    };
    error.status = response.status;
    throw error;
  }

  return data;
}

export async function login(username, password) {
  const tokens = await request("/api/profile/auth/login/", {
    method: "POST",
    body: JSON.stringify({ 
      username: username.trim(), 
      password: password 
    }),
  });
  setTokenPair(tokens);
  return tokens;
}

export async function signup({ username, password, email }) {
  const tokens = await request("/api/profile/auth/signup/", {
    method: "POST",
    body: JSON.stringify({ 
      username, 
      password, 
      email  
    }),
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

export function listProfileTags() {
  return request("/api/profile/list-tags/");
}

export function getUserTags(userId) {
  return request(`/api/profile/users/${userId}/list-tags/`);
}

export function addTagToUser(userId, tagId) {
  return request(`/api/profile/users/${userId}/tags/add/`, {
    method: "POST",
    body: JSON.stringify({ tag: tagId }),
  });
}

export function removeTagFromUser(userId, tagId) {
  return request(`/api/profile/users/${userId}/tags/${tagId}/delete/`, {
    method: "DELETE",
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

export function listAllGroups() {
  return request("/api/group/list-all/");
}

export function listMyGroups() {
  return request("/api/group/list-mine/");
}

export function getGroupMembers(groupId) {
  return request(`/api/group/list-member/${groupId}/`);
}

export function deleteGroup(groupId) {
  return request(`/api/group/${groupId}/delete/`, {
    method: "DELETE",
  });
}

export function inviteToGroup(groupId, userId) {
  return request(`/api/group/${groupId}/invite/`, {
    method: "POST",
    body: JSON.stringify({ user_id: userId }),
  });
}

export function leaveGroup(groupId) {
  return request(`/api/group/${groupId}/leave/`, {
    method: "DELETE",
  });
}

export function removeMemberFromGroup(groupId, userId) {
  return request(`/api/group/${groupId}/members/${userId}/remove/`, {
    method: "DELETE",
  });
}

export function sendGroupJoinRequest(groupId) {
  return request(`/api/group/${groupId}/request/`, {
    method: "POST",
  });
}

export function getGroupRequests(groupId) {
  return request(`/api/group/${groupId}/requests/`);
}

export function acceptGroupRequest(groupId, requestId) {
  return request(`/api/group/${groupId}/requests/${requestId}/accept/`, {
    method: "POST",
  });
}

export function getGroupInvites() {
  return request("/api/group/invites/");
}

export function acceptGroupInvite(inviteId) {
  return request(`/api/group/invites/${inviteId}/accept/`, {
    method: "POST",
  });
}

export function getGroupMessages(groupId) {
  return request(`/api/group/${groupId}/messages/`);

}

export function AddToFavorites(advertisementId) {
  return request(`/api/advertisement/favorite/create/`, {
    method: "POST",
    body: JSON.stringify({ advertisement: advertisementId }),
  });
}

export function RemoveFromFavorites(favoriteId) {
  return request(`/api/advertisement/favorite/delete/${favoriteId}/`, {
    method: "DELETE",
  });
}

export function getUserVectors() {
  return request("/api/profile/user-vector/get/");
}

export function createUserVector(data) {
  return request("/api/profile/user-vector/create/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateUserVector(id, data) {
  return request(`/api/profile/user-vector/update/${id}/`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function patchUserVector(id, data) {
  return request(`/api/profile/user-vector/update/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}


export function listAdvertisements(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  const path = `/api/advertisement/list/${queryString ? `?${queryString}` : ''}`;
  return request(path);
}

export function getAdvertisement(id) {
  return request(`/api/advertisement/get/${id}/`);
}

export function createAdvertisement(data) {
  return request("/api/advertisement/create/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateAdvertisement(id, data) {
  return request(`/api/advertisement/update/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function deleteAdvertisement(id) {
  return request(`/api/advertisement/delete/${id}/`, {
    method: "DELETE",
  });
}

export function unfavoriteAdvertisement(advertisementId) {
  return request(`/api/advertisement/favorite/delete/${advertisementId}/`, {
    method: "DELETE",
  });
}

export function listFavoriteAdvertisements(params = {}) {
  const query = new URLSearchParams(params).toString();
  return request(`/api/advertisement/favorite/list/${query ? `?${query}` : ""}`);
}

export function favoriteAdvertisement(advertisementId) {
  return request("/api/advertisement/favorite/create/", {
    method: "POST",
    body: JSON.stringify({ advertisement: advertisementId }),
  });
}

export function listAdvertisementTags(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  const path = `/api/advertisement/tags/list/${queryString ? `?${queryString}` : ''}`;
  return request(path);
}

export function addTagToAdvertisement(advertisementId, tagId) {
  return request(`/api/advertisement/tags/create/${advertisementId}/`, {
    method: "POST",
    body: JSON.stringify({ tag: tagId }),
  });
}

export function removeTagFromAdvertisement(advertisementId, tagId) {
  return request(`/api/advertisement/tags/${advertisementId}/delete/${tagId}/`, {
    method: "DELETE",
  });
}

export function requestAdvertisementAsUser(advertisementId) {
  return request("/api/advertisement/request/create-user/", {
    method: "POST",
    body: JSON.stringify({ advertisement: advertisementId }),
  });
}

export function requestAdvertisementAsGroup(advertisementId, groupId) {
  return request("/api/advertisement/request/create-group/", {
    method: "POST",
    body: JSON.stringify({ 
      advertisement: advertisementId,
      group: groupId 
    }),
  });
}

export function listMyAdvertisements(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  const path = `/api/advertisement/list-mine/${queryString ? `?${queryString}` : ''}`;
  return request(path);
}