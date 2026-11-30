/* Self-contained navigation sidebar. No dependencies; see README.md.
 *
 *   Sidebar.mount(element, { label: "Site", sections: [ { items: [ { label, href, icon, current } ] } ] })
 *
 * Or declare it in HTML and it mounts itself on DOMContentLoaded:
 *   <nav data-sidebar></nav>
 *   <script type="application/json" data-sidebar-config>{ ... }</script>
 */
(function (global) {
  "use strict";

  function el(tag, className, attrs) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        node.setAttribute(key, attrs[key]);
      });
    }
    return node;
  }

  function buildItem(item) {
    var link = el("a", "sidebar-btn", { href: item.href, "aria-label": item.label });
    if (item.current) link.setAttribute("aria-current", "page");

    var icon = el("span", "sidebar-icon");
    if (item.icon) {
      icon.appendChild(el("img", "", { src: item.icon, alt: "" }));
    } else {
      icon.appendChild(el("span", "sidebar-fallback", { "aria-hidden": "true" }));
    }
    link.appendChild(icon);

    var slide = el("span", "sidebar-slide");
    var name = el("span", "sidebar-name");
    var label = el("span", "sidebar-label");
    label.textContent = item.label;
    name.appendChild(label);
    slide.appendChild(name);
    link.appendChild(slide);
    return link;
  }

  // Small screens: the rail starts collapsed; this arrow tab opens/closes it.
  function buildToggle(nav) {
    var btn = el("button", "sidebar-toggle", {
      type: "button",
      "aria-label": "Toggle navigation",
      "aria-expanded": "false"
    });
    btn.appendChild(el("span", "sidebar-arrow", { "aria-hidden": "true" }));
    function set(open) {
      nav.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    btn.addEventListener("click", function () {
      set(!nav.classList.contains("is-open"));
    });
    function measure() {
      btn.style.setProperty("--_nav-h", nav.offsetHeight + "px");
      // Theme variables are scoped to .sidebar, which the toggle no longer lives in.
      var cs = getComputedStyle(nav);
      ["--_accent", "--_panel", "--_text"].forEach(function (name) {
        btn.style.setProperty(name, cs.getPropertyValue(name));
      });
    }
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !nav.contains(e.target) && !btn.contains(e.target)) set(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) set(false);
    });
    return btn;
  }

  function mount(target, config) {
    if (!target) return null;
    var sections = (config && config.sections) || [];
    var nav = target.tagName === "NAV" ? target : el("nav");
    nav.classList.add("sidebar");
    nav.setAttribute("aria-label", (config && config.label) || "Site");
    nav.textContent = "";

    sections.forEach(function (section) {
      var items = (section && section.items) || [];
      if (!items.length) return;
      var set = el("div", "sidebar-set");
      items.forEach(function (item) {
        if (item && item.href && item.label) set.appendChild(buildItem(item));
      });
      nav.appendChild(set);
    });

    if (nav !== target) target.appendChild(nav);
    // Lives outside the sliding/transformed nav so it stays pinned to the viewport edge.
    document.body.appendChild(buildToggle(nav));
    return nav;
  }

  function autoMount() {
    var targets = document.querySelectorAll("[data-sidebar]");
    Array.prototype.forEach.call(targets, function (target) {
      var holder = document.querySelector("script[data-sidebar-config]");
      if (target.hasAttribute("data-sidebar-config-id")) {
        holder = document.getElementById(target.getAttribute("data-sidebar-config-id"));
      }
      var config = null;
      try {
        config = holder ? JSON.parse(holder.textContent) : null;
      } catch (err) {
        config = null;
      }
      if (config) mount(target, config);
    });
  }

  global.Sidebar = { mount: mount };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", autoMount);
  } else {
    autoMount();
  }
})(window);
