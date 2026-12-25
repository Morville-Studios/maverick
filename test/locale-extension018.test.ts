import test from 'node:test';
import assert from 'node:assert/strict';
import {LocalizationManager} from '../src/Localization';
import {importGettext,pseudoLocalize} from '../src/LocaleCatalog';
import {mountRuntimeExtensions,type RuntimeExtension} from '../src/RuntimeExtensions';

test('G089 contextual gettext over 100 forms with all six Arabic categories',()=>{
  const manager=new LocalizationManager();
  const counts=[0,1,2,3,8,10,11,12,25,99,100,101,102,103,110,111,500,999,1001,1002,1003,2011,11,19,30];
  const forms:Record<string,Intl.LDMLPluralRule[]>={
    ar:['zero','one','two','few','many','other'],en:['one','other'],ja:['other'],de:['one','other']
  };
  const expected=(locale:string,n:number)=>{
    if(locale==='ar')return n<3?['zero','one','two'][n]:n%100>=3&&n%100<=10?'few':n%100>=11?'many':'other';
    if(locale==='ja')return 'other';
    return n===1?'one':'other';
  };
  for(const [locale,categories] of Object.entries(forms)){
    const po=['inventory','store'].map(context=>[
      'msgctxt "'+context+'"','msgid "coin"','msgid_plural "coins"',
      ...categories.map((category,i)=>'msgstr['+i+'] "'+context+' '+locale+' '+category+' {count} {user}"')
    ].join('\n')).join('\n\n');
    manager.loadLocale(locale,importGettext(po,categories));
    manager.setLocale(locale);
    counts.forEach((n,i)=>{
      const context=i%2?'store':'inventory';
      assert.equal(manager.plural('coin',n,context,{user:'A'}),[context,locale,expected(locale,n),n,'A'].join(' '));
    });
  }
  assert.deepEqual(pseudoLocalize('Hi {name}, {count} {thing}').match(/\{\w+\}/g),['{name}','{count}','{thing}']);
  assert.throws(()=>importGettext('msgid "foo"\nmsgstr[3] "invalid"',['other']));
});

test('G107 100 trusted extension cycles validate, roll back and release in reverse order',()=>{
  const registrations=new Set<string>(),events=new EventTarget();
  let listeners=0,leases=0;
  const log:string[]=[];
  function extension(id:string,requires:string[]=[],fail=false):RuntimeExtension<EventTarget>{
    return {id,requires,setup(host,defer){
      log.push(id);
      assert.ok(requires.every(dep=>registrations.has(dep)));
      registrations.add(id);defer(()=>{log.push('-'+id);registrations.delete(id);});
      leases++;defer(()=>{leases--;});
      const handler=()=>listeners++;
      host.addEventListener('probe',handler);
      defer(()=>host.removeEventListener('probe',handler));
      if(fail)throw Error('injected');
    }};
  }
  const a=extension('a'),b=extension('b',['a']),c=extension('c',['b']);
  for(let i=0;i<100;i++){
    log.length=0;
    const stop=mountRuntimeExtensions(events,[c,b,a]);
    events.dispatchEvent(new Event('probe'));
    stop();stop();
    assert.deepEqual(log,['a','b','c','-c','-b','-a']);
    assert.throws(()=>mountRuntimeExtensions(events,[extension('a',['c']),b,c]),/cycle/);
    assert.throws(()=>mountRuntimeExtensions(events,[a,b,extension('c',['b'],true)]),/injected/);
    events.dispatchEvent(new Event('probe'));
    assert.equal(listeners,3*(i+1));
    assert.equal(leases,0);
    assert.equal(registrations.size,0);
  }
});
