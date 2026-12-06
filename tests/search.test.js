"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { test } = require("node:test");
const aliases = require("../js/search-aliases.js");
const engine = require("../js/search-engine.js");

test("capability search ranks direct APIs, handles segmentation, prefixes and bounded typos", () => {
    const posts = [
        {title:"setHurtAction",body:"当身触发后的动作，目标帧须设为无敌状态",slug:"#/mc?id=sethurtaction"},
        {title:"setAllowBeHit",body:"设置人物是否允许受到攻击",slug:"#/fc?id=setallowbehit"},
        {title:"moveTarget",body:"对对方产生吸引力",slug:"#/mc?id=movetarget"},
        {title:"setCross",body:"允许穿过人物身体",slug:"#/fc?id=setcross"},
        {title:"dash",body:"开始冲刺",slug:"#/mc?id=dash"},
        {title:"setDefense",body:"设置可防御",slug:"#/mc?id=setdefense"},
        {title:"hp",body:"人物当前的血量",slug:"#/main?id=hp"}
    ];
    for (const [word,title] of [["无敌","setAllowBeHit"],["设置无敌","setAllowBeHit"],["吸附","moveTarget"],["穿越","setCross"],["moveTar","moveTarget"],["moveTargt","moveTarget"],["HurtAction","setHurtAction"],["人物血量","hp"],["人物 血量","hp"],["防反 代码","setHurtAction"]]) assert.equal(engine.search(posts,word)[0]?.title,title,word);
    assert.ok(engine.search(posts,"瞬步").some(row=>row.title === "dash"));
    assert.ok(engine.search(posts,"瞬步").every(row=>row.title !== "setDefense"));
    assert.deepEqual(engine.search(posts,"hp 瞬步"),[]);
    assert.deepEqual(engine.search(posts,"hq"),[]);
    assert.deepEqual(engine.search(posts,"x".repeat(201)),[]);
    const hostile=engine.search([{title:'<img onerror="bad">',body:'safe <script>bad()</script>',slug:"#/safe"}],"safe")[0];
    assert.doesNotMatch(hostile.title,/<img/);assert.doesNotMatch(hostile.content,/<script>/);
    assert.match(hostile.content,/&lt;script&gt;/);
    const layout=engine.search([{title:"首页",body:'<section class="home-tools"><p>吸附对方</p></section>',slug:"#/"}],"吸附")[0];
    assert.doesNotMatch(layout.content,/section|&lt;p&gt;|home-tools/);
    assert.match(layout.content,/吸附/);
});

test("the Docsify plugin delegates its existing index to the enhanced engine", () => {
    const search = searchFixture(true,true);
    assert.equal(search("防反")[0].url,"#/FighterMcCtrler?id=sethurtaction");
    assert.equal(search("setHurtActon")[0].title,"setHurtAction");
});

test("cached indexes follow sidebar page order and exclude pages outside the sidebar", () => {
    const posts={
        "/":{home:{title:"moveTarget",body:"首页内容",slug:"#/?id=home"}},
        "/AssisiterCtrler":{a:{title:"moveTarget",body:"吸附",slug:"#/AssisiterCtrler?id=movetarget"}},
        "/FighterMcCtrler":{m:{title:"moveTarget",body:"吸附",slug:"#/FighterMcCtrler?id=movetarget"}},
        "/about":{x:{title:"uniqueAbout",body:"独立说明",slug:"#/about"}}
    };
    const paths=["/FighterMcCtrler","/AssisiterCtrler"];
    const context={window:{BvnSearchEngine:engine},$docsify:{plugins:[]},
        localStorage:{getItem(key){return key.includes("expires") ? String(Date.now()+60000) : JSON.stringify(posts);}},
        Docsify:{dom:{findAll:()=>paths.map(path=>({href:"#"+path,getAttribute:()=>path}))},util:{isAbsolutePath:()=>false},get(){throw new Error("cached pages should not be fetched");}}
    };
    const source=fs.readFileSync(require.resolve("../js/search.min.js"),"utf8");
    vm.runInNewContext(source.replace("function init(config,vm)","window.search=search;window.initIndex=init;function init(config,vm)"),context);
    context.window.initIndex({paths:"auto"},{config:{},router:{parse:href=>({path:href.slice(1)})}});
    assert.deepEqual(Array.from(context.window.search("moveTarget"),row=>row.url),["#/FighterMcCtrler?id=movetarget","#/AssisiterCtrler?id=movetarget"]);
    assert.equal(context.window.search("uniqueAbout").length,0);
    // Even a higher-scoring match on a later page retains the requested page order
    const matches=engine.search([{title:"moveTarget",body:"",slug:"#/AssisiterCtrler?id=x"},{title:"example",body:"moveTarget",slug:"#/FighterMcCtrler?id=y"}],"moveTarget",paths);
    assert.equal(matches[0].url,"#/FighterMcCtrler?id=y");
});

