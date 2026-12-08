/** Compile only adjacent identical declarations. Never move a rule across another rule,
 * merge different specificity tiers or reorder media/state layers. */
export type CssRule={selector:string;declarations:string[]};
export function compileRules(rules:readonly CssRule[]):string[] {
 const groups:{selectors:string[];body:string;state:string}[]=[];
 for(const rule of rules){
  if(!rule.declarations.length)continue;
  const body=rule.declarations.map(d=>'  '+d).join('\n');
  const last=groups.at(-1);
  // Do not put :hover and :focus-visible in one selector list: unsupported
  // pseudo-classes could otherwise invalidate an unrelated legacy rule.
  const state=rule.selector.split(':')[1]??'';
  if(last?.body===body&&last.state===state)last.selectors.push(rule.selector);
  else groups.push({selectors:[rule.selector],body,state});
 }
 return groups.map(g=>`${g.selectors.join(',\n')} {\n${g.body}\n}`);
}
/** Compact only the trusted CSS emitted by our typed renderer, never user CSS.
 * Whitespace inside calc(), font names and quoted attribute values stays intact. */
export function compactGeneratedCss(css:string):string {
 return css.split('\n').map(line=>line.trim()).filter(Boolean).join(' ')
  .replace(/\s*\{\s*/g,'{').replace(/\s*\}\s*/g,'}')
  .replace(/;\s*/g,';').replace(/,\s*/g,',').trim()+'\n';
}
