if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
    import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js");
}

const navMenu = document.getElementById("nav-menu");
const mobileQuery = window.matchMedia("(max-width: 768px)");
const hoverQuery = window.matchMedia("(hover: hover)");
const dropdownItems = Array.from(document.querySelectorAll(".nav-dropdown"));

function positionFallbackPopover(trigger, submenu) {
    if (CSS.supports("position-area", "block-end")) return;
    const rect = trigger.getBoundingClientRect();
    const menuRect = submenu.getBoundingClientRect();
    const isNested = trigger.classList.contains("dropdown-subtrigger");
    let top = isNested ? rect.top : rect.bottom + 8;
    let left = isNested ? rect.right + 4 : rect.left;
    if (top + menuRect.height > window.innerHeight) {
        top = Math.max(8, rect.top - menuRect.height - 8);
    }
    left = Math.max(8, Math.min(left, window.innerWidth - menuRect.width - 8));
    submenu.style.top = `${top}px`;
    submenu.style.left = `${left}px`;
}

function syncNavLayout(e) {
    const isNarrow = e.matches;
    if (isNarrow) {
        navMenu.setAttribute("popover", "auto");
    } else {
        navMenu.removeAttribute("popover");
    }

    for (const item of dropdownItems) {
        const trigger = item.querySelector(":scope > .dropdown-trigger");
        const submenu = item.querySelector(":scope > .dropdown-list");
        if (!trigger || !submenu) continue;

        if (isNarrow) {
            submenu.removeAttribute("popover");
            submenu.hidden = true;
            submenu.style.top = "";
            submenu.style.left = "";
        } else {
            submenu.setAttribute("popover", "auto");
            submenu.hidden = false;
        }
        trigger.setAttribute("aria-expanded", "false");
    }
}

for (const item of dropdownItems) {
    const trigger = item.querySelector(":scope > .dropdown-trigger");
    const submenu = item.querySelector(":scope > .dropdown-list");
    if (!trigger || !submenu) continue;

    let hoverPreview = false;

    trigger.addEventListener("click", (event) => {
        if (mobileQuery.matches) {
            const expanded = trigger.getAttribute("aria-expanded") === "true";
            trigger.setAttribute("aria-expanded", String(!expanded));
            submenu.hidden = expanded;
            return;
        }
        if (hoverPreview) {
            hoverPreview = false;
            event.preventDefault();
        }
    });

    submenu.addEventListener("toggle", (event) => {
        if (mobileQuery.matches) return;
        const isOpen = event.newState === "open";
        trigger.setAttribute("aria-expanded", String(isOpen));
        if (isOpen) {
            positionFallbackPopover(trigger, submenu);
        } else {
            hoverPreview = false;
        }
    });

    item.addEventListener("pointerenter", (event) => {
        if (mobileQuery.matches || !hoverQuery.matches || event.pointerType === "touch") return;
        if (!submenu.matches(":popover-open")) {
            hoverPreview = true;
            submenu.showPopover({ source: trigger });
        }
    });

    item.addEventListener("pointerleave", () => {
        if (mobileQuery.matches || !hoverPreview) return;
        hoverPreview = false;
        if (submenu.matches(":popover-open")) {
            submenu.hidePopover();
        }
    });

    item.addEventListener("focusout", (event) => {
        if (mobileQuery.matches) return;
        if (event.relatedTarget && !item.contains(event.relatedTarget) && submenu.matches(":popover-open")) {
            submenu.hidePopover();
        }
    });
}

syncNavLayout(mobileQuery);
mobileQuery.addEventListener("change", syncNavLayout);
