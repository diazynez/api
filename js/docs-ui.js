(function () {
    "use strict";
    var target = null, observer, outlineObserver, searchObserver, outlineElement, pending;
    function release() {target = null;}
    function align() {
        cancelAnimationFrame(pending);
        pending = requestAnimationFrame(function () {
            if (!target || !target.isConnected) return;
            var offset = target.getBoundingClientRect().top - 16;
            if (Math.abs(offset) > 1) window.scrollBy({top: offset, behavior: "instant"});
        });
    }
    // Keep a linked heading in place while embedded editors and fonts change the page height
    // User scrolling or editing releases this alignment until the next navigation
    window.addEventListener("wheel", release, {passive: true});
    window.addEventListener("touchstart", release, {passive: true});
    window.addEventListener("pointerdown", release);
    window.addEventListener("keydown", release);
    function linkedTarget() {
        var id = new URLSearchParams(location.hash.split("?")[1] || "").get("id");
        target = id ? document.getElementById(id) : null;
        align();
    }
    window.addEventListener("hashchange", linkedTarget);
    // Docsify can finish its own anchor animation after the editor resize notification
    window.addEventListener("scroll", function () {if (target) align();}, {passive: true});
    window.$docsify.plugins.push(function (hook) {
        hook.doneEach(function () {
            if (observer) observer.disconnect();
            if (outlineObserver) outlineObserver.disconnect();
            if (outlineElement) {outlineElement.remove();outlineElement = null;}
            var article = document.querySelector(".markdown-section");
            if (!article) return;
            if (article.parentElement) article.parentElement.classList.remove("has-page-outline");
            article.querySelectorAll(".page-outline").forEach(function (item) {item.remove();});
            var panel = document.querySelector(".search .results-panel");
            if (panel && !searchObserver) {
                searchObserver = new MutationObserver(function () {
                    var empty = panel.querySelector(".empty");
                    if (!empty || empty.querySelector("[data-feedback]")) return;
                    var feedback = document.createElement("button");feedback.type = "button";
                    feedback.setAttribute("data-feedback", "");feedback.textContent = "告诉我们你想找什么";empty.appendChild(feedback);
                });
                searchObserver.observe(panel, {childList: true, subtree: true});
            }
            article.querySelectorAll("blockquote").forEach(function (quote) {
                if (quote.children.length === 1 && /^H[56]$/.test(quote.firstElementChild.tagName)) quote.classList.add("api-heading");
            });
            var headings = Array.from(article.querySelectorAll("h2[id],h3[id],h4[id],h5[id],h6[id]"));
            if (headings.length > 3) {
                var outline = document.createElement("details");outline.className = "page-outline";
                outline.open = window.matchMedia("(min-width: 1200px)").matches;
                var summary = document.createElement("summary");summary.textContent = "本页目录";
                var nav = document.createElement("nav");nav.setAttribute("aria-label", "本页目录");
                function reveal(active) {
                    if (!active || !nav.clientHeight) return;
                    var top = active.offsetTop - nav.offsetTop;
                    if (top < nav.scrollTop || top + active.offsetHeight > nav.scrollTop + nav.clientHeight) nav.scrollTop = Math.max(0, top - nav.clientHeight / 3);
                }
                outline.addEventListener("toggle", function () {if (outline.open) reveal(nav.querySelector("[aria-current]"));});
                var links = new Map(), route = location.hash.split("?")[0];
                headings.forEach(function (heading) {
                    var link = document.createElement("a");
                    link.href = route + "?id=" + encodeURIComponent(heading.id);
                    var label = heading.cloneNode(true), badges = Array.from(label.querySelectorAll(".version-badge,.scope-badge"));
                    var badgeText = badges.map(function (badge) {var text = badge.textContent;badge.remove();return text;});
                    link.textContent = [label.textContent.trim()].concat(badgeText).join(" · ");link.dataset.level = heading.tagName.slice(1);nav.appendChild(link);links.set(heading, link);
                });
                outline.append(summary, nav);
                article.parentElement.appendChild(outline);article.parentElement.classList.add("has-page-outline");outlineElement = outline;
                if (window.IntersectionObserver) {
                    outlineObserver = new IntersectionObserver(function (entries) {
                        entries.forEach(function (entry) {
                            if (!entry.isIntersecting) return;
                            nav.querySelectorAll("[aria-current]").forEach(function (link) {link.removeAttribute("aria-current");});
                            var active = links.get(entry.target);active.setAttribute("aria-current", "location");
                            reveal(active);
                        });
                    }, {rootMargin: "0px 0px -70% 0px"});
                    headings.forEach(function (heading) {outlineObserver.observe(heading);});
                }
            }
            linkedTarget();
            if (window.ResizeObserver) {observer = new ResizeObserver(align);observer.observe(article);}
            align();
        });
    });
}());