function searchFixture(withAliases = true, withEngine = false) {
    const context = { window: { BvnSearchAliases: withAliases ? aliases : undefined, BvnSearchEngine: withEngine ? engine : undefined }, $docsify: { plugins: [] } };
    const source = fs.readFileSync(require.resolve("../js/search.min.js"), "utf8");
    vm.runInNewContext(source.replace("function init(config,vm)", "window.search=search;window.setIndex=function(data){INDEXS=data;INDEX_PATHS=Object.keys(data)};function init(config,vm)"), context);
    context.window.setIndex({
        "/FighterCtrler": {hp:{title:"hp",body:"说明：读取当前血量",slug:"#/FighterCtrler?id=hp"}},
        "/FighterMcCtrler": {
            hurt:{title:"setHurtAction",body:"说明：设置当身触发后的动作，并使人物进入当身状态",slug:"#/FighterMcCtrler?id=sethurtaction"},
            ghost:{title:"isGhostSteping",body:"说明：返回是否处于幽步流程",slug:"#/FighterMcCtrler?id=isghoststeping"}
        },
        "/FighterMain": {assist:{title:"fzqi",body:"说明：人物的辅助能量",slug:"#/FighterMain?id=fzqi"}}
    });
    return context.window.search;
}

test("community terms find the existing counter interface without adding hidden copy", () => {
    const search = searchFixture();
    for (const query of ["防反", "当身", "反制", "防反/当身", "防反 代码"]) {
        const results = search(query);
        assert.equal(results[0].title, "setHurtAction");
        assert.equal(results[0].url, "#/FighterMcCtrler?id=sethurtaction");
        assert.match(results[0].content, /当身/);
        assert.doesNotMatch(results[0].content, /防反|反制/);
    }
});

test("legacy terms find canonical wording in an existing index", () => {
    const search = searchFixture();
    assert.equal(search("生命值")[0].title, "hp");
    assert.equal(search("辅助冷却")[0].title, "fzqi");
    assert.deepEqual(aliases.expand(["3V3"]), ["3V3", "小队模式", "3对3", "三对三"]);
    assert.ok(aliases.expand(["血量"]).includes("生命值"));
});

test("expansion preserves API queries and keeps distinct mechanics separate", () => {
    assert.deepEqual(aliases.expand(["setHurtAction", "setHurtAction"]), ["setHurtAction"]);
    for (const word of ["幽步", "气量", "isCounterDef"]) assert.deepEqual(aliases.expand([word]), [word]);
    const search = searchFixture();
    assert.equal(search("瞬步").length, 0);
    assert.equal(search("幽步")[0].title, "isGhostSteping");
    assert.equal(search("setHurtAction")[0].title, "setHurtAction");
    assert.equal(search("<img src=x onerror=alert(1)>").length, 0);
});

test("the search plugin still works if the alias helper is unavailable", () => {
    const search = searchFixture(false);
    assert.equal(search("当身")[0].title, "setHurtAction");
    assert.equal(search("反制").length, 0);
});

test("search indexes sidebar pages only in every language without adding a homepage", () => {
    const source = fs.readFileSync(require.resolve("../js/search.min.js"), "utf8");
    const html = fs.readFileSync(require.resolve("../index.html"), "utf8");
    const namespaces = vm.runInNewContext(html.match(/pathNamespaces:\s*(\[[^\]]+\])/)[1]);
    for (const prefix of ["", "/zh-cn", "/en-us", "/vi-vn", "/it-it"]) {
        const requested = [];
        const page = prefix + "/main-fighter-ctrlers/FighterCtrler";
        const context = {
            window: {}, $docsify: { plugins: [] },
            localStorage: { getItem() { return null; } },
            Docsify: {
                dom: { findAll() { return [{ href: "#" + page, getAttribute() { return page; } }]; } },
                util: { isAbsolutePath() { return false; } },
                get() { return { then() {} }; }
            }
        };
        vm.runInNewContext(source.replace("function init(config,vm)", "window.initIndex=init;function init(config,vm)"), context);
        context.window.initIndex({ paths: "auto", pathNamespaces: namespaces }, {
            config: {},
            router: {
                parse(href) { return { path: href.slice(1) }; },
                getFile(path) { requested.push(path); return path; }
            }
        });
        assert.deepEqual(requested,[page]);
        assert.ok(requested.every(path => !path.startsWith("//")));
    }
});


