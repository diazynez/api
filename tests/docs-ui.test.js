"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const {test} = require("node:test");

test("linked headings follow late layout changes until the user takes over scrolling", () => {
    let done, resize, position = 800, scroll = 0;
    const handlers = {}, frames = new Map();let frameId = 0;
    const heading = {isConnected:true,getBoundingClientRect:()=>({top:position-scroll})};
    const article = {querySelectorAll:()=>[]};
    const context = {
        URLSearchParams, location:{hash:"#/page?id=target"},
        requestAnimationFrame(fn) {const id=++frameId;frames.set(id,fn);return id;},
        cancelAnimationFrame(id) {frames.delete(id);},
        ResizeObserver:class {constructor(fn){resize=fn;}observe(){}disconnect(){}},
        document:{querySelector:selector=>selector === ".markdown-section" ? article : null,getElementById:id=>id === "target" ? heading : null,addEventListener(){}},
        window:{$docsify:{plugins:[]},ResizeObserver:true,addEventListener:(name,fn)=>handlers[name]=fn,scrollBy:({top})=>{scroll+=top;}}
    };
    function flush() {const next=[...frames.values()];frames.clear();next.forEach(fn=>fn());}
    vm.runInNewContext(fs.readFileSync(require.resolve("../js/docs-ui.js"),"utf8"),context);
    context.window.$docsify.plugins[0]({doneEach:fn=>done=fn});done();flush();assert.equal(position-scroll,16);
    position+=900;resize();flush();assert.equal(position-scroll,16);
    // A late Docsify anchor animation must not override the corrected position
    scroll-=500;handlers.scroll();flush();assert.equal(position-scroll,16);
    handlers.wheel();position+=200;resize();flush();assert.equal(position-scroll,216);
    handlers.hashchange();flush();assert.equal(position-scroll,16);
    handlers.pointerdown();position+=100;resize();flush();assert.equal(position-scroll,116);
});
