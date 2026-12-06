"use strict";
const assert = require("node:assert/strict");
const vm = require("node:vm");
const {test} = require("node:test");
const c = require("../tools/composer-core.js");
const ai = require("../tools/composer-ai.js");
const cases = require("./community-cases.json");

test("public community cases generate supported actions or remain explicitly incomplete", () => {
    for (const row of cases) {
        const result = c.fromText(row.text), output = c.generate(result.graph);
        if (row.pending) {assert.equal(output.code, "", row.text);continue;}
        assert.deepEqual(result.notes, [], row.text);
        assert.deepEqual(output.errors, [], row.text);
        assert.deepEqual(result.graph.nodes.filter(n => c.catalog[n.key].kind === "action").map(n => n.key), row.actions, row.text);
        assert.equal(c.generate(c.validateGraph(JSON.parse(JSON.stringify(result.graph)))).code, output.code);
    }
});

test("conditional introductions preserve numeric thresholds, equality and quoted labels", () => {
    for (const intro of ["当", "若", "如果"]) for (const [op, wanted] of [["不大于", true], ["不小于", true], ["小于", false], ["大于", false]]) {
        const result = c.fromText(intro + "hp" + op + "100时，跳转“当身若hp100”"), output = c.generate(result.graph);
        assert.deepEqual(result.notes, []);
        let calls = [];
        vm.runInNewContext(output.code, {parent: {$fighter_ctrler: {getSelf: () => ({hp: 100})}, $mc_ctrler: {gotoAndPlay: label => calls.push(label)}}});
        assert.deepEqual(calls, wanted ? ["当身若hp100"] : []);
    }
    assert.match(c.generate(c.fromText('当身触发后跳到“防反”').graph).code, /setHurtAction/);
    assert.equal(c.generate(c.fromText('当hp小于100时，跳到“招2”，并消耗未知资源').graph).code, "");
});

test("combined Boolean actions preserve enable and disable polarity", () => {
    for (const [verb, enabled] of [["设置", true], ["开启", true], ["关闭", false], ["取消", false]]) {
        const result = c.fromText(verb + "无敌和穿越"), output = c.generate(result.graph), calls = [];
        vm.runInNewContext(output.code, {parent: {$fighter_ctrler: {getSelf:()=>({set isAllowBeHit(value) {calls.push(["hit",value]);}}),setCross: value => calls.push(["cross",value])}}});
        assert.deepEqual(calls, [["hit", !enabled], ["cross", enabled]]);
    }
    for (const text of ["设置穿透", "设置无敌和穿透"]) {
        const result = c.fromText(text);assert.equal(c.generate(result.graph).code, "");assert.ok(result.notes.some(note => /穿透/.test(note)));
    }
});

test("pull configuration is required, typed and cannot carry executable expressions", () => {
    for (const [value, valid] of [["",false],["{}",false],['{"followmc":"move_mc","speed":3}',true],['{"x":100,"y":0}',true],["null",true],['{"x":"100"}',false],['{"x":10,"speed":-1}',false],['{"followmc":""}',false],['{"x":1,"unknown":2}',false],['{"x":1,"__proto__":{}}',false],['{"x":1};alert(1)',false]]) {
        const graph = c.createGraph(), node = c.addNode(graph, "moveTarget", {params:{params:value}});c.attachPath(graph,node);
        assert.equal(!!c.generate(graph).code,valid,value);
    }
    for (const actor of ["assister","attacker"]) assert.equal(c.generate(c.fromText('吸附对方到元件“move_mc”，速度3',"3.8开发",actor).graph).code, "");
    const prompt=JSON.parse(ai.prompt(c,'吸附对方',"3.8开发","character",c.fromText('吸附对方')).user);
    const field=prompt.interfaces.find(s=>s.api === "moveTarget").arguments.params;
    assert.equal(field.properties.speed,"number");assert.ok(field.atLeastOne.includes("followmc"));
});