test("approved community aliases retrieve documented APIs and matching cards without merging mechanics", () => {
    const concepts = require("../js/api-concepts.js");
    const composer = require("../tools/composer-core.js");
    const files = ["main-fighter-ctrlers/FighterMcCtrler", "main-fighter-ctrlers/FighterEffectCtrl", "main-fighter-ctrlers/FighterCtrler", "other-ctrlers/FighterAttackerCtrler", "data-model-classes/HitVO", "core-object-classes/FighterAction", "abstract-interface-classes/BaseGameSprite", "core-object-classes/FighterMain", "main-fighter-ctrlers/FighterBuffCtrler", "core-object-classes/Bullet", "abstract-interface-classes/IGameSprite", "base-tool-classes/GameCamera"];
    const posts = files.flatMap(file => fs.readFileSync(require.resolve("../zh-cn/" + file + ".md"), "utf8").split(/^> ###### /m).slice(1).map(block => {
        const [title, ...body] = block.split(/\r?\n/);
        return {title:title.replace(/^3\.\d+(?:开发)?增加\s*/, ""), body:body.join("\n"), slug:"#/zh-cn/"+file};
    }));
    const cases = [
        [["霸体"],"setSteelBody"], [["超级霸体","超霸"],"setSteelBody"],
        [["吸人","拉人","吸过来"],"moveTarget"], [["抖屏","晃屏"],"shake"],
        [["拖影"],"shadow"], [["掉头"],"setDirectReverse"],
        [["碰墙","撞墙","触墙"],"setTouchSide"], [["销毁自身","删掉道具"],"removeSelf"],
        [["着地","着陆"],"touchFloor"], [["禁替","封替","禁止爆气"],"isHurtBreak"],
        [["卡肉","顿帧","命中停顿"],"holdTime"], [["刹车","摩擦力"],"damping"],
        [["慢镜头","慢动作"],"slowDown"],
        [["封招","禁招","封技能"],"setDisabled"], [["解封","解除禁招"],"removeDisabled"],
        [["停帧","定格"],"stop"], [["空中行走","空走"],"setAirMove"],
        [["取消跟随","停止跟随"],"stopFollowTarget"],
        [["硬直","僵直","硬直时间","僵直时间","受击硬直","受击僵直"],"hurtTime"],
        [["剩余硬直","剩余僵直","受击倒计时"],"getHurtHoldFrame"],
        [["格挡硬直","格挡僵直","防御硬直","防御僵直"],"getDefenseHoldFrame"],
        [["血条比例","剩余血量百分比"],"hpRate"], [["受击框","挨打框"],"getBodyArea"],
        [["攻击框","打击框"],"getHitCheckRect"], [["挨打音","受伤音"],"defineHurtSound"],
        [["阵亡音","死亡音"],"defineDieSound"],
        [["回血","补血"],"addHp"], [["回体","补体"],"addEnergy"], [["回气","集气"],"addQi"],
        [["加攻","增伤"],"attackUp"], [["加防"],"defenseUp"], [["减防"],"defenseDown"],
        [["二段跳","多段跳"],"jumpTimes"], [["空连次数"],"airHitTimes"], [["落台","下平台"],"setJumpDown"],
        [["发波","放波","射弹"],"fire"], [["变色","染色"],"changeColor"], [["还原颜色","恢复原色"],"resumeColor"],
        [["电脑操控","AI操控"],"isAICtrl"], [["敌方全体","所有敌人"],"getTargets"],
        [["横向击退","x轴击退","X轴击退"],"hitx"], [["纵向击退","y轴击退","Y轴击退"],"hity"],
        [["必杀暗幕","招式黑幕"],"bisha"],
        [["跳高","弹跳力"],"jumpPower"], [["跑速","移速"],"speed"],
        [["初速","起始速度"],"fire"], [["弹道加速","加速量"],"addSpeed"],
        [["道具寿命","存活时长"],"holdFrame"], [["命中次数","可打次数"],"hitTimes"],
        [["静音","音量大小"],"setVolume"], [["镜头倍率","画面缩放"],"setZoom"],
        [["相机跟随","镜头跟随"],"focus"], [["镜头平滑","镜头缓动"],"tweenSpd"],
        [["黑白闪","冲击帧"],"playImpactEffect"], [["钢身光效","霸体发光"],"startGlow"],
        [["收招","回待机"],"idle"], [["优先开场","抢开场"],"introPrior"]
    ];
    for (const [words,member] of cases) for (const word of words) {
        assert.ok(engine.search(posts,word).some(row=>row.title === member),word);
        const cards=composer.specs.filter(spec=>(spec.member || spec.key) === member);
        if (cards.length) assert.ok(cards.some(spec=>spec.searchWords.toLowerCase().includes(word.toLowerCase())),word);
    }
    for (const word of ["静音","音量大小"]) {
        const matches=engine.search(posts,word).filter(row=>row.title === "setVolume");
        assert.deepEqual(new Set(matches.map(row=>row.url)),new Set(["abstract-interface-classes/IGameSprite","abstract-interface-classes/BaseGameSprite","core-object-classes/Bullet"].map(file=>"#/zh-cn/"+file)));
    }
    for (const term of ["硬直","硬直时间","受击硬直","剩余硬直","格挡硬直","防御硬直"]) {
        assert.deepEqual(concepts.find(term.replace("硬直","僵直")),concepts.find(term),term);
    }
    for (const word of ["回身","无视防御","不可防御","击退力","横向冲击力","挑空力","上抛力"]) assert.deepEqual(aliases.expand([word]),[word]);
    for (const [word,excluded] of [["霸体","isSuperSteelBody"],["掉头","setDirectToTarget"],["吸人","moveToTarget"],["卡肉","slowDown"],["刹车","speedDown"],["横向击退","hity"],["纵向击退","hitx"],["加防","defenseDown"],["减防","defenseUp"],["霸体发光","setSteelBody"],["收招","endAct"],["初速","speed"]]) {
        assert.ok(!concepts.find(word).some(entry=>entry.members.includes(excluded)),word);
    }
});
