(function (root, factory) {
    var api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    else root.BvnApiConcepts = api;
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
    "use strict";
    // Shared retrieval terms describe a capability, not the Boolean argument to execute it
    var entries = [
        {id:"counter",label:"当身与防反",terms:["当身","防反","反制"],members:["setHurtAction","hurtAction"]},
        {id:"invulnerable",label:"无敌与允许受击",terms:["无敌","不允许受到攻击","不允许受击","允许受击"],members:["isAllowBeHit","setAllowBeHit"]},
        {id:"pull",label:"吸附对方",terms:["吸附","吸引力","吸引对方","拉近对方","吸人","拉人","吸过来"],members:["moveTarget"]},
        {id:"cross",label:"穿过人物身体",terms:["穿越","穿过身体","穿过人物","身体穿透"],members:["setCross","isCross"]},
        {id:"dash",label:"瞬步",terms:["瞬步"],members:["dash","setDash"]},
        {id:"defense",label:"防御",terms:["防御"],members:["setDefense","defenseType"]},
        {id:"timeline",label:"跳帧",terms:["跳帧","跳转","切换动作","帧标签","goFrame"],members:["goFrame","gotoAndPlay","gotoAndStop","loop","justHitToPlay"]},
        {id:"target-position",label:"移动到对方位置",terms:["追踪","跟踪","捕捉","捕获","瞬移","瞬身"],members:["moveToTarget"]},
        {id:"gravity",label:"重力",terms:["重力","下落"],members:["isApplyG","setApplyG"]},
        {id:"schedule",label:"逐帧与延迟",terms:["逐帧","回调","定时","延迟"],members:["addRenderFunc","removeRenderFunc","delayCall","setAnimateFrameOut"]},
        {id:"attacker-lock",label:"独立道具初始化锁定",terms:["锁定"],members:["addAttacker"]},
        {id:"buff-speed",label:"速度增减益",terms:["加速","减速","速度增益","移速增益"],members:["speedUp","speedDown"]},
        {id:"buff-attack",label:"攻击增减益",terms:["攻击增益","攻击减益","伤害增益","攻击倍率"],members:["attackUp","attackDown"]},
        {id:"buff-defense",label:"防御增减益",terms:["防御增益","防御减益"],members:["defenseUp","defenseDown"]},
        {id:"voice",label:"声音播放",terms:["语音","声音播放","台词"],members:["getVoiceCtrl","playVoice","setVoice"]},
        {id:"cross-floor",label:"穿过地图平台",terms:["穿平台","穿过平台","穿过地图平台"],members:["isAllowCrossFloor","setAllowCrossFloor","allowCrossFloor"]},
        {id:"allow-hp-loss",label:"掉血开关",terms:["锁血","不掉血","掉血开关"],members:["isAllowLoseHP"]},
        {id:"steel-body",label:"钢身",terms:["钢身","霸体"],members:["setSteelBody","isSteelBody"]},
        {id:"super-steel-body",label:"超级钢身",terms:["超级钢身","超级霸体","超霸"],members:["setSteelBody","isSuperSteelBody"]},
        {id:"screen-shake",label:"震屏",terms:["震屏","抖屏","晃屏"],members:["shake","startShake","endShake"]},
        {id:"shadow",label:"残影",terms:["残影","拖影"],members:["shadow","endShadow"]},
        {id:"reverse-direction",label:"反向转身",terms:["反向转身","掉头"],members:["setDirectReverse"]},
        {id:"touch-side",label:"触边动作",terms:["触边","碰墙","撞墙","触墙"],members:["setTouchSide","touchSide"]},
        {id:"remove-self",label:"道具移除自身",terms:["销毁自身","删掉道具"],members:["removeSelf"]},
        {id:"touch-floor",label:"落地动作与特效",terms:["落地","着地","着陆"],members:["touchFloor","setTouchFloor"]},
        {id:"hurt-break",label:"受击后被动脱离许可",terms:["受击脱离","禁替","封替","禁止爆气"],members:["isHurtBreak"]},
        {id:"hit-freeze",label:"命中冻结时长",terms:["命中冻结","卡肉","顿帧","命中停顿"],members:["holdTime"]},
        {id:"damping",label:"移动阻力",terms:["移动阻力","刹车","摩擦力"],members:["damping","dampingPercent","setTargetDamping","getDampingX","getDampingY"]},
        {id:"slow-motion",label:"慢放",terms:["慢放","慢镜头","慢动作"],members:["slowDown"]},
        {id:"disabled-action",label:"禁用动作",terms:["封招","禁招","封技能"],members:["setDisabled","setAllDisabled","isDisabled"]},
        {id:"release-action",label:"解除动作禁用",terms:["解封","解除禁招"],members:["removeDisabled"]},
        {id:"animation-stop",label:"停止动画",terms:["停帧","定格"],members:["stop","gotoAndStop"]},
        {id:"air-move",label:"空中移动",terms:["空中行走","空走"],members:["setAirMove","airMove"]},
        {id:"stop-follow",label:"道具停止追踪",terms:["取消跟随","停止跟随"],members:["stopFollowTarget"]},
        {id:"hit-stun",label:"受击硬直",terms:["硬直","硬直时间","受击硬直"],members:["hurtTime","getHurtHoldFrame","getHurtHoldFrameMax"]},
        {id:"remaining-hit-stun",label:"剩余受击硬直",terms:["剩余硬直","受击倒计时"],members:["getHurtHoldFrame"]},
        {id:"defense-stun",label:"防御受击硬直",terms:["格挡硬直","防御硬直"],members:["getDefenseHoldFrame"]},
        {id:"hp-ratio",label:"血量比例",terms:["血条比例","剩余血量百分比"],members:["hpRate"]},
        {id:"body-area",label:"被打面范围",terms:["受击框","挨打框"],members:["getBodyArea","getArea"]},
        {id:"attack-area",label:"攻击判定范围",terms:["攻击框","打击框"],members:["getHitCheckRect"]},
        {id:"hurt-sound",label:"受伤声音",terms:["挨打音","受伤音"],members:["defineHurtSound"]},
        {id:"die-sound",label:"死亡声音",terms:["阵亡音","死亡音"],members:["defineDieSound"]},
        {id:"recover-hp",label:"恢复血量",terms:["回血","补血"],members:["addHp","addHpPercent","addHpLosePercent"]},
        {id:"recover-energy",label:"恢复耐力",terms:["回体","补体"],members:["addEnergy"]},
        {id:"recover-qi",label:"增加气量",terms:["回气","集气"],members:["addQi"]},
        {id:"increase-power",label:"增加攻击与伤害",terms:["加攻","增伤"],members:["attackUp","attackRate","powerRate","powerAdd","setPowerRate"]},
        {id:"increase-defense",label:"增加防御",terms:["加防"],members:["defenseUp"]},
        {id:"decrease-defense",label:"减少防御",terms:["减防"],members:["defenseDown"]},
        {id:"jump-times",label:"可跳跃次数",terms:["二段跳","多段跳"],members:["jumpTimes"]},
        {id:"air-hit-times",label:"空中可攻击次数",terms:["空连次数"],members:["airHitTimes"]},
        {id:"jump-down",label:"下台阶纽带",terms:["落台","下平台"],members:["setJumpDown","jumpDown"]},
        {id:"fire",label:"发射飞行道具",terms:["发波","放波","射弹"],members:["fire"]},
        {id:"change-color",label:"修改人物颜色",terms:["变色","染色"],members:["changeColor"]},
        {id:"restore-color",label:"恢复人物颜色",terms:["还原颜色","恢复原色"],members:["resumeColor"]},
        {id:"ai-control",label:"判断AI控制",terms:["电脑操控","AI操控"],members:["isAICtrl"]},
        {id:"all-targets",label:"取得对方小队存活对象",terms:["敌方全体","所有敌人"],members:["getTargets"]},
        {id:"horizontal-knockback",label:"攻击横向受力",terms:["横向击退","x轴击退"],members:["hitx"]},
        {id:"vertical-knockback",label:"攻击纵向受力",terms:["纵向击退","y轴击退"],members:["hity"]},
        {id:"bisha-curtain",label:"必杀黑幕",terms:["必杀暗幕","招式黑幕"],members:["bisha","endBisha"]},
        {id:"jump-power",label:"跳跃能力",terms:["跳高","弹跳力"],members:["jumpPower"]},
        {id:"move-speed",label:"人物移动速度",terms:["跑速","移速"],members:["speed"]},
        {id:"projectile-initial-speed",label:"飞行道具初始速度配置",terms:["初速","起始速度"],members:["fire"]},
        {id:"projectile-acceleration",label:"飞行道具加速度",terms:["弹道加速","加速量"],members:["addSpeed"]},
        {id:"projectile-lifetime",label:"飞行道具存在时间",terms:["道具寿命","存活时长"],members:["holdFrame","fire"]},
        {id:"projectile-hit-times",label:"飞行道具可攻击次数",terms:["命中次数","可打次数"],members:["hitTimes"]},
        {id:"volume",label:"游戏对象音量",terms:["静音","音量大小"],members:["setVolume"]},
        {id:"camera-zoom",label:"镜头缩放",terms:["镜头倍率","画面缩放"],members:["setZoom","getZoom"]},
        {id:"camera-follow",label:"镜头跟随对象",terms:["相机跟随","镜头跟随"],members:["focus"]},
        {id:"camera-tween",label:"镜头缓动",terms:["镜头平滑","镜头缓动"],members:["tweenSpd"]},
        {id:"impact-effect",label:"黑白闪冲击效果",terms:["黑白闪","冲击帧"],members:["playImpactEffect","stopImpactEffect"]},
        {id:"steel-glow",label:"钢身发光",terms:["钢身光效","霸体发光"],members:["startGlow","endGlow"]},
        {id:"idle",label:"恢复站立或空中下落",terms:["收招","回待机"],members:["idle"]},
        {id:"intro-priority",label:"开场演出优先级",terms:["优先开场","抢开场"],members:["introPrior"]}
    ];
    // Keep approved compound stun terms equivalent without rewriting unrelated user input
    entries.forEach(function (entry) {
        entry.terms = Array.from(new Set(entry.terms.concat(entry.terms.filter(function (term) {return term.includes("硬直");}).map(function (term) {return term.replace(/硬直/g, "僵直");}))));
    });
    function find(value) {
        value=String(value).toLowerCase().trim();
        return entries.filter(function (entry) {return entry.terms.concat(entry.members).some(function (word) {return word.toLowerCase() === value;});});
    }
    function words(member) {
        return entries.filter(function (entry) {return entry.members.includes(member);}).flatMap(function (entry) {return entry.terms;});
    }
    return {entries:entries,find:find,words:words};
}));
