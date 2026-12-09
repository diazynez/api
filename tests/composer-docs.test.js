"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const {test}=require("node:test");const c=require("../tools/composer-core"),docs=require("../tools/composer-docs"),ai=require("../tools/composer-ai");
function card(owner,member,version="3.8开发",kind) {return c.specs.find(s=>s.owner===owner&&(s.member||s.key)===member&&c.available(s,version)&&(!kind||s.kind===kind));}
function output(spec,params,actor="character",version="3.8开发") {const g=c.createGraph();g.actor=actor;g.version=version;const n=c.addNode(g,spec.key,{params});c.attachPath(g,n);return {g,n,result:c.generate(g)};}
test("each sidebar API is represented or has an explicit reviewed exclusion",()=>{
 const routes=[...fs.readFileSync(require.resolve("../_sidebar.md"),"utf8").matchAll(/\]\((zh-cn\/[^)#?]+)/g)].map(m=>m[1]);
 for(const doc of routes) for(const m of fs.readFileSync(require.resolve("../"+doc+".md"),"utf8").matchAll(/^> #{5,6} (.+)$/gm)) {
  const member=m[1].trim().split(/\s+/).pop();assert.ok(c.specs.some(s=>s.doc===doc&&(s.member||s.key)===member)||docs.excluded.some(s=>s.doc===doc&&s.member===member),doc+"."+member);
 }
 assert.equal(new Set(c.specs.map(s=>s.key)).size,c.specs.length);
});
test("an attacker can reach its owner's Mc and Fighter controllers with null guards",()=>{
 const {g,result}=output(c.catalog.setSkill1,{action:"砍技12"},"attacker");assert.deepEqual(result.errors,[]);assert.ok(g.nodes.some(n=>n.key==="attackerOwner_mc_ctrler"));
 let calls=[];const code=result.code.replace(/var (\w+):\*/g,"var $1");
 for(const owner of [null,{setSkill1:v=>calls.push(v)}])vm.runInNewContext(code,{$attacker_ctrler:{owner_mc_ctrler:owner}});
 assert.deepEqual(calls,["砍技12"]);
 const hp=output(c.catalog.addHp,{v:10},"attacker");assert.deepEqual(hp.result.errors,[]);assert.match(hp.result.code,/owner_fighter_ctrler/);
 const text=c.fromText("吸附对方到元件“move_mc”，速度3","3.8开发","attacker");assert.equal(c.generate(text.graph).code,"");
});
test("FighterMC counters keep their version-specific property and method forms",()=>{
 assert.match(output(card("FighterMC","currentFrameCount","3.0"),{},"character","3.0").result.code,/\.currentFrameCount;/);
 assert.equal(card("FighterMC","currentFrameCount","3.8开发"),undefined);
 assert.match(output(card("FighterMC","getCurrentFrameCount"),{}).result.code,/getCurrentFrameCount\(\)/);
 const guarded=output(c.catalog.currentFrameName,{},"attacker").result.code;
 assert.match(guarded,/\? \(target1.getFighterMc\(\).currentFrameName\) : null/);
 assert.match(output(c.catalog.currentFrameName,{}).result.code,/getFighterMc\(\)\.currentFrameName/);
 const key=card("FighterMC","getCurrentLabel").key;assert.equal(c.available(c.catalog[key],"3.6"),false);
});
test("object references, JSON parameters and link classes cannot execute arbitrary expressions",()=>{
 const spec=card("GameCamera","focus");const row=output(spec,{param1:"targets",param2:false});assert.deepEqual(row.result.errors,[]);assert.match(row.result.code,/focus\(targets, false\)/);
 assert.ok(output(spec,{param1:"doBad()",param2:false}).result.errors.length);
 const sound=card("FighterCtrler","defineHurtSound");const good=output(sound,{sounds:"HurtA, snd.HurtB"});assert.deepEqual(good.result.errors,[]);assert.match(good.result.code,/defineHurtSound\(HurtA, snd.HurtB\)/);
 assert.ok(output(sound,{sounds:"HurtA);doBad()"}).result.errors.length);
 const box=card("GameCamera","setStageBounds");assert.ok(output(box,{param1:'{"x":0}'}).result.errors.length);
});
test("manual object roots require a variable and inherited members accept derived objects",()=>{
 const spec=card("Bullet","hitTimes"),row=output(spec,{});assert.ok(row.result.errors.length);
 const root=row.g.nodes.find(n=>c.catalog[n.key].referenceRoot);root.params.reference="projectile";assert.deepEqual(c.generate(row.g).errors,[]);
 const g=c.createGraph(),self=c.addNode(g,"getSelf"),base=c.addNode(g,card("BaseGameSprite","setVolume").key,{params:{v:0.5}});c.attachPath(g,self);assert.doesNotThrow(()=>c.connect(g,self.id,base.id));assert.deepEqual(c.generate(g).errors,[]);
});
test("online AI adds relevant documented interfaces while local export retains the full catalogue",()=>{
 const text="镜头缩放 setZoom",result=c.fromText(text);const selected=JSON.parse(ai.prompt(c,text,"3.8开发","character",result).user).interfaces;
 assert.ok(selected.some(s=>s.api===card("GameCamera","setZoom").key));
 const full=JSON.parse(ai.prompt(c,text,"3.8开发","character",result,[],true).user).interfaces;
 assert.ok(full.length>selected.length);assert.ok(selected.filter(s=>c.catalog[s.api].documented).length<=60);
});


test("interface declarations, event constants and duplicate singleton entries are not exposed as cards",()=>{
 assert.ok(!c.specs.some(s=>s.documented&&["IGameSprite","GameEvent","GameEventClass"].includes(s.owner)));
 for(const name of ["object_IGameSprite","object_GameEvent","object_GameEventClass","object_GameCtrlClass","object_EffectCtrlClass","renderAnimate"]) assert.equal(c.catalog[name],undefined,name);
 assert.ok(c.specs.some(s=>s.owner==="IGameSprite"&&s.dynamicOwner));
 const full=JSON.parse(ai.prompt(c,"恢复游戏","3.8开发","character",c.fromText("恢复游戏"),[],true).user).interfaces;
 assert.ok(!full.some(s=>/GameEvent|RESUME_GAME/.test(s.api)));
});
test("terminal object reads are omitted but side-effect calls retain execution",()=>{
 const owners=new Set(c.specs.filter(s=>s.kind!=="root").map(s=>s.owner));
 assert.ok(c.specs.filter(s=>s.documented&&s.kind==="object").every(s=>owners.has(s.output)));
 assert.equal(card("Bullet","speed","3.8开发","object"),undefined);
 assert.equal(card("FighterMC","getCurrentHitArea"),undefined);
 const effect=card("FighterEffectCtrl","addMelt");assert.equal(effect.kind,"action");
 const row=output(effect,{name:"testMelt",params:"null"});assert.deepEqual(row.result.errors,[]);assert.match(row.result.code,/addMelt\("testMelt", null\)/);
 assert.ok(c.specs.some(s=>s.owner==="GameCtrl"&&(s.member||s.key)==="resume"));
});


test("GameRender declarations do not masquerade as a complete visual callback flow",()=>{
 assert.ok(!c.specs.some(s=>/GameRender/.test(s.owner || "")||/GameRender/.test(s.output || "")));
 const text="每帧闪白光",parsed=c.fromText(text);const block=parsed.graph.bubbles.find(b=>b.kind==="frame");block.renderMode="global";
 const generated=c.generate(parsed.graph);assert.deepEqual(generated.errors,[]);assert.match(generated.code,/function updateFrame1\(\):void/);assert.match(generated.code,/isPermanent:true/);assert.match(generated.code,/addRenderFunc/);
 const full=JSON.parse(ai.prompt(c,text,"3.8开发","character",parsed,[],true).user).interfaces;
 assert.ok(!full.some(s=>/GameRender/.test(s.api)));
});
