(function(root,factory){
  'use strict';
  var api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  if(root) root.SUJI_CHEMISTRY=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  var SUBJECT_ID='chemistry';
  var REVIEW_DAYS=[0,1,3,7,14,30];
  var ERROR_TAGS=['觀念盲點','公式／規則混淆','審題漏條件','計算／筆誤','時間不夠'];
  var TOPICS=[
    {id:'matter',name:'物質分類與性質'},
    {id:'atoms',name:'原子結構與週期表'},
    {id:'bonding',name:'化學鍵與分子'},
    {id:'stoichiometry',name:'化學計量與反應式'},
    {id:'thermochemistry',name:'反應熱'},
    {id:'gases',name:'氣體'},
    {id:'equilibrium',name:'反應速率與化學平衡'},
    {id:'solutions',name:'溶液'},
    {id:'acid-base',name:'酸鹼與鹽'},
    {id:'redox',name:'氧化還原與電化學'},
    {id:'organic',name:'有機化學'},
    {id:'laboratory',name:'實驗操作與數據'}
  ];
  var CONDITIONS=['常溫常壓／STP','過量／限量試劑','酸性／鹼性環境','催化劑／加熱','係數平衡／狀態符號','實驗操作／誤差'];
  var SUB_TAGS=['例外規則遺忘（沉澱／活性／組態）','莫耳／單位／有效數字換算錯','反應條件漏看','係數未平衡／離子方程式錯','裝置／檢驗／誤差方向判斷錯'];
  var ATOMIC_WEIGHTS=[
    ['H','氫',1.008],['C','碳',12.011],['N','氮',14.007],['O','氧',15.999],['Na','鈉',22.990],['Mg','鎂',24.305],['Al','鋁',26.982],['Si','矽',28.085],['P','磷',30.974],['S','硫',32.06],['Cl','氯',35.45],['K','鉀',39.098],['Ca','鈣',40.078],['Fe','鐵',55.845],['Cu','銅',63.546],['Zn','鋅',65.38],['Ag','銀',107.868],['Ba','鋇',137.327]
  ];
  var QUICK_REFERENCE={
    atoms:{title:'常用原子量與週期表重點',rows:ATOMIC_WEIGHTS,notes:['同族元素價電子數相同，化學性質常呈週期性。','常見離子：第 1 族 +1、第 2 族 +2；Al³⁺、Zn²⁺、Ag⁺。','原子量為相對平均值；計算時依題目指定有效數字。']},
    solubility:{title:'溶解度與常見沉澱規則',rows:[['常溶','第 1 族、NH₄⁺、NO₃⁻、CH₃COO⁻ 的鹽通常可溶。'],['鹵化物','Cl⁻、Br⁻、I⁻多可溶；Ag⁺、Pb²⁺鹽常為例外。'],['硫酸鹽','多可溶；BaSO₄、PbSO₄、SrSO₄ 難溶，CaSO₄ 微溶。'],['碳酸鹽／磷酸鹽','多難溶；第 1 族與 NH₄⁺鹽例外。'],['氫氧化物','多難溶；第 1 族可溶，Ca／Sr／Ba 氫氧化物溶解度較高。']],notes:['沉澱判斷先拆陽、陰離子，再套溶解度規則。']},
    activity:{title:'金屬活性序與強弱酸鹼',rows:[['金屬活性（強→弱）','K > Ca > Na > Mg > Al > Zn > Fe > Sn > Pb > (H) > Cu > Hg > Ag > Pt > Au'],['常見強酸','HCl、HNO₃、H₂SO₄（第一段解離）、HClO₄。'],['常見弱酸','HF、CH₃COOH、H₂CO₃、H₃PO₄、HCN。'],['常見強鹼','第 1 族氫氧化物；Ca(OH)₂、Sr(OH)₂、Ba(OH)₂。'],['常見弱鹼','NH₃(aq)／NH₄OH，部分難溶金屬氫氧化物。']],notes:['活性序只能在題目適用的反應條件下使用；鈍化與濃酸等需看題目條件。']},
    gases:{title:'常見氣體性質與檢驗法',rows:[['H₂','無色可燃；點燃有爆鳴聲。'],['O₂','助燃；使帶火星木條復燃。'],['CO₂','使澄清石灰水混濁；不助燃。'],['NH₃','鹼性、刺激性；濕紅色石蕊試紙變藍。'],['HCl','酸性刺激氣體；濕藍色石蕊試紙變紅，遇 NH₃ 產生白煙。'],['Cl₂','黃綠色、有毒；濕潤 KI 澱粉試紙變藍黑。'],['SO₂','刺激性、具漂白還原性；使酸性 KMnO₄ 褪色。']],notes:['檢驗前先確認安全、通風與題目指定的濕潤／乾燥條件。']}
  };
  function localDayStart(timestamp){var d=new Date(timestamp==null?Date.now():timestamp);return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();}
  function localDayAdd(timestamp,days){var d=new Date(localDayStart(timestamp));d.setDate(d.getDate()+days);return d.getTime();}
  function normalizeWrong(raw){
    var w=Object.assign({},raw||{});
    w.subjectId=SUBJECT_ID;w.id=String(w.id||'');w.prompt=String(w.prompt||'');w.answer=String(w.answer||'');w.solution=String(w.solution||'');
    w.chemTopic=TOPICS.some(function(t){return t.id===w.chemTopic;})?w.chemTopic:'';
    w.primaryErrorTag=ERROR_TAGS.indexOf(w.primaryErrorTag)>=0?w.primaryErrorTag:'';
    w.secondaryErrorTags=Array.isArray(w.secondaryErrorTags)?w.secondaryErrorTags.filter(function(t){return ERROR_TAGS.indexOf(t)>=0&&t!==w.primaryErrorTag;}):[];
    w.errorTags=[w.primaryErrorTag].concat(w.secondaryErrorTags).filter(Boolean);
    w.chemConditions=Array.isArray(w.chemConditions)?w.chemConditions.filter(function(t){return CONDITIONS.indexOf(t)>=0;}):[];
    w.chemSubTag=SUB_TAGS.indexOf(w.chemSubTag)>=0?w.chemSubTag:'';
    w.chemCoreFormula=String(w.chemCoreFormula||'');w.blockerNote=String(w.blockerNote||'');w.keyApproach=String(w.keyApproach||'');w.variantNote=String(w.variantNote||'');w.conceptTag=String(w.conceptTag||'').trim();
    w.options=Array.isArray(w.options)?w.options.map(String):[];w.image=typeof w.image==='string'?w.image:'';
    w.createdAt=Number(w.createdAt)||Date.now();w.reviewStage=Math.max(0,Math.min(REVIEW_DAYS.length-1,Number(w.reviewStage)||0));
    w.masteryLevel=['red','yellow','green'].indexOf(w.masteryLevel)>=0?w.masteryLevel:(w.primaryErrorTag==='觀念盲點'||Number(w.wrongCount)>=2?'red':'yellow');
    w.consecutiveCorrect=Math.max(0,Number(w.consecutiveCorrect)||0);w.wrongCount=Math.max(0,Number(w.wrongCount)||0);w.nextReviewAt=Number(w.nextReviewAt)||localDayStart(w.createdAt);
    w.lastReviewedAt=Number(w.lastReviewedAt)||0;w.isArchived=!!w.isArchived||w.masteryLevel==='green';if(w.isArchived)w.masteryLevel='green';
    w.reviewHistory=Array.isArray(w.reviewHistory)?w.reviewHistory:[];w.usedReference=!!w.usedReference;w.redoToday=!!w.redoToday;
    return w;
  }
  function transitionReview(raw,result,now,usedReference){
    var w=normalizeWrong(raw),stage=w.reviewStage,at=Number(now)||Date.now();
    w.lastReviewedAt=at;w.usedReference=!!usedReference;
    w.reviewHistory=w.reviewHistory.concat([{at:at,result:result,usedReference:!!usedReference,errorTags:w.errorTags.slice(),chemTopic:w.chemTopic,chemSubTag:w.chemSubTag,conceptTag:w.conceptTag}]);
    if(result==='fail'){
      w.consecutiveCorrect=0;w.wrongCount++;w.masteryLevel='red';w.isArchived=false;w.reviewStage=0;w.nextReviewAt=localDayAdd(at,1);w.redoToday=true;
    }else if(result==='fuzzy'){
      w.consecutiveCorrect=0;if(w.masteryLevel!=='red')w.masteryLevel='yellow';w.isArchived=false;w.reviewStage=Math.max(0,stage-1);w.nextReviewAt=localDayAdd(at,1);w.redoToday=false;
    }else if(result==='good'){
      w.consecutiveCorrect++;w.reviewStage=Math.min(REVIEW_DAYS.length-1,stage+1);w.redoToday=false;if(w.masteryLevel==='red')w.masteryLevel='yellow';
      if(w.masteryLevel==='yellow'&&((w.consecutiveCorrect>=2&&w.reviewStage>=3)||w.consecutiveCorrect>=3)){w.masteryLevel='green';w.isArchived=true;}
      w.nextReviewAt=localDayAdd(at,REVIEW_DAYS[w.reviewStage]);
    }
    return w;
  }
  function isDue(raw,now){var w=normalizeWrong(raw);return !w.isArchived&&(w.redoToday||w.nextReviewAt<=Number(now||Date.now()));}
  function safePercent(part,total){return Number.isFinite(+part)&&Number.isFinite(+total)&&+total>0?Math.max(0,Math.min(100,Math.round(+part/+total*100))):0;}
  function summarize(items,range,now){
    var at=Number(now)||Date.now(),days=Number(range),cutoff=range==='all'?0:localDayAdd(at,-Math.max(0,days-1)),errors={},topics={},concepts={},conditions={},denominator=0;
    function inc(map,key){if(key)map[key]=(map[key]||0)+1;}
    (Array.isArray(items)?items:[]).map(normalizeWrong).forEach(function(w){
      var inRange=w.createdAt>=cutoff;if(inRange){denominator++;w.errorTags.forEach(function(t){inc(errors,t);});inc(topics,w.chemTopic);inc(concepts,w.conceptTag);w.chemConditions.forEach(function(t){inc(conditions,t);});if(w.chemSubTag)inc(errors,w.chemSubTag);}
      w.reviewHistory.forEach(function(e){if(Number(e.at)>=cutoff&&e.result!=='good'){(e.errorTags||[]).forEach(function(t){inc(errors,t);});inc(topics,e.chemTopic);inc(concepts,e.conceptTag);if(e.chemSubTag)inc(errors,e.chemSubTag);}});
    });
    return {errors:errors,topics:topics,concepts:concepts,conditions:conditions,total:denominator};
  }
  function formatChemicalTokens(value){
    var s=String(value==null?'':value),out=[];
    function add(type,text){if(!text)return;var last=out[out.length-1];if(type==='text'&&last&&last.type==='text')last.value+=text;else out.push({type:type,value:text});}
    function sub(s0){return s0;}
    function sup(s0){return s0;}
    for(var i=0;i<s.length;){
      if(s[i]==='^'){var cm=s.slice(i+1).match(/^([0-9]*)([+-])/);if(cm){add('sup',sup(cm[1]+cm[2]));i+=1+cm[0].length;continue;}}
      if(/[0-9]/.test(s[i])){var j=i;while(j<s.length&&/[0-9]/.test(s[j]))j++;var digits=s.slice(i,j),prev=s[i-1]||'',next=s[j]||'';if(/[A-Za-z)\]}]/.test(prev)&&/[+-]/.test(next)){add('sup',sup(digits+next));i=j+1;continue;}if(/[A-Za-z)\]}]/.test(prev)){add('sub',sub(digits));i=j;continue;}add('text',digits);i=j;continue;}
      add('text',s[i]);i++;
    }
    return out;
  }
  function renderChemicalText(element,value){
    while(element.firstChild)element.removeChild(element.firstChild);
    formatChemicalTokens(value).forEach(function(t){if(t.type==='text')element.appendChild(element.ownerDocument.createTextNode(t.value));else{var el=element.ownerDocument.createElement(t.type);el.textContent=t.value;element.appendChild(el);}});
    return element;
  }
  function insertSymbol(field,symbol){var a=field.selectionStart==null?field.value.length:field.selectionStart,b=field.selectionEnd==null?a:field.selectionEnd;field.value=field.value.slice(0,a)+symbol+field.value.slice(b);var p=a+symbol.length;field.focus();field.setSelectionRange(p,p);field.dispatchEvent(new Event('input',{bubbles:true}));return field.value;}
  function wrapSelection(field,kind){var a=field.selectionStart==null?field.value.length:field.selectionStart,b=field.selectionEnd==null?a:field.selectionEnd,selected=field.value.slice(a,b),mapped=selected?(kind==='sup'?selected.replace(/[0-9+-]/g,function(c){return {'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','+':'⁺','-':'⁻'}[c]||c;}):selected.replace(/[0-9]/g,function(c){return '₀₁₂₃₄₅₆₇₈₉'[Number(c)];})):(kind==='sup'?'⁺':'₂');field.value=field.value.slice(0,a)+mapped+field.value.slice(b);var p=a+mapped.length;field.focus();field.setSelectionRange(p,p);field.dispatchEvent(new Event('input',{bubbles:true}));return field.value;}
  return Object.freeze({SUBJECT_ID:SUBJECT_ID,REVIEW_DAYS:REVIEW_DAYS,ERROR_TAGS:ERROR_TAGS,TOPICS:TOPICS,CONDITIONS:CONDITIONS,SUB_TAGS:SUB_TAGS,ATOMIC_WEIGHTS:ATOMIC_WEIGHTS,QUICK_REFERENCE:QUICK_REFERENCE,localDayStart:localDayStart,localDayAdd:localDayAdd,normalizeWrong:normalizeWrong,transitionReview:transitionReview,isDue:isDue,safePercent:safePercent,summarize:summarize,formatChemicalTokens:formatChemicalTokens,renderChemicalText:renderChemicalText,insertSymbol:insertSymbol,wrapSelection:wrapSelection});
});
