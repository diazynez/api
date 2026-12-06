"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const {test} = require("node:test");

test("feedback opens inside a widget that stops bubbling, and closes without retaining its iframe",()=>{
    class Element {
        constructor(tag) {this.tagName=tag;this.children=[];this.events={};this.attrs={};this.value="";this.isConnected=true;this.height=36;}
        append(...items) {items.forEach(item=>this.appendChild(item));}
        appendChild(item) {item.parent=this;this.children.push(item);return item;}
        setAttribute(key,value) {this.attrs[key]=value;}
        addEventListener(name,fn) {this.events[name]=fn;}
        closest(selector) {return selector === "[data-feedback]" && Object.hasOwn(this.attrs,"data-feedback") ? this : this.parent?.closest(selector);}
        remove() {this.parent.children=this.parent.children.filter(item=>item!==this);}
        focus() {}
        showModal() {this.open=true;}
        close() {this.open=false;this.events.close?.();}
        getBoundingClientRect() {return {height:this.height};}
    }
    const created=[],handlers=[],styles={},resize=[];
    const document={body:new Element("body"),documentElement:{style:{setProperty:(key,value)=>styles[key]=value}},
        createElement(tag) {const element=new Element(tag);created.push(element);return element;},
        getElementById:()=>null,querySelector:selector=>selector === ".search input" ? {value:"找不到的接口"} : null,
        addEventListener:(name,fn,capture)=>handlers.push({name,fn,capture})};
    const context={document,location:{origin:"https://example.test",pathname:"/api/",hash:"#/docs"},
        window:{ResizeObserver:true,addEventListener(){}},
        ResizeObserver:class {constructor(fn){resize.push(fn);}observe(){}},
        getComputedStyle:()=>({bottom:"18px"})};
    vm.runInNewContext(fs.readFileSync(require.resolve("../js/feedback.js"),"utf8"),context);
    assert.equal(created.filter(node=>node.tagName === "iframe").length,0);
    const control=new Element("button"),label=new Element("span");control.setAttribute("data-feedback","");control.append(label);
    const event={target:label,preventDefault(){this.prevented=true;},stopped:false};
    const click=handlers.find(row=>row.name === "click");
    if (click.capture) click.fn(event);
    event.stopped=true; // The enclosing search widget stops propagation
    if (!click.capture && !event.stopped) click.fn(event);
    const dialog=created.find(node=>node.tagName === "dialog");
    assert.equal(dialog?.open,true);
    assert.equal(event.prevented,true);
    assert.equal(created.filter(node=>node.tagName === "iframe").length,1);
    assert.ok(created.find(node=>node.tagName === "textarea").value.includes("找不到的接口"));
    dialog.close();
    assert.equal(created.find(node=>node.tagName === "iframe").parent.children.length,0);
    const launch=created.find(node=>node.className === "feedback-launch");
    launch.height=80;resize[0]();
    assert.equal(styles["--feedback-space"],"114px");
});
