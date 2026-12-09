"""Generate the composer catalogue from the Chinese sidebar API pages."""
import json,re,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
VERSIONS=['3.0','3.3','3.5','3.6','3.8开发']
PRIMITIVES={'Boolean','Number','int','uint','String'}
# Lifecycle methods must not be invoked from arbitrary role frames
INTERNAL={'init','initlize','initMc','setMc','destory','destroy','dispose','render','renderAnimate','renderHit','renderAnimateAfter','updateProperties','initMosouFighter','initMosouEnemy','onMcInited','initAttackAddDmg','setActionCtrl'}
def clean(s):
 return re.sub(r'</?(?:br|div|p|span)\b[^>]*>','',re.sub(r'\[([^]]+)\]\([^)]*\)',r'\1',s)).replace('`','').strip()
def fields(signature):
 signature=clean(signature)
 if signature=='无':return []
 if signature=='sound1,sound2...':return [{'key':'sounds','label':'声音链接类名（逗号分隔）','type':'VariadicReference','value':'','required':True}]
 out=[]
 for i,item in enumerate(signature.split(',')):
  m=re.fullmatch(r'\s*([\w]+)\s*:\s*([^=]+?)(?:\s*=\s*(.*))?\s*',item)
  if m:name,typ,default=m.groups();typ=typ.strip()
  elif ':' not in item:name,typ,default='value'+str(i+1),item.strip(),None
  else:raise ValueError(signature)
  typ=typ.strip();value='';required=default is None
  if default is not None:
   default=default.strip()
   try:value=json.loads(default)
   except ValueError:value=default.strip('"')
   if default=='null':value='null'
  fieldtype=typ if typ in PRIMITIVES|{'Function','Class'} else 'Argument'
  if default=='NaN':fieldtype='Argument';value='NaN'
  if default=='null':allow_null=True
  else:allow_null=False
  out.append(dict(allowNull=allow_null,key=name,label=name+' · '+typ,type=fieldtype,value=value,required=required,argumentType=typ))
 return out
rows=[];excluded=[];seen=set()
EXCLUDED_CLASSES={'IGameSprite':'仅保留共享对象类型，直接使用BaseGameSprite、Bullet或已有对方对象卡，不重复生成接口声明卡','GameEvent':'当前没有事件常量接参数、事件回调与派发的卡片流程，不单独展示事件声明和常量','GameRender':'依赖手写函数及全局回调分组、成对移除；卡片没有函数内容和回调管理流程，逐帧需求使用现有执行块'}
DOC_TYPES={Path(route).name for route in re.findall(r'\]\((zh-cn/[^)#?]+)',(ROOT/'_sidebar.md').read_text(encoding='utf-8'))}
DOC_TYPES.difference_update({'GameEvent','GameRender'});DOC_TYPES.add('Assister')

# Getter-only properties checked against the 3.8 source, retained for reproducible generation
READ_ONLY={'EffectCtrl': ['I', 'impactEffects'], 'Assister': ['name'], 'Bullet': ['isMoveStepEnd'], 'FighterAttacker': ['name'], 'FighterMain': ['isAICtrl'], 'FighterMC': ['currentFrameName', 'mc'], 'BaseGameSprite': ['hpRate', 'isYReset', 'mc'], 'AssisiterCtrler': ['effect', 'ownerChecker', 'owner_fighter_ctrler', 'owner_mc_ctrler', 'targetChecker'], 'FighterAttackerCtrler': ['ownerChecker', 'owner_fighter_ctrler', 'owner_mc_ctrler', 'targetChecker'], 'FighterCtrler': ['self', 'target'], 'HitVO': ['limitRate'], 'GameCtrl': ['I', 'inputResetVersion', 'isGamePause', 'isMenuPause', 'mainLogicCtrl', 'startReady']}

