'use strict';
const AcademyProgram=(()=>{
  const prefix='#training=';
  const exercises=new Map(ACADEMY_EXERCISES.map(x=>[x.id,x]));
  const sides=new Map([['','未指定'],['left','左侧'],['right','右侧'],['both','双侧']]);
  const frequencies=new Map([['','未指定'],['as-directed','依专业人员安排'],['daily','每日'],['alternate','隔日'],['weekly','每周']]);
  const fields=new Set(['id','sets','reps','seconds','side','frequency']);
  const isLocal=()=>['127.0.0.1','localhost','[::1]'].includes(location.hostname);
  const eligibility=action=>!!action&&!action.guided&&(action.reviewed||isLocal());

  function integer(value,max){
    if(value===''||value===null||value===undefined)return null;
    if(!/^[0-9]+$/.test(String(value)))throw new Error('组数、次数和时长须为正整数。');
    const parsed=Number(value);
    if(!Number.isSafeInteger(parsed)||parsed<1||parsed>max)throw new Error('请检查组数、次数和时长的格式与范围。');
    return parsed;
  }
  function normalize(data){
    if(!data||data.v!==1||data.kind!=='local-preview'||!Array.isArray(data.items)||data.items.length<1||data.items.length>15||
      Object.keys(data).some(key=>!['v','kind','items'].includes(key)))throw new Error('训练链接的格式或版本不受支持。');
    if(!isLocal())throw new Error('本地演练链接只能在本机版本使用。');
    return {
      v:1, kind:'local-preview',
      items:data.items.map(row=>{
        if(!row||typeof row!=='object'||Array.isArray(row)||Object.keys(row).some(key=>!fields.has(key))||
          !eligibility(exercises.get(row.id)))throw new Error('训练含未知动作、需指导动作或不支持的字段。');
        const side=row.side??'',frequency=row.frequency??'';
        if(!sides.has(side)||!frequencies.has(frequency))throw new Error('左右侧或频率不受支持。');
        return {id:row.id,sets:integer(row.sets,30),reps:integer(row.reps,100),seconds:integer(row.seconds,3600),side,frequency};
      }),
    };
  }
  function create(items){return normalize({v:1,kind:'local-preview',items})}
  function link(plan){
    const token=btoa(JSON.stringify(normalize(plan))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
    return location.origin+location.pathname+prefix+token;
  }
  function decode(hash){
    if(!hash.startsWith(prefix))return null;
    const token=hash.slice(prefix.length);
    if(!/^[A-Za-z0-9_-]{1,3500}$/.test(token))throw new Error('训练链接无效。');
    try{return normalize(JSON.parse(atob(token.replaceAll('-','+').replaceAll('_','/'))))}
    catch(error){throw new Error('训练链接无法打开。'+(error instanceof SyntaxError?'':error.message))}
  }
  function describe(row){
    const detail=[];
    if(row.sets!==null)detail.push(row.sets+' 组');
    if(row.reps!==null)detail.push(row.reps+' 次');
    if(row.seconds!==null)detail.push(row.seconds+' 秒');
    if(row.side)detail.push(sides.get(row.side));
    if(row.frequency)detail.push(frequencies.get(row.frequency));
    return detail.length?detail.join(' · '):'参数未指定';
  }
  return {prefix,sides,frequencies,isLocal,eligibility,create,link,decode,describe,exercises};
})();
