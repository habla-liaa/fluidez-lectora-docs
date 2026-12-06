const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("site-navigation");
const layout = document.querySelector(".site-layout");
const preferenceKey = "reading-fluency-navigation-collapsed";

function setNavigationCollapsed(collapsed) {
  layout.classList.toggle("nav-collapsed", collapsed);
  nav.hidden = collapsed;
  toggle.setAttribute("aria-expanded", String(!collapsed));
  toggle.setAttribute("aria-label", collapsed ? "Show navigation" : "Hide navigation");
  toggle.title = collapsed ? "Show navigation" : "Hide navigation";
}

let collapsed = false;
try {
  collapsed = localStorage.getItem(preferenceKey) === "true";
} catch {
  // The control still works when storage is unavailable.
}
setNavigationCollapsed(collapsed);
toggle.hidden = false;
toggle.addEventListener("click", () => {
  collapsed = !collapsed;
  setNavigationCollapsed(collapsed);
  try {
    localStorage.setItem(preferenceKey, String(collapsed));
  } catch {
    // Keep using the current setting on this page.
  }
});