for route in re.findall(r'\]\((zh-cn/[^)#?]+)',(ROOT/'_sidebar.md').read_text(encoding='utf-8')):
 owner=Path(route).name
 if owner=='Assisiter':owner='Assister'
 text=(ROOT/(route+'.md')).read_text(encoding='utf-8')
 for block in re.split(r'(?m)^> #{5,6} ',text)[1:]:
  title=block.splitlines()[0].strip();member=title.split()[-1]
  key='doc_'+owner+'_'+member
  identity=(route,member)
  if identity in seen:
   excluded.append(dict(doc=route,member=member,reason='重复同名说明，沿用前一处签名'));continue
  seen.add(identity)
  if owner in EXCLUDED_CLASSES:
   excluded.append(dict(doc=route,member=member,reason=EXCLUDED_CLASSES[owner]));continue
  if member=='I' and owner in {'GameCtrl','EffectCtrl'}:
   excluded.append(dict(doc=route,member=member,reason='已有全局对象入口，不重复生成单例常量卡'));continue
  descmatch=re.search(r'(?m)^说明：([^\r\n]+)',block);desc=clean(descmatch[1]) if descmatch else member
  base={'documented':True,'owner':owner,'member':member,'doc':route,'anchor':member.lower(),'label':desc[:45],'hint':desc}
  since=re.match(r'(3\.\d+(?:开发)?)增加',title)
  if since:base['since']=since[1]
  if 'FVO专用' in title:
   excluded.append(dict(doc=route,member=member,reason='FVO专用，当前拼装器仅提供BVN版本'));continue
  if member in INTERNAL:
   excluded.append(dict(doc=route,member=member,reason='引擎初始化、销毁或内部更新入口，不作为任意动作帧操作'));continue
  prop=re.search(r'(?m)^类型：(.+)',block)
  output=re.search(r'(?m)^返回类型：(.+)',block)
  typ=clean((prop or output)[1]).split('=')[0].strip() if prop or output else None
  if not typ or typ=='vpid':
   excluded.append(dict(doc=route,member=member,reason='文档缺少可靠类型或签名，待核对'));continue
  if prop:
   spec=dict(base,key=key,property=True,output=typ,kind='value' if typ in PRIMITIVES else 'object',fields=[])
   if spec['kind']=='object':spec.update(nullable=True,manualPath=True)
   rows.append(spec)
   readonly=member in READ_ONLY.get(owner,[]) or bool(re.search(r'只读|常量|引擎维护|运行字段|UUID',desc)) or base['owner'].endswith('Class')
   if not readonly:
    rows.append(dict(base,key=key+'_set',label='设置 '+desc[:40],kind='action',output='void',assignment=True,fields=[dict(key='value',label='值 · '+typ,type=typ if typ in PRIMITIVES else 'Argument',value='',required=True,argumentType=typ)]))
  else:
   signatures=[(m[1] or base.get('since','3.0'),m[2]) for m in re.finditer(r'(?m)^传入参数(?:（(3\.\d+(?:开发)?)）)?：([^\r\n]+)',block)]
   if not signatures:
    excluded.append(dict(doc=route,member=member,reason='方法未给出参数签名'));continue
   signatures.sort(key=lambda item:VERSIONS.index(item[0]))
   for n,(version,sig) in enumerate(signatures):
    spec=dict(base,key=key+('' if n==0 else '_'+version.replace('.','_')),since=version,output=typ,kind='action' if typ=='void' else 'value' if typ in PRIMITIVES else 'object')
    try:spec['fields']=fields(sig)
    except ValueError:
     excluded.append(dict(doc=route,member=member,reason='参数签名无法可靠解析：'+clean(sig)));continue
    if n+1<len(signatures):spec['until']=VERSIONS[VERSIONS.index(signatures[n+1][0])-1]
    if spec['kind']=='object':spec.update(nullable=True,manualPath=True)
    rows.append(spec)
# This property is replaced by a method in later versions
for row in rows:
 if row['owner']=='FighterMC' and row['member']=='currentFrameCount':row['until']='3.0'
usable_rows=[]
for row in rows:
 if row['kind']=='object' and row['output'] not in DOC_TYPES:
  if row.get('property') or re.match(r'^(?:get|find|read|check)',row['member']):
   excluded.append(dict(doc=row['doc'],member=row['member'],reason='返回'+row['output']+'，当前没有成员读取或参数连线可接续，暂不生成独立读取卡'));continue
  # Side-effect calls remain useful even when their returned display object is ignored
  row.update(kind='action',output='void');row.pop('nullable',None);row.pop('manualPath',None)
 usable_rows.append(row)
payload={'specs':usable_rows,'excluded':excluded}
rows=usable_rows
content='// Generated by scripts/build-composer-catalog.py from sidebar API documentation\n(function(root,factory){var api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.BvnComposerDocs=api;}(typeof globalThis!=="undefined"?globalThis:this,function(){return '+json.dumps(payload,ensure_ascii=False,separators=(',',':'))+';}));\n'
p=ROOT/'tools/composer-docs.js'
if '--check' in sys.argv:
 if not p.exists() or p.read_text(encoding='utf-8')!=content:raise SystemExit('composer-docs.js needs regeneration')
else:p.write_text(content,encoding='utf-8',newline='\n')
print(f'{len(rows)} documented card definitions; {len(excluded)} reviewed exclusions')
