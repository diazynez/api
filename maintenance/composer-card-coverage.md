# API卡片覆盖核对

按实际拼装能力筛选，不把文档声明数量当作可用卡片数量。同一类的同名说明只计一次，不重复计算翻译页。

| 文档类 | 去重接口 | 存在可用卡片 | 暂不提供 |
|---|---:|---:|---:|
| FighterCtrler | 51 | 43 | 8 |
| FighterMcCtrler | 83 | 76 | 7 |
| FighterEffectCtrl | 31 | 30 | 1 |
| FighterVoiceCtrler | 2 | 2 | 0 |
| FighterBuffCtrler | 6 | 6 | 0 |
| FighterAttackerCtrler | 32 | 32 | 0 |
| AssisiterCtrler | 37 | 37 | 0 |
| FighterMain | 90 | 73 | 17 |
| FighterAction | 63 | 59 | 4 |
| FighterMC | 22 | 14 | 8 |
| Assisiter | 26 | 20 | 6 |
| FighterAttacker | 26 | 19 | 7 |
| Bullet | 43 | 36 | 7 |
| FighterHitModel | 7 | 6 | 1 |
| HitVO | 30 | 29 | 1 |
| BaseGameSprite | 73 | 64 | 9 |
| IGameSprite | 27 | 0 | 27 |
| GameCtrl | 20 | 16 | 4 |
| EffectCtrl | 43 | 42 | 1 |
| GameState | 16 | 11 | 5 |
| GameCamera | 20 | 19 | 1 |
| GameRunDataVO | 18 | 18 | 0 |
| GameRender | 7 | 0 | 7 |
| GameEvent | 16 | 0 | 16 |

合计 789 个文档接口，652 个存在可用卡片，137 个暂不提供。共 935 张定义（含读写、版本签名及对象入口），由1089张清理至935张。

## 本轮清理依据

- 不提供IGameSprite接口声明卡和独立对象入口；保留它作为BaseGameSprite、Bullet等共享连线类型以及现有对方操作所需的类型信息
- 不提供GameEvent、事件类型常量及其对象入口；当前没有将常量或事件数据接入派发/回调参数的完整卡片流程
- 不提供GameRender整组卡片：只能引用已手写的函数，缺少函数内容和全局回调管理的可视化流程；现有逐帧执行块及全局常驻选项保留
- 不重复提供GameCtrl.I、EffectCtrl.I常量；已有实际全局对象入口
- 没有后续对象接口可接续的对象读取卡不展示，例如Point、Array、Rectangle、Function等；对应设置操作若可用则保留。覆盖表中“存在可用卡片”不代表同名条目的所有读写方向都开放
- 创建特效等方法的返回对象不能接续时，保留有副作用的调用为执行卡，如addMelt；不再把它们误当作纯对象路径
- 去除手工目录中遗漏清理的FighterMC.renderAnimate内部更新卡

## 暂不提供的接口

