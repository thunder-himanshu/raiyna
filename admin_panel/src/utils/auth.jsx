export const isLoggedIn = () => !!localStorage.getItem("token");
export const getUser = () => JSON.parse(localStorage.getItem("user") || "{}");
export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "/login";
};
