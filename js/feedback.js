(function () {
    "use strict";
    var surveyUrl = "https://v.wjx.cn/vm/tJOnqE8.aspx", dialog, frame, context, opener;
    function element(tag, text) {
        var node = document.createElement(tag);
        if (text) node.textContent = text;
        return node;
    }
    function information() {
        var rows = ["页面：" + location.origin + location.pathname + location.hash];
        var prompt = document.getElementById("prompt"), version = document.getElementById("version");
        if (version) rows.push("目标版本：" + version.value);
        var badge = document.querySelector(".demo-tag");
        if (badge) rows.push("工具版本：" + badge.textContent);
        var search = document.querySelector(".search input");
        if (search && search.value.trim()) rows.push("搜索词：" + search.value);
        if (prompt && prompt.value.trim()) rows.push("输入原话：" + prompt.value);
        return rows.join("\n");
    }
    function create() {
        dialog = element("dialog");dialog.id = "feedback-dialog";
        dialog.setAttribute("aria-labelledby", "feedback-title");
        var header = element("header"), title = element("h2", "反馈问题或补充叫法");title.id = "feedback-title";
        var close = element("button", "×");close.type = "button";close.setAttribute("aria-label", "关闭反馈");
        close.addEventListener("click", function () {dialog.close();});header.append(title, close);
        var help = element("div");help.className = "feedback-help";
        help.appendChild(element("p", "用自己的话描述即可。页面和输入信息可复制后粘贴到问卷中，不会自动发送。"));
        context = element("textarea");context.readOnly = true;context.rows = 3;context.setAttribute("aria-label", "可复制的问题信息");
        var copy = element("button", "复制问题信息");copy.type = "button";
        copy.addEventListener("click", async function () {
            try {await navigator.clipboard.writeText(context.value);copy.textContent = "已复制";}
            catch (error) {context.focus();context.select();copy.textContent = "请复制选中的文字";}
        });
        var fallback = element("a", "问卷未显示？单独打开");fallback.href = surveyUrl;fallback.target = "_blank";fallback.rel = "noopener";
        help.append(context, copy, fallback);
        var slot = element("div");slot.className = "feedback-frame";
        dialog.append(header, help, slot);
        dialog.addEventListener("click", function (event) {if (event.target === dialog) dialog.close();});
        dialog.addEventListener("close", function () {
            if (frame) {frame.remove();frame = null;}
            context.value = "";
            if (opener && opener.isConnected) opener.focus();
        });
        dialog.openFeedback = function (source) {
            opener = source;context.value = information();copy.textContent = "复制问题信息";
            if (!frame) {
                frame = element("iframe");frame.title = "BVN API 反馈问卷";frame.src = surveyUrl;
                frame.referrerPolicy = "strict-origin";slot.appendChild(frame);
            }
            if (!dialog.open) dialog.showModal();
        };
        document.body.appendChild(dialog);
    }
    // Search widgets may stop bubbling clicks before they reach the page listener
    document.addEventListener("click", function (event) {
        var source = event.target.closest("[data-feedback]");
        if (!source) return;
        event.preventDefault();if (!dialog) create();dialog.openFeedback(source);
    }, true);
    var button = element("button", "反馈问题");button.type = "button";button.className = "feedback-launch";
    button.setAttribute("data-feedback", "");document.body.appendChild(button);
    function reserveSpace() {
        var bottom = parseFloat(getComputedStyle(button).bottom) || 0;
        document.documentElement.style.setProperty("--feedback-space", Math.ceil(button.getBoundingClientRect().height + bottom + 16) + "px");
    }
    if (window.ResizeObserver) new ResizeObserver(reserveSpace).observe(button);
    window.addEventListener("resize", reserveSpace);
    reserveSpace();
}());
