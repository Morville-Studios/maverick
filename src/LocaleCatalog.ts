import type {LocaleDictionary} from './Localization';

export function catalogKey(id:string,context:string,category:string){
  return JSON.stringify([context,id,category]);
}

/** Import a UTF-8 PO string without evaluating plural formulas. Map numeric
 * msgstr indices to CLDR categories using the source catalogue's order. */
export function importGettext(source:string,categories:readonly Intl.LDMLPluralRule[]):LocaleDictionary {
  const output:LocaleDictionary=Object.create(null);
  if(new Set(categories).size!==categories.length||!categories.length)throw Error('Invalid plural categories');
  let fields=new Map<string,string>(),last='',fuzzy=false;
  function commit(){
    const id=fields.get('msgid');
    if(id&&!fuzzy){
      for(const [key,value] of Array.from(fields))if(key.startsWith('msgstr')&&value){
        const category=key==='msgstr'?'other':categories[Number(key.slice(7,-1))];
        if(!category)throw Error('Missing plural category');
        const name=catalogKey(id,fields.get('msgctxt')??'',category);
        if(name in output)throw Error('Duplicate locale entry');
        output[name]=value;
      }
    }
    fields=new Map();last='';fuzzy=false;
  }
  for(const raw of source.split(/\r?\n/)){
    const line=raw.trim();
    if(!line){commit();continue;}
    if(line.startsWith('#')){
      if(fields.has('msgid'))commit();
      if(line.startsWith('#,')&&/\bfuzzy\b/.test(line))fuzzy=true;
      continue;
    }
    const match=/^(?:(msgctxt|msgid(?:_plural)?|msgstr(?:\[\d+\])?)\s+)?(".*")$/.exec(line);
    if(!match)throw Error('Invalid gettext line');
    if(match[1]){
      if((match[1]==='msgid'||match[1]==='msgctxt')&&fields.has('msgid'))commit();
      last=match[1];
      if(fields.has(last))throw Error('Duplicate gettext field');
    }
    if(!last)throw Error('Invalid gettext continuation');
    fields.set(last,(fields.get(last)??'')+JSON.parse(match[2]));
  }
  commit();
  return output;
}

export function pseudoLocalize(value:string){
  return '⟦'+value.replace(/\{[^{}]*\}|[aeiou]/gi,part=>part.length>1?part:part+part)+'⟧';
}
