const civil=document.getElementById('civil');
  const copy=document.getElementById('copy-date');
  const hint=document.getElementById('hint');
  const instruction=hint.textContent;
  const lunar=document.getElementById('lunar');
  const year=document.getElementById('year');
  const choices=document.querySelectorAll('[data-date]');
  let formatter;
  function calendarEntry(date){
    const examples={'2024-02-10':['甲辰','正月初一'],'2023-03-22':['癸卯','闰二月初一']};
    if(Object.hasOwn(examples,date))return examples[date];
    const calendar=formatter??=new Intl.DateTimeFormat('zh-CN-u-ca-chinese',{
      timeZone:'Asia/Hong_Kong',year:'numeric',month:'long',day:'numeric'
    });
    if(calendar.resolvedOptions().calendar!=='chinese')return null;
    const parts=Object.fromEntries(calendar.formatToParts(new Date(date+'T12:00:00+08:00')).map(p=>[p.type,p.value]));
    const day=Number(parts.day);
    if(!parts.yearName||!parts.month||!Number.isInteger(day)||day<1||day>30)return null;
    const dayName=day===10?'初十':day===20?'二十':day===30?'三十':
      ['初','十','廿'][Math.floor(day/10)]+'〇一二三四五六七八九'[day%10];
    return [parts.yearName,parts.month+dayName];
  }
  const monthView=document.getElementById('month-view');
  const days=document.getElementById('month-days');
  const previous=document.getElementById('back-month'),next=document.getElementById('forward-month');
  function monthShift(date,delta){
    const [y,m,d]=date.split('-').map(Number);
    const last=new Date(Date.UTC(y,m+delta,0)).getUTCDate();
    return new Date(Date.UTC(y,m-1+delta,Math.min(d,last))).toISOString().slice(0,10);
  }
  function showMonth(){
    if(!monthView.open)return;
    const ok=civil.value && civil.validity.valid, month=ok?civil.value.slice(0,7):'';
    previous.disabled=!ok||month==='1901-01';
    next.disabled=!ok||month==='2100-12';
    document.getElementById('month-name').textContent=ok?month:'先选择有效日期';
    if(days.dataset.month!==month){
      days.dataset.month=month;
      days.replaceChildren();
      if(!ok)return;
      for(const weekday of '一二三四五六日'){
        const label=document.createElement('small');label.textContent=weekday;days.append(label);
      }
      const offset=(new Date(month+'-01T00:00Z').getUTCDay()+6)%7;
      for(let i=0;i<offset;i++)days.append(document.createElement('span'));
      const [year,number]=month.split('-').map(Number);
      const count=new Date(Date.UTC(year,number,0)).getUTCDate();
      for(let i=1;i<=count;i++){
        const date=month+'-'+String(i).padStart(2,'0');
        let result;
        try{result=calendarEntry(date);}catch{}
        const button=document.createElement('button'),small=document.createElement('small');
        button.dataset.civil=date;button.textContent=String(i);
        button.setAttribute('aria-label',date+' '+(result?.[1]||'暂不可换算'));
        small.textContent=result?(result[1].endsWith('初一')?result[1].slice(0,-2):result[1].slice(-2)):'—';
        button.append(small);days.append(button);
      }
    }
    for(const button of days.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.civil===civil.value));
  }
  monthView.ontoggle=showMonth;
  previous.onclick=()=>{civil.value=monthShift(civil.value,-1);updateCalendar();};
  next.onclick=()=>{civil.value=monthShift(civil.value,1);updateCalendar();};
  days.onclick=event=>{
    const date=event.target.closest('button')?.dataset.civil;
    if(date){civil.value=date;updateCalendar();}
  };
  function updateCalendar(){
    showMonth();
    const date=civil.value;
    for(const b of choices)b.setAttribute('aria-pressed',String(b.dataset.date===date));
    const valid=date&&civil.validity.valid;
    let entry;
    if(valid)try{entry=calendarEntry(date);}catch{}
    copy.disabled=!entry;
    lunar.textContent=entry?entry[1]:'待核对';
    year.textContent=entry?entry[0]+'年 · '+date:'请选择公历日期';
    hint.textContent=entry?instruction:valid?'此浏览器不支持农历换算，可查看两个示例。':'请选择 1901 至 2100 年的有效日期。';
  }
  for(const b of choices)b.onclick=()=>{civil.value=b.dataset.date;updateCalendar();};
  civil.addEventListener('input',updateCalendar);
  copy.onclick=async()=>{
    const date=civil.value;
    const text='公历 '+date+' · 农历 '+year.textContent.split(' · ')[0]+lunar.textContent+' · 香港 UTC+08:00';
    try{await navigator.clipboard.writeText(text);if(date===civil.value)hint.textContent='已复制公历、农历和时区。';}
    catch{if(date===civil.value)hint.textContent='请选中并复制以下日期。'+text;}
  };
  updateCalendar();