- FighterCtrler.initMc：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- FighterMcCtrler.setDashBack：FVO专用，当前拼装器仅提供BVN版本
- FighterMcCtrler.setMc：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- FighterMcCtrler.setFly：FVO专用，当前拼装器仅提供BVN版本
- FighterMcCtrler.unHoldAttack：FVO专用，当前拼装器仅提供BVN版本
- FighterMcCtrler.unHoldSkill：FVO专用，当前拼装器仅提供BVN版本
- FighterMcCtrler.unHoldBisha：FVO专用，当前拼装器仅提供BVN版本
- FighterEffectCtrl.specialStep：FVO专用，当前拼装器仅提供BVN版本
- FighterMain.initMosouFighter：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- FighterMain.initMosouEnemy：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- FighterMain.updateProperties：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- FighterMain.setActionCtrl：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- FighterMain.initlize：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- FighterMain.onMcInited：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- FighterMain.initAttackAddDmg：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- FighterMain.renderAnimate：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- FighterMain.render：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- FighterAction.unHolding：FVO专用，当前拼装器仅提供BVN版本
- FighterAction.unHoldingChecker：FVO专用，当前拼装器仅提供BVN版本
- FighterAction.dashBack：FVO专用，当前拼装器仅提供BVN版本
- FighterAction.render：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- FighterMC.renderAnimate：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- Assisiter.render：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- Assisiter.renderAnimate：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- FighterAttacker.init：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- FighterAttacker.renderAnimate：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- FighterAttacker.render：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- Bullet.renderAnimate：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- Bullet.render：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- HitVO.doubleHurtType：FVO专用，当前拼装器仅提供BVN版本
- BaseGameSprite.renderAnimate：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- BaseGameSprite.render：引擎初始化、销毁或内部更新入口，不作为任意动作帧操作
- IGameSprite.colorTransform：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.direct：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.x：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.y：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.team：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.destory：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.isDestoryed：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.render：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.renderAnimate：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.getDisplay：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.hit：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.beHit：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.getArea：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.getBodyArea：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.getCurrentHits：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.allowCrossMapXY：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.allowCrossMapBottom：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.allowCrossFloor：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.getIsTouchSide：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.setIsTouchSide：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.setSpeedRate：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.setVolume：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.getActive：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.setActive：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.addRenderFunc：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.removeRenderFunc：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- IGameSprite.inheritRenderFunc：仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡
- GameCtrl.I：已有全局对象入口，不重复生成单例常量卡
- EffectCtrl.I：已有全局对象入口，不重复生成单例常量卡
- GameEvent.SCORE_UPDATE：当前没有事件常量接参数、事件回调与派发的卡片流程，不单独展示事件声明和常量
- GameEvent.PAUSE_GAME：当前没有事件常量接参数、事件回调与派发的卡片流程，不单独展示事件声明和常量
- GameEvent.PAUSE_GAME_MENU：当前没有事件常量接参数、事件回调与派发的卡片流程，不单独展示事件声明和常量
- GameEvent.RESUME_GAME：当前没有事件常量接参数、事件回调与派发的卡片流程，不单独展示事件声明和常量
- GameEvent.LOAD_GAME_COMPLETE：当前没有事件常量接参数、事件回调与派发的卡片流程，不单独展示事件声明和常量
- GameEvent.GAME_START：当前没有事件常量接参数、事件回调与派发的卡片流程，不单独展示事件声明和常量
- GameEvent.ROUND_START：当前没有事件常量接参数、事件回调与派发的卡片流程，不单独展示事件声明和常量
- GameEvent.ROUND_END：当前没有事件常量接参数、事件回调与派发的卡片流程，不单独展示事件声明和常量
- GameEvent.GAME_END：当前没有事件常量接参数、事件回调与派发的卡片流程，不单独展示事件声明和常量
- GameEvent.GAME_OVER：当前没有事件常量接参数、事件回调与派发的卡片流程，不单独展示事件声明和常量
- GameEvent.GAME_PASS_ALL：当前没有事件常量接参数、事件回调与派发的卡片流程，不单独展示事件声明和常量
- GameEvent.FIGHT_START：当前没有事件常量接参数、事件回调与派发的卡片流程，不单独展示事件声明和常量
- GameEvent.param：当前没有事件常量接参数、事件回调与派发的卡片流程，不单独展示事件声明和常量
- GameEvent.dispatchEvent：当前没有事件常量接参数、事件回调与派发的卡片流程，不单独展示事件声明和常量
- GameEvent.addEventListener：当前没有事件常量接参数、事件回调与派发的卡片流程，不单独展示事件声明和常量
- GameEvent.removeEventListener：当前没有事件常量接参数、事件回调与派发的卡片流程，不单独展示事件声明和常量
- FighterCtrler.self：返回DisplayObject，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterCtrler.target：返回DisplayObject，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterCtrler.getCurrentHits：返回Array，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterCtrler.getBodyArea：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterCtrler.getHitCheckRect：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterCtrler.getCurrentRect：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterCtrler.getHitRange：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterMcCtrler.getActionCtrler：返回IFighterActionCtrl，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterMain.getMosouLogic：返回MosouFighterLogic，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterMain.getTargets：返回Vector.<IGameSprite>，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterMain.getActionCtrl：返回IFighterActionCtrl，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterMain.getCurrentHits：返回Array，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterMain.getBodyArea：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterMain.getHitRange：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterMain.getArea：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterMain.getDoingAction：返回Object，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterMC.mc：返回MovieClip，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterMC.getChildByName：返回DisplayObject，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterMC.getCurrentHitSprite：返回Array，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterMC.getCurrentBodyArea：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterMC.getCurrentHitArea：返回Array，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterMC.getCheckHitRect：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterMC.getHitRange：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- Assisiter.getHitCheckRect：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- Assisiter.getCheckHitRect：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- Assisiter.getCurrentRect：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- Assisiter.getCurrentHits：返回Array，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterAttacker.getDoingAction：返回Object，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterAttacker.getTargets：返回Vector.<IGameSprite>，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterAttacker.getHitCheckRect：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterAttacker.getCheckHitRect：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- Bullet.getDoingAction：返回Object，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- Bullet.getDisplay：返回DisplayObject，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- Bullet.getCurrentHits：返回Array，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- Bullet.getArea：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- Bullet.getBodyArea：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- FighterHitModel.getAll：返回Object，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- BaseGameSprite.mc：返回MovieClip，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- BaseGameSprite.getDisplay：返回DisplayObject，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- BaseGameSprite.getVelocity：返回Point，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- BaseGameSprite.getVec2：返回Point，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- BaseGameSprite.getCurrentHits：返回Array，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- BaseGameSprite.getArea：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- BaseGameSprite.getBodyArea：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- GameCtrl.getEnemyTeam：返回TeamVO，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- GameCtrl.getMosouCtrl：返回MosouCtrl，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- GameCtrl.getTeamMap：返回TeamMap，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- GameState.gameLayer：返回Sprite，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- GameState.getMap：返回MapMain，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- GameState.display：返回DisplayObject，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- GameState.getGameSpriteGlobalPosition：返回Point，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- GameState.getGameSprites：返回Array，当前没有成员读取或参数连线可接续，暂不生成独立读取卡
- GameCamera.getScreenRect：返回Rectangle，当前没有成员读取或参数连线可接续，暂不生成独立读取卡

