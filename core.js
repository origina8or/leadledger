/* LeadLedger: local-only prospect data cleaning and evidence tracking. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LeadLedger = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const fields = ['business','email','state','owner','source','verification','owner_status','notes'];
  const aliases = {
    business:['business','businessname','company','companyname','prospect','name'],
    email:['email','emailaddress','gmail','contactemail'],
    state:['state','locationstate','usstate','region'],
    owner:['owner','ownername','contactname','founder','decisionmaker'],
    source:['source','sourceurl','website','url','evidence'],
    verification:['verification','emailstatus','verificationstatus','result','status','deliverability'],
    owner_status:['ownerstatus','identitystatus','ownerverification'],
    notes:['notes','note','remarks']
  };
  function csvParse(raw) {
    const rows=[]; let row=[], cell='', quoted=false;
    raw=String(raw).replace(/^\uFEFF/,'');
    for(let i=0;i<raw.length;i++){
      const c=raw[i];
      if(quoted){if(c==='"'){if(raw[i+1]==='"'){cell+='"';i++;}else quoted=false;}else cell+=c;}
      else if(c==='"'&&cell==='')quoted=true;
      else if(c===','){row.push(cell);cell='';}
      else if(c==='\n'||c==='\r'){row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell='';if(c==='\r'&&raw[i+1]==='\n')i++;}
      else cell+=c;
    }
    if(quoted)throw new Error('CSV has an unclosed quoted field.');
    row.push(cell);if(row.some(v=>v.trim()))rows.push(row);
    return rows;
  }
  const normalizeHeader=s=>String(s).toLowerCase().replace(/[^a-z]/g,'');
  const normalizeEmail=s=>String(s||'').trim().toLowerCase();
  function checkEmail(value){
    const email=normalizeEmail(value), at=email.lastIndexOf('@');
    if(email.length>254||at<1||at>64) return 'Invalid format';
    const local=email.slice(0,at),domain=email.slice(at+1);
    if(!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local)||local.startsWith('.')||local.endsWith('.')||local.includes('..'))return 'Invalid format';
    if(!domain.includes('.')||domain.split('.').some(s=>!s||s.length>63||!/^([a-z0-9]|[a-z0-9][a-z0-9-]*[a-z0-9])$/i.test(s)))return 'Invalid format';
    return 'Format valid';
  }
  function emailKey(value){
    const e=normalizeEmail(value);
    if(checkEmail(e)!=='Format valid')return '';
    const [local,domain]=e.split('@');
    return domain==='gmail.com'||domain==='googlemail.com'?local.split('+')[0].replace(/\./g,'')+'@gmail.com':e;
  }
  function status(value){
    const s=String(value||'').trim().toLowerCase();
    if(['valid','deliverable','active','verified','safe','email verified'].includes(s))return 'Deliverable';
    if(['invalid','undeliverable','dead','rejected'].includes(s))return 'Undeliverable';
    if(['risky','catch-all','catch_all','accept-all','unknown','unverifiable','uncertain'].includes(s))return 'Uncertain';
    return 'Not checked';
  }
  function clean(row){
    const out={};for(const f of fields)out[f]=String(row[f]||'').trim();
    out.email=normalizeEmail(out.email);
    out.verification=status(out.verification);
    out.owner_status=/^(confirmed|verified|yes)$/i.test(out.owner_status)&&out.owner?'Confirmed':'Pending';
    return out;
  }
  function importCSV(raw){
    const rows=csvParse(raw);if(!rows.length)return [];
    const h=rows.shift().map(normalizeHeader), ix={};
    for(const f of fields)ix[f]=h.findIndex(v=>aliases[f].includes(v));
    if(ix.email===-1)throw new Error('CSV must have an email, email address, contact email, or Gmail column.');
    return rows.map(c=>clean(Object.fromEntries(fields.map(f=>[f,ix[f]<0?'':c[ix[f]]||'']))));
  }
  function annotate(rows) {
    const seen=new Set();
    return rows.map((row,index)=>{
      const format=checkEmail(row.email), key=emailKey(row.email), duplicate=Boolean(key&&seen.has(key));
      if(key)seen.add(key);
      const gmail=/@(gmail|googlemail)\.com$/.test(row.email);
      let stage='Pending email';
      if(format!=='Format valid'||row.verification==='Undeliverable')stage='Excluded';
      else if(duplicate)stage='Duplicate';
      else if(row.verification==='Deliverable')stage=row.owner_status==='Confirmed'?'Qualified':'Owner pending';
      return {...row,index,format,gmail,duplicate,stage};
    });
  }
  function exportCSV(rows){
    // Prefix spreadsheet formulas with an apostrophe to reduce CSV injection risk.
    const quote=v=>{let s=String(v??'');if(/^[\s]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
    const cols=[...fields,'format','gmail','duplicate','stage'];
    return [cols.join(','),...rows.map(r=>cols.map(k=>quote(r[k])).join(','))].join('\r\n');
  }
  return {fields,csvParse,clean,importCSV,checkEmail,emailKey,annotate,exportCSV};
});
