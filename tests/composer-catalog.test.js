"use strict";
const assert = require("node:assert/strict");
const vm = require("node:vm");
const {test} = require("node:test");
const c = require("../tools/composer-core.js");
const ai = require("../tools/composer-ai.js");

function output(key,params,version="3.8开发") {
    const graph=c.createGraph();graph.version=version;
    const node=c.addNode(graph,key,{params});c.attachPath(graph,node);
    const result=c.generate(graph);assert.deepEqual(result.errors,[]);
    return result.code;
}

test("timed buffs keep receiver, increment and seconds and reject invalid ranges",()=>{
    for(const [key,amount] of [["speedUp","upVal"],["speedDown","downVal"],["attackUp","rateVal"],["attackDown","rateVal"],["defenseUp","upVal"],["defenseDown","downVal"]]) {
        const calls=[];const code=output(key,{[amount]:0.3,hold:15});
        vm.runInNewContext(code,{parent:{$fighter_ctrler:{getSelf:()=>({getBuffCtrl:()=>({[key]:(...args)=>calls.push(args)})})}}});
        assert.deepEqual(calls,[[0.3,15]]);
        assert.throws(()=>output(key,{[amount]:-1,hold:15}));
        assert.throws(()=>output(key,{[amount]:1,hold:-1}));
        assert.throws(()=>output(key,{[amount]:1,hold:5},"3.0"));
        assert.doesNotThrow(()=>output(key,{[amount]:1,hold:5},"3.3"));
    }
});

test("voice, effects and opponent motion use their actual controllers",()=>{
    for(const [key,params,owner,member,args] of [
        ["playVoice",{id:2,rate:0.5},"voice","playVoice",[2,0.5]],
        ["effectJump",{},"effect","jump",[]],["effectJumpAir",{},"effect","jumpAir",[]],
        ["effectTouchFloor",{},"effect","touchFloor",[]],["effectHitFloor",{type:2},"effect","hitFloor",[2]],
        ["effectClean",{},"effect","clean",[]],["effectDoEffectById",{id:'jump"literal',playSnd:false},"effect","doEffectById",['jump"literal',false]],
        ["setTargetVelocity",{x:-8,y:2},"fighter","setTargetVelocity",[-8,2]],
        ["setTargetDamping",{x:2,y:3},"fighter","setTargetDamping",[2,3]],
        ["hurtFly",{x:0,y:-10},"mc","hurtFly",[0,-10]],
        ["touchFloor",{},"mc","touchFloor",[]],["isAllowCrossFloor",{b:false},"mc","isAllowCrossFloor",[false]]
    ]) {
        const calls=[],controllers={fighter:{},mc:{},effect:{},voice:{}};
        controllers.fighter.getVoiceCtrl=()=>controllers.voice;controllers[owner][member]=(...actual)=>calls.push(actual);
        vm.runInNewContext(output(key,params),{parent:{$fighter_ctrler:controllers.fighter,$mc_ctrler:controllers.mc,$effect_ctrler:controllers.effect}});
        assert.deepEqual(calls,[args],key);
    }
    assert.throws(()=>output("playVoice",{id:0,rate:2}));
    assert.throws(()=>output("effectHitFloor",{type:3}));
    assert.throws(()=>output("isAllowCrossFloor",{b:true},"3.6"));
    assert.throws(()=>output("effectClean",{},"3.3"));
});

test("read-only state APIs remain reads and appear in the model contract with version and bounds",()=>{
    for(const key of ["isAlive","isCross","isAllowLoseHP","isAICtrl","isGhostSteping","getHurtHoldFrame","getHurtHoldFrameMax","getDefenseHoldFrame","getIsDefense","getVecX","getVecY","getDampingX","getDampingY"]) {
        assert.equal(c.catalog[key].kind,"value",key);assert.ok(output(key).includes("var value1:"));
    }
    const modern=JSON.parse(ai.prompt(c,"播放语音2","3.8开发","character",c.fromText("播放语音2")).user).interfaces;
    assert.equal(modern.find(s=>s.api==="playVoice").arguments.rate.max,1);
    assert.ok(modern.some(s=>s.api==="attackUp"));
    const old=JSON.parse(ai.prompt(c,"测试","3.0","character",c.fromText("测试","3.0")).user).interfaces;
    assert.ok(!old.some(s=>["attackUp","isAllowCrossFloor","getHurtHoldFrame"].includes(s.api)));
});

test("common new phrases compile locally and keep unknown tails unresolved",()=>{
    for(const [text,key] of [["加速0.3，持续15秒","speedUp"],["攻击倍率提高0.3，持续15秒","attackUp"],["移动速度降低2，持续3秒","speedDown"],["防御值降低0.2，持续5秒","defenseDown"],["播放语音2","playVoice"],["播放声音 ID 2","playVoice"],["播放落地特效","effectTouchFloor"],["允许穿过地图平台","isAllowCrossFloor"],["开启锁血","writeIsAllowLoseHP"]]) {
        const result=c.fromText(text);assert.deepEqual(result.notes,[],text);assert.deepEqual(result.graph.nodes.filter(n=>c.catalog[n.key].kind === "action").map(n=>n.key),[key],text);assert.ok(c.generate(result.graph).code,text);
        assert.doesNotMatch(c.generate(result.graph).code,/addRenderFunc|updateFrame/,text);
    }
    assert.equal(c.generate(c.fromText("加速0.3，持续15秒，并传送到神秘位置").graph).code,"");
    assert.match(c.generate(c.fromText("每帧加速0.3，持续15秒").graph).code,/addRenderFunc/);
});