- GameRender.isRender：依赖手写函数及全局回调分组、成对移除；卡片没有函数内容和回调管理流程，逐帧需求使用现有执行块
- GameRender.addBefore：依赖手写函数及全局回调分组、成对移除；卡片没有函数内容和回调管理流程，逐帧需求使用现有执行块
- GameRender.add：依赖手写函数及全局回调分组、成对移除；卡片没有函数内容和回调管理流程，逐帧需求使用现有执行块
- GameRender.addAfter：依赖手写函数及全局回调分组、成对移除；卡片没有函数内容和回调管理流程，逐帧需求使用现有执行块
- GameRender.removeBefore：依赖手写函数及全局回调分组、成对移除；卡片没有函数内容和回调管理流程，逐帧需求使用现有执行块
- GameRender.remove：依赖手写函数及全局回调分组、成对移除；卡片没有函数内容和回调管理流程，逐帧需求使用现有执行块
- GameRender.removeAfter：依赖手写函数及全局回调分组、成对移除；卡片没有函数内容和回调管理流程，逐帧需求使用现有执行块

## 使用与验证边界

- 主人控制器自动连接及空值保护、只读属性和版本签名保留；仍提供的语义卡片沿用原存档键，已删除卡片不再作为可用节点
- 复杂游戏对象参数需要已有变量，JSON仅用于Object/Array数据；不执行输入表达式
- 生成器 scripts/build-composer-catalog.py --check 可核对结果，不依赖游戏源码或联网
- 本地导出和在线AI使用同一筛选后的目录，已移除卡片不会再发送给模型
- 232项测试通过，包含接口/事件卡排除、无接续返回类型、有效特效调用、共享类型连线与主人路径回归；未编译AS3或进行游戏实测
