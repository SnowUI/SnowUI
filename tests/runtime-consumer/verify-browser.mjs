import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const response=await fetch(process.env.SNOWUI_TEST_URL);const html=await response.text();assert.equal(response.status,200);assert.ok(html.includes('identity-ok'));assert.ok(html.includes('Count 0'));assert.ok(html.includes('Legacy snippet'));
const browser=await chromium.launch({headless:true});const page=await browser.newPage();const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('Browser pageerror:',e.stack);});page.on('console',m=>{if(m.type()==='error'||m.text().includes('hydration_mismatch')||m.text().includes('derived_inert'))errors.push(m.text());});
try {
await page.goto(process.env.SNOWUI_TEST_URL);await page.getByRole('button',{name:'Count 0',exact:true}).click();await page.getByRole('button',{name:'Count 1',exact:true}).waitFor();await page.getByRole('textbox',{name:'Name',exact:true}).fill('Bound value');assert.equal(await page.getByTestId('bound').textContent(),'Bound value');await page.getByRole('searchbox',{name:'Search rows',exact:true}).fill('Beta');await page.waitForFunction(()=>!document.querySelector('table[aria-label="Package filtered rows"] tbody')?.textContent?.includes('Alpha'));assert.ok((await page.locator('table[aria-label="Package filtered rows"] tbody').textContent()).includes('Beta'));assert.equal(await page.getByTestId('identity').textContent(),'identity-ok');await page.getByRole('button',{name:'Coordinate target',exact:true}).click();assert.equal(await page.getByTestId('coordination-count').textContent(),'1');assert.equal(await page.locator('#coordinated-target').evaluate(el=>getComputedStyle(el).opacity),'0.4');const countButton=page.getByRole('button',{name:'Count 1',exact:true});await countButton.focus();await page.keyboard.press('Space');await page.getByRole('button',{name:'Count 2',exact:true}).waitFor();
await page.waitForFunction(()=>document.querySelector('[data-testid="animated-number"]')?.textContent?.trim()==='2');
const light=await page.getByTestId('theme-probe').evaluate(el=>getComputedStyle(el).backgroundColor);await page.evaluate(()=>document.documentElement.setAttribute('theme','dark'));const dark=await page.getByTestId('theme-probe').evaluate(el=>getComputedStyle(el).backgroundColor);assert.notEqual(dark,light);await page.evaluate(()=>document.documentElement.removeAttribute('theme'));assert.equal(await page.getByTestId('theme-probe').evaluate(el=>getComputedStyle(el).backgroundColor),light);
// 必须在已水合的真实 tarball 消费页面验证，CSS 注入顺序与源码模式不同。
const separators=await page.locator('.snowui-sidebar .snowui-separator-row').evaluateAll(nodes=>nodes.map(node=>{
 const css=getComputedStyle(node);
 return node.getBoundingClientRect().height-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom);
}));
assert.equal(separators.length,2);
for(const height of separators)assert.equal(height,0.5,'运行包侧栏必须保留真实分隔线绘制高度');
console.log('PASS: tarball Sidebar explicit and built-in Separator content height 0.5px');
// 仅消费已安装tarball的公开Context，语言更新必须保留同一分组折叠状态。
assert.ok(html.includes('Primary navigation'),'服务端已编译Provider必须输出英文默认名称');
await page.getByRole('navigation',{name:'Primary navigation',exact:true}).waitFor();
await page.getByRole('button',{name:'Collapse Components',exact:true}).click();
await page.getByRole('button',{name:'Expand Components',exact:true}).waitFor();
await page.getByRole('button',{name:'Use Chinese',exact:true}).click();
await page.getByRole('navigation',{name:'主导航',exact:true}).waitFor();
await page.getByRole('button',{name:'展开Components',exact:true}).waitFor();
assert.equal(await page.getByRole('button',{name:'收起Components',exact:true}).count(),0,'切语言不得重开已折叠分组');
await page.getByRole('button',{name:'展开Components',exact:true}).click();
await page.getByRole('button',{name:'收起Components',exact:true}).waitFor();
await page.getByRole('button',{name:'Override labels',exact:true}).click();
await page.getByRole('navigation',{name:'Package navigation',exact:true}).waitFor();
await page.getByRole('button',{name:'Close Components',exact:true}).waitFor();
await page.getByRole('button',{name:'Use English',exact:true}).click();
await page.getByRole('button',{name:'Close Components',exact:true}).waitFor();
await page.getByRole('button',{name:'Override labels',exact:true}).click();
await page.getByRole('navigation',{name:'Primary navigation',exact:true}).waitFor();
await page.getByRole('button',{name:'Collapse Components',exact:true}).waitFor();
assert.equal(await page.getByRole('button',{name:'Count 2',exact:true}).count(),1,'Provider局部更新不得重置外围业务计数');
console.log('PASS: tarball LocaleProvider SSR, reactive en/zh, messages override and removal, SidebarSection collapse state and external business state');
assert.ok(html.includes('Media action'));
assert.equal(await page.getByRole('button',{name:'Media action',exact:true}).count(),1);
// 服务端与水合后验证原生图片属性和最近作用域，单项覆盖不能泄漏到 DOM。
for(const [alt,loading] of [['default media','lazy'],['inherited media','eager'],['explicit media','lazy'],['nested media','lazy'],['nested eager media','eager']]) {
 assert.match(html,new RegExp(`alt="${alt}"[^>]*loading="${loading}"`));
 assert.equal(await page.getByAltText(alt,{exact:true}).getAttribute('loading'),loading);
}
await page.getByRole('button',{name:'Toggle media loading',exact:true}).click();
await page.waitForFunction(()=>document.querySelector('img[alt="inherited media"]')?.loading==='lazy');
assert.equal(await page.getByAltText('nested eager media',{exact:true}).getAttribute('loading'),'eager');
assert.equal(await page.locator('[medialoading]').count(),0);
console.log('PASS: tarball media-loading SSR, hydration, reactive inherited default, explicit override and nearest scope');
// 同一候选 tarball 的单行 CSS、类型、SSR 和水合行为，不能回退源码别名。
assert.ok(html.includes('package-content-line'));
await page.getByRole('region',{name:'Package single-line layout',exact:true}).waitFor();
for(const fontSize of ['16px','8px']) {
 await page.evaluate(size=>{document.documentElement.style.fontSize=size;},fontSize);
 for(const width of [320,120,80,320]) {
  await page.locator('#package-content-line').evaluate((n,w)=>{n.style.width=`${w}px`;},width);
  await page.waitForFunction(()=>{
   const n=document.querySelector('#package-content-line'),a=n.querySelector('[data-as="leading"]').getBoundingClientRect(),b=n.querySelector('.snowui-text').getBoundingClientRect(),c=n.querySelector('[data-as="trailing"]').getBoundingClientRect();
   return b.left-a.right>=4&&c.left-b.right>=4&&Math.abs(a.top+a.bottom-b.top-b.bottom)<2;
  });
 }
 const spacing=await page.locator('#package-text-line').evaluate(n=>{const t=n.querySelectorAll('.snowui-text');return t[1].getBoundingClientRect().left-t[0].getBoundingClientRect().right;});
 assert.ok(spacing>=4,'独立文字元素也保持4 CSS px下限');
 for(const selector of ['#package-line-button','.package-line-menu','#package-line-link'])assert.ok(await page.locator(selector).evaluate(n=>parseFloat(getComputedStyle(n).columnGap))>=4,selector);
 // Chip owns the documented zero-gap exception to the shared singleLine minimum.
 assert.equal(await page.locator('#package-line-chip').evaluate(n=>parseFloat(getComputedStyle(n).columnGap)),0);
}
assert.equal(await page.locator('table[aria-label="Package single-line table"] tbody td[data-column-id="label"]').evaluate(n=>getComputedStyle(n).display),'table-cell');
assert.equal(await page.locator('#package-content-line[singleline]').count(),0);
await page.getByRole('tab',{name:'Package beta',exact:true}).waitFor();
await page.getByRole('button',{name:'Package action',exact:true}).click();
await page.locator('.package-line-menu').click();
assert.equal(await page.getByTestId('package-content-calls').textContent(),'2');
await page.evaluate(()=>{document.documentElement.style.fontSize='';});
console.log('PASS: tarball singleLine SSR/hydration, narrow/recovery, 16/8px roots, independent text labels, Button/MenuItem/Chip/Link gap, native td and accessible Tab label');
// 实际 tarball 中的复合侧栏宿主，验证真实状态附件和操作预算。
for(const fontSize of ['16px','8px']) {
 await page.evaluate(size=>{document.documentElement.style.fontSize=size;document.documentElement.style.setProperty('--gap-scale','.25');},fontSize);
 for(const id of ['package-sidebar-button','package-sidebar-link']) {
  const item=page.locator(`[data-sidebar-item-id="${id}"]`);await item.hover();
  const fit=await item.evaluate(n=>{const root=n.getBoundingClientRect(),leading=n.querySelector('.snowui-sidebar-item-leading').getBoundingClientRect(),content=n.querySelector('.snowui-sidebar-item-content').getBoundingClientRect(),parts=[...n.querySelector('.snowui-sidebar-item-content').children].map(c=>c.getBoundingClientRect()),actions=n.querySelector('.snowui-sidebar-item-actions')?.getBoundingClientRect();return {gaps:[content.left-leading.right,...parts.slice(1).map((c,i)=>c.left-parts[i].right),...(actions?[actions.left-parts.at(-1).right]:[])],inside:parts.at(-1).right<=root.right,leading:leading.width};});
  assert.ok(fit.gaps.every(g=>g>=4),JSON.stringify(fit));assert.ok(fit.inside);assert.ok(fit.leading>=12);
 }
 const section=page.locator('[data-sidebar-section-id="package-sidebar-section"]');await section.hover();
 const fit=await section.evaluate(n=>{const header=n.querySelector('.snowui-sidebar-section-header').getBoundingClientRect(),title=n.querySelector('.snowui-sidebar-section-title').getBoundingClientRect(),arrow=n.querySelector('.snowui-sidebar-section-toggle-icon').getBoundingClientRect(),actions=n.querySelector('.snowui-sidebar-section-actions').getBoundingClientRect();return {gaps:[arrow.left-title.right,actions.left-arrow.right],inside:actions.right<=header.right&&actions.top>=header.top&&actions.bottom<=header.bottom};});assert.ok(fit.gaps.every(g=>g>=4));assert.ok(fit.inside);
}
await page.locator('[data-sidebar-section-id="package-sidebar-section"] .snowui-sidebar-section-toggle').click();
assert.equal(await page.getByText('Package section body',{exact:true}).count(),0);
await page.locator('[data-sidebar-section-id="package-sidebar-section"] .snowui-sidebar-section-toggle').press('Enter');
await page.getByText('Package section body',{exact:true}).waitFor();
await page.evaluate(()=>{document.documentElement.style.fontSize='';document.documentElement.style.removeProperty('--gap-scale');});
console.log('PASS: tarball SidebarItem Button/Link, 16/8px gap floor, tags/update/action budget, SidebarSection title fit and keyboard reopening');
// 原生标签与截断名称必须由实际预编译包保留，不能只验源码 alias。
const completeCaption='Complete package action 完整执行名称';
await page.getByRole('button',{name:completeCaption,exact:true}).waitFor();
for(const fontSize of ['16px','8px']){
 await page.evaluate(size=>{document.documentElement.style.fontSize=size;document.documentElement.style.setProperty('--gap-scale','.25');},fontSize);
 for(const selector of ['.package-line-checkbox','.package-line-radio','.package-line-switch']){
  await page.waitForFunction(selector=>{const n=document.querySelector(selector),a=n.querySelector('.snowui-control-inset').getBoundingClientRect(),b=n.querySelector('.snowui-control-label').getBoundingClientRect();return b.left-a.right>=4&&Math.abs(a.top+a.bottom-b.top-b.bottom)<2;},selector);
 }
 await page.getByRole('checkbox',{name:'Complete package checkbox 完整选项名称',exact:true}).waitFor();
 await page.getByRole('radio',{name:'Complete package radio 完整单选名称',exact:true}).waitFor();
 await page.getByRole('switch',{name:'Complete package switch 完整开关名称',exact:true}).waitFor();
}
await page.getByRole('button',{name:completeCaption,exact:true}).click();
const checkbox=page.getByRole('checkbox',{name:'Complete package checkbox 完整选项名称',exact:true});
await page.locator('.package-line-checkbox').click();assert.equal(await checkbox.isChecked(),true);
await page.getByTestId('package-control-values').filter({hasText:'["one"]/null/false/1'}).waitFor();
await checkbox.press('Space');assert.equal(await checkbox.isChecked(),false);
const radio=page.getByRole('radio',{name:'Complete package radio 完整单选名称',exact:true});
await page.locator('.package-line-radio').click();assert.equal(await radio.isChecked(),true);
await page.locator('.package-line-radio').click();assert.equal(await radio.isChecked(),false);
const switchControl=page.getByRole('switch',{name:'Complete package switch 完整开关名称',exact:true});
await switchControl.press('Space');assert.equal(await switchControl.isChecked(),true);
await page.locator('.package-line-switch').click();assert.equal(await switchControl.isChecked(),false);
await page.getByTestId('package-control-values').filter({hasText:'[]/undefined/false/1'}).waitFor();
await page.evaluate(()=>{document.documentElement.style.fontSize='';document.documentElement.style.removeProperty('--gap-scale');});
console.log('PASS: tarball complete truncated Button/Checkbox names, control label spacing at 16/8px roots and gap-scale .25, Checkbox group, Radio native deselection, Switch keyboard and binding state');
// 四类输入宿主同时验证预编译类型、SSR、水合、原生值与图文几何。
assert.ok(html.includes('package-field-form'));
await page.getByRole('combobox',{name:'Package workspace',exact:true}).waitFor();
for(const fontSize of ['16px','8px']){
 await page.evaluate(size=>{document.documentElement.style.fontSize=size;document.documentElement.style.setProperty('--gap-scale','.25');},fontSize);
 for(const selector of ['.package-segment-input','.package-segment-select'])await page.waitForFunction(selector=>{
  const n=document.querySelector(selector),select=n.matches(".snowui-select"),a=select?n.querySelector(".snowui-select-trigger"):n.querySelector('[data-as="leading"]'),b=select?n.querySelector(".snowui-select-indicator"):n.querySelector("input");return b.getBoundingClientRect().left-a.getBoundingClientRect().right>=4;
 },selector);
 assert.equal(await page.locator('.package-segment-field').evaluate(n=>getComputedStyle(n).gap),'0px');
 const borderless=page.locator('.package-borderless-search');await borderless.locator('input').focus();
 await page.waitForFunction(()=>{const n=document.querySelector('.package-borderless-search');return Math.abs(n.querySelector('input').getBoundingClientRect().right-n.querySelector('.snowui-input-clear-btn').getBoundingClientRect().right)<.6;});
}
const editable=page.getByRole('textbox',{name:'Package entry',exact:true});await editable.fill('Edited package entry');
assert.deepEqual(await page.locator('#package-field-form').evaluate(n=>[...new FormData(n).entries()]),[['entry','Edited package entry'],['workspace','snowui']]);
const packageSearch=page.getByRole('searchbox',{name:'Package search',exact:true});await packageSearch.focus();await page.locator('.package-collapsing-search .snowui-input-clear-btn').click();
assert.equal(await packageSearch.inputValue(),'');await page.getByRole('button',{name:'Leave package search',exact:true}).click();
await page.waitForFunction(()=>getComputedStyle(document.querySelector('.package-collapsing-search input')).opacity==='0');
await packageSearch.focus();await packageSearch.fill('New package query');assert.equal(await packageSearch.inputValue(),'New package query');
await page.evaluate(()=>{document.documentElement.style.fontSize='';document.documentElement.style.removeProperty('--gap-scale');});
console.log('PASS: tarball Input/Field/Select/SearchInput types, SSR/hydration, 16/8px minimum gaps, continuous segments, combobox name, native form values, unbound clear collapse and actual borderless clear width');
for(const fontSize of ['16px','8px']) {
 await page.evaluate(size=>{document.documentElement.style.fontSize=size;document.documentElement.style.setProperty('--gap-scale','.25');},fontSize);
 const field=page.locator('.package-default-field');
 for(const width of [260,160,120,260]) {
  await field.evaluate((n,w)=>{n.style.width=`${w}px`;},width);
  const fit=await field.evaluate(n=>{const control=n.querySelector(':scope > .package-default-date').getBoundingClientRect(),leading=n.querySelector(':scope > [data-as="leading"]').getBoundingClientRect(),trailing=n.querySelector(':scope > [data-as="trailing"]').getBoundingClientRect(),label=n.querySelector(':scope > [data-as="label"]').getBoundingClientRect();return {gaps:[control.left-leading.right,trailing.left-control.right],sameRow:[leading,trailing].every(b=>Math.abs(b.top+b.bottom-control.top-control.bottom)<1),labelAbove:label.bottom<=control.top+.5};});
  assert.ok(fit.sameRow,JSON.stringify(fit));assert.ok(fit.labelAbove);assert.ok(fit.gaps.every(g=>g>=4));
  assert.equal(await field.locator('input').inputValue(),'2026-02-01');
 }
}
await page.getByRole('button',{name:'Package date action',exact:true}).click();assert.equal(await page.getByTestId('package-field-actions').textContent(),'1');
await page.evaluate(()=>{document.documentElement.style.fontSize='';document.documentElement.style.removeProperty('--gap-scale');});
console.log('PASS: tarball default Field keeps label above and external graphic/date/action on one row at 16/8px, scaled gaps and narrow/recovery widths');

// 默认列表标签通过实际安装包验证视口内的文字、附件和完整选择值。
await page.setViewportSize({width:360,height:720});
const longChoice='Complete package workspace name with a searchable distinctive TailToken';
const listTrigger=page.getByRole('combobox',{name:'Package long choices',exact:true});await listTrigger.click();
const longOption=page.getByRole('option',{name:longChoice,exact:true});await longOption.waitFor();
assert.equal(await longOption.locator('.package-list-label').count(),1);
for(const fontSize of ['16px','8px']){
 await page.evaluate(size=>{document.documentElement.style.fontSize=size;document.documentElement.style.setProperty('--gap-scale','.25');},fontSize);
 await page.waitForFunction(()=>{const n=document.querySelector('.snowui-listbox [role="option"][aria-selected="true"]'),text=n.querySelector('.snowui-text').getBoundingClientRect(),check=n.querySelector('.snowui-menu-item-check').getBoundingClientRect(),panel=n.closest('.snowui-listbox-portal-anchor').getBoundingClientRect();return check.left-text.right>=4&&check.right<=Math.min(panel.right,window.innerWidth-8)+.6;});
}
await page.locator('.snowui-listbox-header input').fill('TailToken');await longOption.waitFor();await longOption.click();assert.equal(await listTrigger.locator('.snowui-select-value').textContent(),longChoice);
await page.setViewportSize({width:1280,height:720});await page.evaluate(()=>{document.documentElement.style.fontSize='';document.documentElement.style.removeProperty('--gap-scale');});
console.log('PASS: tarball Listbox typed Text part, complete registered label, 360px viewport, 16/8px scaled gaps, visible check attachment, tail search and selection');
// 搜索入口固定单行与路径容器的原换行合同采用不同所有者。
const packageBox=page.getByRole('button',{name:'Complete package search query',exact:true});await packageBox.waitFor();
const packagePath=page.getByRole('navigation',{name:'Package page path',exact:true});await packagePath.waitFor();
for(const fontSize of ['16px','8px']){
 await page.evaluate(size=>{document.documentElement.style.fontSize=size;document.documentElement.style.setProperty('--gap-scale','.25');},fontSize);
 const boxGaps=await packageBox.evaluate(n=>{const a=n.querySelector('[data-as="leading"]').getBoundingClientRect(),b=n.querySelector('.snowui-search-box-content').getBoundingClientRect(),c=n.querySelector('[data-as="trailing"]').getBoundingClientRect();return [b.left-a.right,c.left-b.right];});assert.ok(boxGaps.every(gap=>gap>=4));
 const pathGap=await packagePath.evaluate(n=>{const a=n.querySelector('[data-as="item"]').getBoundingClientRect(),b=n.querySelector('[data-as="separator"]').getBoundingClientRect();return b.left-a.right;});assert.ok(pathGap>=4);assert.equal(await packagePath.evaluate(n=>getComputedStyle(n).flexWrap),'nowrap');
}
assert.equal(await packagePath.locator('[data-as="item"]').last().getAttribute('aria-current'),'page');assert.equal(await packagePath.locator('[data-as="separator"]').getAttribute('aria-hidden'),'true');
await page.evaluate(()=>{document.documentElement.style.fontSize='';document.documentElement.style.removeProperty('--gap-scale');});
console.log('PASS: tarball SearchBox and Breadcrumb public gap types, 16/8px effective spacing, complete trigger name, single-line path default and current-page/separator semantics');
// 新增生命周期与通知队列用例必须走实际安装包，不能解析维护工作区源码。
const pagination=page.getByRole('navigation',{name:'Package pagination',exact:true});
let generation=0,callbacks=0,serial=0;
for(const reducedMotion of ['no-preference','reduce']) {
 await page.emulateMedia({reducedMotion});
 for(const composition of ['built-in','explicit'])for(const responsive of ['auto','none']) {
  await page.getByRole('combobox',{name:'Package pagination composition',exact:true}).selectOption(composition);
  await page.getByRole('combobox',{name:'Package pagination responsive',exact:true}).selectOption(responsive);
  for(let cycle=0;cycle<3;cycle++) {
   await pagination.locator('[aria-current="page"]').filter({hasText:/^1$/}).waitFor();
   await pagination.locator('[data-page="2"]').click();
   await pagination.locator('[aria-current="page"]').filter({hasText:/^2$/}).waitFor();
   await page.getByRole('button',{name:'Dispose package pagination',exact:true}).click();
   await pagination.waitFor({state:'detached'});
   assert.equal(await page.getByTestId('package-pagination-state').textContent(),`Instance ${generation}, page 4, page size 10`);
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   assert.deepEqual(errors,[]);
   await page.getByRole('button',{name:'Restore package pagination',exact:true}).click();generation++;
   await pagination.locator('[aria-current="page"]').filter({hasText:/^1$/}).waitFor();
  }
 }
 for(const position of ['top','top-left','top-right','bottom','bottom-left','bottom-right']) {
  await page.getByRole('combobox',{name:'Package notification position',exact:true}).selectOption(position);
  await page.getByRole('button',{name:'Package timed',exact:true}).click();
  await page.mouse.move(1,1);
  await page.locator('.snowui-toaster-slot').filter({hasText:'Package timed notification'}).waitFor({state:'detached'});
  await page.getByTestId('package-notification-dismissed').filter({hasText:new RegExp(`^${++callbacks}$`)}).waitFor();
  await page.getByRole('button',{name:'Package persistent',exact:true}).click();
  await page.locator('.snowui-toaster-slot').filter({hasText:'Package persistent notification'}).waitFor();
  await page.getByRole('button',{name:'Package clear notifications',exact:true}).click();
  await page.locator('.snowui-toaster-slot').filter({hasText:'Package persistent notification'}).waitFor({state:'detached'});
  await page.getByTestId('package-notification-dismissed').filter({hasText:new RegExp(`^${++callbacks}$`)}).waitFor();
 }
 await page.getByRole('button',{name:'Package four notifications',exact:true}).click();
 await page.locator('.snowui-toaster-slot').filter({hasText:`Package revision ${serial+4}`}).waitFor();
 await page.locator('.snowui-toaster-slot').filter({hasText:`Package revision ${serial+1}`}).waitFor({state:'detached'});
 await page.getByTestId('package-notification-dismissed').filter({hasText:new RegExp(`^${++callbacks}$`)}).waitFor();
 await page.getByRole('button',{name:'Package clear notifications',exact:true}).click();
 callbacks+=3;serial+=4;
 await page.getByTestId('package-notification-dismissed').filter({hasText:new RegExp(`^${callbacks}$`)}).waitFor();
 assert.equal(await page.locator('.snowui-toaster-slot').filter({hasText:/Package revision /}).count(),0);
}
console.log('PASS: tarball Pagination 8 lifecycle combinations / 24 teardown-remount cycles; Toast 6 positions / 2 motion modes, exit cleanup, next enqueue, push-out and exact dismissal callbacks');
// 仅使用真实tarball和随包默认图标；不从资源包或兄弟源码补入实现。
assert.ok(html.includes('Package accordion body remains ordinary prose'));
const packageAccordion=page.locator('.package-builtin-accordion');
const packageAccordionTitle=packageAccordion.getByRole('button',{name:'Complete package accordion installation and delivery settings',exact:true});
await packageAccordionTitle.waitFor();
assert.equal(await packageAccordion.locator('.snowui-accordion-title-item > .package-accordion-label').count(),2);
assert.equal(await page.locator('.package-explicit-accordion .package-accordion-must-not-leak').count(),0);
for(const font of [16,8]){
 await page.evaluate(font=>{document.documentElement.style.fontSize=`${font}px`;document.documentElement.style.setProperty('--gap-scale','.25');},font);
 for(const width of [320,180,120,320]){
  await page.locator('.package-builtin-accordion, .package-explicit-accordion, .package-minus-accordion').evaluateAll((nodes,width)=>nodes.forEach(n=>n.style.width=`${width}px`),width);
  await page.waitForFunction(()=>[...document.querySelectorAll('.package-builtin-accordion .snowui-accordion-title-item, .package-explicit-accordion .snowui-accordion-title-item, .package-minus-accordion .snowui-accordion-title-item')].every(title=>{
   const rects=[...title.children].filter(n=>!['STYLE','SCRIPT'].includes(n.tagName)&&getComputedStyle(n).position!=='absolute').map(n=>{const r=n.getBoundingClientRect();if(!n.classList.contains('snowui-accordion-default-indicator'))return r;const c=getComputedStyle(n),w=parseFloat(c.width),h=parseFloat(c.height),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;return{left:x-w/2,right:x+w/2,top:y-h/2,bottom:y+h/2,width:w,height:h};}).filter(r=>r.width>0&&r.height>0).sort((a,b)=>a.left-b.left);
   const text=title.querySelector(':scope > .snowui-text'),indicator=getComputedStyle(title.querySelector('.snowui-accordion-default-indicator'));
   return rects.length>=2&&rects.slice(1).every((r,i)=>r.left-rects[i].right>=4)&&rects.every(r=>Math.abs(r.top+r.bottom-rects[0].top-rects[0].bottom)<1)&&parseFloat(indicator.width)>=12&&parseFloat(indicator.height)>=12&&text.getBoundingClientRect().height<=parseFloat(getComputedStyle(text).lineHeight)+.5;
  }));
  assert.equal(await packageAccordionTitle.getAttribute('aria-expanded'),'true');
 }
}
const packagePlus=await packageAccordion.locator('.snowui-accordion-default-indicator svg').first().evaluate(n=>{const box=n.getBBox();return {viewBox:n.getAttribute('viewBox'),box:[box.x,box.y,box.width,box.height]};});
assert.deepEqual(packagePlus,{viewBox:'0 0 32 32',box:[4,4,24,24]});
const packageMinus=await page.locator('.package-minus-accordion .snowui-accordion-default-indicator svg').evaluate(n=>{const box=n.getBBox();return {viewBox:n.getAttribute('viewBox'),box:[box.x,box.y,box.width,box.height]};});
assert.deepEqual(packageMinus,{viewBox:'0 0 32 32',box:[4,15,24,2]});
await packageAccordionTitle.click();await page.waitForFunction(()=>document.querySelector('[data-testid="package-accordion-state"]')?.textContent==='/1');await packageAccordionTitle.press('Enter');await page.waitForFunction(()=>document.querySelector('[data-testid="package-accordion-state"]')?.textContent==='0/2');await packageAccordion.locator('.snowui-accordion-content').first().click({position:{x:4,y:4}});assert.equal(await packageAccordionTitle.getAttribute('aria-expanded'),'true');assert.equal(await page.getByTestId('package-accordion-state').textContent(),'0/2');
await page.evaluate(()=>document.documentElement.style.fontSize='16px');
console.log('PASS: tarball Accordion built-in title Text part, explicit ownership, 16/8px and 320/180/120/recovery, complete names, 4px/12px layout floors, original plus/minus geometry, binding callbacks and prose click isolation');

await page.locator('#package-show-side-panel').click();
const packagePanel=page.getByRole('dialog',{name:'Complete package panel installation and delivery settings',exact:true});await packagePanel.waitFor();
for(const font of [16,8]){
 await page.evaluate(font=>{document.documentElement.style.fontSize=`${font}px`;document.documentElement.style.setProperty('--gap-scale','.25');},font);
 await page.waitForFunction(()=>{const group=document.querySelector('.package-side-panel .snowui-side-panel-title-group'),title=group.querySelector('.snowui-side-panel-title').getBoundingClientRect(),close=group.querySelector('.snowui-side-panel-close').getBoundingClientRect();return close.left-title.right>=4&&close.width>=12&&title.width>0&&Math.abs(title.top+title.bottom-close.top-close.bottom)<1;});
}
await packagePanel.evaluate(n=>n.style.setProperty('--snowui-side-panel-toolbar-gap','24px'));
assert.equal(await packagePanel.locator('.snowui-side-panel-title-group').evaluate(n=>{const a=n.querySelector('.snowui-side-panel-title').getBoundingClientRect(),b=n.querySelector('.snowui-side-panel-close').getBoundingClientRect();return b.left-a.right;}),24);
await packagePanel.evaluate(n=>n.style.removeProperty('--snowui-side-panel-toolbar-gap'));
const packagePanelDraft=packagePanel.getByRole('textbox',{name:'Package panel draft',exact:true});await packagePanelDraft.fill('Unsaved tarball panel draft');const packagePanelNode=await packagePanel.elementHandle();
await packagePanel.locator('.snowui-side-panel-toolbar-top .snowui-side-panel-toolbar-group .snowui-button').first().click();await page.waitForFunction(()=>document.querySelector('.package-side-panel')?.dataset.placement==='inline');assert.equal(await packagePanelDraft.inputValue(),'Unsaved tarball panel draft');assert.equal(await packagePanel.evaluate((n,prior)=>n===prior,packagePanelNode),true);
await packagePanel.locator('.snowui-side-panel-toolbar-top .snowui-side-panel-toolbar-group .snowui-button').first().click();await page.waitForFunction(()=>document.querySelector('.package-side-panel')?.dataset.placement==='floating');assert.equal(await packagePanelDraft.inputValue(),'Unsaved tarball panel draft');await packagePanel.locator('.snowui-side-panel-close').click();await packagePanel.waitFor({state:'detached'});
await page.evaluate(()=>{document.documentElement.style.fontSize='16px';document.documentElement.style.removeProperty('--gap-scale');});
console.log('PASS: tarball SidePanel title/close 4px and 12px at 16/8px, larger 24px override, complete panel name, stable portal identity and unsaved draft across placement and close');

await page.emulateMedia({reducedMotion:'reduce'});
const packageTooltip=page.locator('.snowui-tooltip-portal');const packageTooltipRow=packageTooltip.locator('.package-tooltip-row');
for(const font of [16,8]){
 // 根字号变化会移动触发器和浮层；每个字号从真实重新悬停开始，不把离开后的关闭当作悬停失败。
 await page.mouse.move(0,0);await packageTooltip.waitFor({state:'detached'});
 await page.evaluate(font=>{document.documentElement.style.fontSize=`${font}px`;document.documentElement.style.setProperty('--gap-scale','.25');},font);
 await page.locator('#package-tooltip-trigger').hover();await packageTooltip.waitFor();await packageTooltipRow.waitFor();
 const badgeSize=await packageTooltipRow.locator('.snowui-badge').evaluate(n=>n.getBoundingClientRect().width);
 for(const width of [320,180,120,80,320]){
  await packageTooltipRow.evaluate((n,width)=>n.style.width=`${width}px`,width);
  await page.waitForFunction(()=>{const row=document.querySelector('.package-tooltip-row'),a=row.querySelector('.package-tooltip-label').getBoundingClientRect(),b=row.querySelector('.snowui-badge').getBoundingClientRect(),line=parseFloat(getComputedStyle(row.querySelector('.package-tooltip-label')).lineHeight);return b.left-a.right>=4&&a.width>0&&a.height<=line+.5&&Math.abs(a.top+a.bottom-b.top-b.bottom)<1;});
  assert.ok(Math.abs(await packageTooltipRow.locator('.snowui-badge').evaluate(n=>n.getBoundingClientRect().width)-badgeSize)<.5);
  const packageTooltipLabel=packageTooltipRow.locator('.package-tooltip-label');assert.equal(await packageTooltipLabel.evaluate(n=>{const clone=n.cloneNode(true);clone.querySelectorAll('[aria-hidden="true"],script,style').forEach(n=>n.remove());return clone.textContent.trim();}),'Complete package build status');
  if(width===80){await packageTooltipLabel.hover();await page.waitForTimeout(500);assert.equal(await packageTooltipRow.isVisible(),true);assert.equal(await packageTooltip.locator('.package-tooltip-prose').isVisible(),true);}
 }
}
await page.mouse.move(0,0);await packageTooltip.waitFor({state:'detached'});await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{document.documentElement.style.fontSize='16px';document.documentElement.style.removeProperty('--gap-scale');});
console.log('PASS: tarball Tooltip rich-label composition keeps 4px, Badge canvas, complete accessible text, original prose and stable content hover at 16/8px and 320/180/120/80/recovery without registering a duplicate Text tooltip');

const packageSidebar=page.locator('[data-package-sidebar]'),packageFooter=packageSidebar.locator('.snowui-sidebar-footer > [data-as="footer"]');
for(const font of [16,8]){
 await page.evaluate(font=>{document.documentElement.style.fontSize=`${font}px`;document.documentElement.style.setProperty('--gap-scale','.25');},font);
 const avatar=packageFooter.locator(':scope > .snowui-avatar'),width=await avatar.evaluate(n=>n.getBoundingClientRect().width);
 for(const size of [180,120,80,60,180]){
  await packageFooter.evaluate((n,size)=>n.style.width=`${size}px`,size);
  const q=await packageFooter.evaluate(n=>{const a=n.querySelector(':scope > .snowui-avatar').getBoundingClientRect(),b=n.querySelector(':scope > .snowui-text').getBoundingClientRect(),r=n.getBoundingClientRect();return{gap:b.left-a.right,sameRow:Math.abs(a.top+a.bottom-b.top-b.bottom)<1,inside:a.left>=r.left-.5&&b.right<=r.right+.5,width:b.width};});assert.ok(q.gap>=4&&q.sameRow&&q.inside&&q.width>0,JSON.stringify(q));
  assert.ok(Math.abs(await avatar.evaluate(n=>n.getBoundingClientRect().width)-width)<.5);
  const text=await packageFooter.locator(':scope > .snowui-text').evaluate(n=>{const c=n.cloneNode(true);c.querySelectorAll('[aria-hidden="true"],script,style').forEach(n=>n.remove());return c.textContent.trim();});assert.equal(text,'Complete package current user name');
 }
 await packageSidebar.evaluate(n=>n.style.setProperty('--snowui-sidebar-footer-gap-override','24px'));
 assert.equal(await packageFooter.evaluate(n=>parseFloat(getComputedStyle(n).columnGap)),24);
 await packageSidebar.evaluate(n=>n.style.removeProperty('--snowui-sidebar-footer-gap-override'));
}
await packageFooter.evaluate(n=>n.style.removeProperty('width'));
await packageSidebar.hover();await packageSidebar.getByRole('button',{name:'收起侧边栏',exact:true}).click();await packageSidebar.waitFor({state:'visible'});assert.equal(await packageSidebar.getAttribute('data-collapsed'),'true');assert.equal(await packageSidebar.locator('.snowui-sidebar-footer').getAttribute('aria-hidden'),'true');await packageSidebar.hover();await packageSidebar.getByRole('button',{name:'展开侧边栏',exact:true}).click();assert.equal(await packageSidebar.getAttribute('data-collapsed'),'false');
await page.evaluate(()=>{document.documentElement.style.removeProperty('font-size');document.documentElement.style.removeProperty('--gap-scale');});
console.log('PASS: tarball Sidebar explicit footer 4px, stable Avatar, complete truncated user name, 16/8px and 180/120/80/60/recovery, 24px override and original collapse/reopen');

await page.emulateMedia({reducedMotion:'reduce'});await page.mouse.move(0,0);
for(const font of[16,8,20])for(const textScale of[.5,1,2]){
 await page.evaluate(({font,textScale})=>{document.documentElement.style.fontSize=`${font}px`;document.documentElement.style.setProperty('--text-scale',String(textScale));},{font,textScale});
 const boxes=await page.locator('[data-package-brand] .snowui-snow-ui-logo-wordmark').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect(),letters=[...n.querySelectorAll('.snowui-logo-letter > svg')].map(n=>n.getBoundingClientRect());return{height:r.height,font:parseFloat(getComputedStyle(n).fontSize),count:letters.length,inside:letters.every(b=>b.left>=r.left-.5&&b.right<=r.right+.5&&b.top>=r.top-.5&&b.bottom<=r.bottom+.5),paintHeight:Math.max(...letters.map(b=>b.height))};}));assert.equal(boxes.length,3);for(const box of boxes){assert.equal(box.count,6);assert.ok(box.inside,JSON.stringify(box));assert.ok(Math.abs(box.paintHeight-box.height)<.1,JSON.stringify(box));}
}
await page.evaluate(()=>{document.documentElement.style.removeProperty('font-size');document.documentElement.style.removeProperty('--text-scale');});
console.log('PASS: tarball SnowUILogo text/horizontal/vertical canvases at root 16/8/20 and text-scale .5/1/2, proportional drawing, compact and exact glyph containment without changing body-text floors');

const packageTagGroup=page.locator('[data-package-tag-group]'),packageTags=packageTagGroup.locator('.snowui-tag');await page.emulateMedia({reducedMotion:'reduce'});await page.mouse.move(0,0);
for(const font of[16,8]){
 await page.evaluate(font=>{document.documentElement.style.fontSize=`${font}px`;document.documentElement.style.setProperty('--gap-scale','.25');},font);
 for(const width of[320,180,120,80,320]){
  await packageTagGroup.evaluate((n,width)=>n.style.width=`${width}px`,width);
  const q=await packageTags.evaluateAll(nodes=>{const r=nodes.map(n=>(n.querySelector('.snowui-tag-arrow-shape')??n).getBoundingClientRect()).sort((a,b)=>a.left-b.left);return{sameRow:r.every(b=>Math.abs(b.top+b.bottom-r[0].top-r[0].bottom)<1),gaps:r.slice(1).map((b,i)=>b.left-r[i].right),internal:nodes.map(n=>parseFloat(getComputedStyle(n).columnGap))};});assert.ok(q.sameRow&&q.gaps.every(g=>g>=3.99)&&q.internal.every(g=>g===0),JSON.stringify(q));
  for(let i=0;i<3;i++){await packageTags.nth(i).scrollIntoViewIfNeeded();}
 }
}
const toggled=packageTags.first();await toggled.scrollIntoViewIfNeeded();await toggled.click();assert.equal(await toggled.getAttribute('aria-pressed'),'true');await toggled.click();assert.equal(await toggled.getAttribute('aria-pressed'),'false');const closed=packageTags.last();await closed.scrollIntoViewIfNeeded();await closed.hover();await closed.getByRole('button',{name:'关闭标签',exact:true}).click();assert.equal(await packageTags.count(),2);await packageTagGroup.getByRole('button',{name:'Reset package tags',exact:true}).click();assert.equal(await packageTags.count(),3);
await page.evaluate(()=>{document.documentElement.style.removeProperty('font-size');document.documentElement.style.removeProperty('--gap-scale');});
console.log('PASS: tarball Tag groups keep 4px outside and zero inside, exact fractional arrow canvases including content-box, horizontal narrow/recovery, toggle, close and reset');
const packageToast=page.locator('.package-line-toast');
for(const font of[16,8]){
 await page.evaluate(font=>{document.documentElement.style.fontSize=`${font}px`;document.documentElement.style.setProperty('--gap-scale','.25');},font);
 for(const width of[320,180,120,80,320]){
  await packageToast.evaluate((n,width)=>n.style.width=`${width}px`,width);
  const q=await packageToast.evaluate(n=>{const a=n.querySelector('.snowui-toast-builtin-icon').getBoundingClientRect(),b=n.querySelector(':scope > .snowui-text').getBoundingClientRect();return{gap:b.left-a.right,sameRow:Math.abs(a.top+a.bottom-b.top-b.bottom)<1,contained:b.right<=n.getBoundingClientRect().right+.5};});assert.ok(q.gap>=4&&q.sameRow&&q.contained,JSON.stringify(q));
 }
 await packageToast.evaluate(n=>n.style.setProperty('--snowui-toast-gap-override','24px'));assert.equal(await packageToast.evaluate(n=>parseFloat(getComputedStyle(n).columnGap)),24);await packageToast.evaluate(n=>n.style.removeProperty('--snowui-toast-gap-override'));
}
const richTexts=page.locator('.package-rich-toast > .snowui-frame > .snowui-text');assert.equal(await richTexts.count(),2);assert.ok((await richTexts.nth(1).boundingBox()).y>(await richTexts.nth(0).boundingBox()).y);
await page.evaluate(()=>{document.documentElement.style.removeProperty('font-size');document.documentElement.style.removeProperty('--gap-scale');});
console.log('PASS: tarball Toast single-line 4px, complete text, narrow/recovery, 24px override and original rich multiline body');
const packageSort=page.locator('.package-sort-head .snowui-table-sort');
for(const font of[16,8]){
 await page.evaluate(font=>{document.documentElement.style.fontSize=`${font}px`;document.documentElement.style.setProperty('--gap-scale','.25');},font);
 const q=await packageSort.evaluate(n=>{const a=n.querySelector('.snowui-table-head-content').getBoundingClientRect(),b=n.querySelector('.snowui-table-sort-icon').getBoundingClientRect();return{gap:b.left-a.right,sameRow:Math.abs(a.top+a.bottom-b.top-b.bottom)<1,contained:b.right<=n.getBoundingClientRect().right+.5};});assert.ok(q.gap>=4&&q.sameRow&&q.contained,JSON.stringify(q));
 await page.locator('.package-sort-head .snowui-table-head-indicator').dblclick();assert.ok(await packageSort.evaluate(n=>{const t=n.querySelector('.snowui-table-head-content');return t.scrollWidth<=t.clientWidth+1;}));
}
await page.evaluate(()=>{document.documentElement.style.removeProperty('font-size');document.documentElement.style.removeProperty('--gap-scale');});
console.log('PASS: tarball TableHead effective 4px sort gap, single-line title and Table double-click fit without truncation at 16/8px');
await page.getByRole('button',{name:'Package long notification',exact:true}).click();const longNotification=page.locator('.package-long-notification');await longNotification.waitFor();
for(const font of[16,8]){
 await page.evaluate(font=>{document.documentElement.style.fontSize=`${font}px`;document.documentElement.style.setProperty('--gap-scale','.25');},font);
 for(const width of[320,180,120,80,320]){
  await longNotification.evaluate((n,width)=>n.style.width=`${width}px`,width);
  const q=await longNotification.evaluate(n=>{const a=n.querySelector('.snowui-toast-builtin-icon').getBoundingClientRect(),t=n.querySelector('.package-generated-notification-label'),b=t.getBoundingClientRect();return{gap:b.left-a.right,sameRow:Math.abs(a.top+a.bottom-b.top-b.bottom)<1,height:b.height,lineHeight:parseFloat(getComputedStyle(t).lineHeight),contained:b.right<=n.getBoundingClientRect().right+.5};});assert.ok(q.gap>=4&&q.sameRow&&q.height>=q.lineHeight-.5&&q.contained,JSON.stringify(q));
 }
}
await page.getByRole('button',{name:'Package default long notification',exact:true}).click();const defaultLongNotification=page.locator('.package-default-long-notification');await defaultLongNotification.waitFor();
await page.evaluate(()=>{document.documentElement.style.removeProperty('font-size');document.documentElement.style.removeProperty('--gap-scale');});
for(const width of[480,180]){
 await defaultLongNotification.evaluate((n,width)=>n.style.width=`${width}px`,width);
 const q=await defaultLongNotification.evaluate(n=>{const host=n.getBoundingClientRect(),a=n.querySelector('.snowui-toast-builtin-icon').getBoundingClientRect(),t=n.querySelector('.package-generated-notification-label'),b=t.getBoundingClientRect(),lh=parseFloat(getComputedStyle(t).lineHeight);return{gap:b.left-a.right,firstLineAligned:Math.abs((a.top+a.bottom)/2-(b.top+lh/2))<1.5,symmetricPadding:Math.abs((b.top-host.top)-(host.bottom-b.bottom))<1.5,height:b.height,lineHeight:lh,contained:b.right<=host.right+.5};});
 assert.ok(q.gap>=4&&q.firstLineAligned&&q.symmetricPadding&&(width===180?q.height>q.lineHeight*1.5:true)&&q.contained,JSON.stringify(q));
}
await page.getByRole('button',{name:'Package complex notification',exact:true}).click();const explicitNotification=page.locator('.package-explicit-notification');await explicitNotification.waitFor();assert.equal(await explicitNotification.getAttribute('data-single-line'),null);assert.equal(await explicitNotification.locator('.package-generated-notification-label').count(),0);const explicitTexts=explicitNotification.locator(':scope > .snowui-frame > .snowui-text');assert.equal(await explicitTexts.count(),2);assert.ok((await explicitTexts.nth(1).boundingBox()).y>(await explicitTexts.nth(0).boundingBox()).y);
await page.getByRole('button',{name:'Package clear notifications',exact:true}).click();await explicitNotification.waitFor({state:'detached'});await defaultLongNotification.waitFor({state:'detached'});await longNotification.waitFor({state:'detached'});await page.evaluate(()=>{document.documentElement.style.removeProperty('font-size');document.documentElement.style.removeProperty('--gap-scale');});
for(let cycle=0;cycle<8;cycle++){
 await page.mouse.move(0,0);await page.getByRole('button',{name:'Package long notification',exact:true}).click();await longNotification.waitFor();await longNotification.evaluate(n=>n.style.width='120px');await page.getByRole('button',{name:'Package complex notification',exact:true}).click();await explicitNotification.waitFor();await page.getByRole('button',{name:'Package clear notifications',exact:true}).click();await explicitNotification.waitFor({state:'detached'});await longNotification.waitFor({state:'detached'});
}
assert.deepEqual(errors,[],'notification source teardown must not read an inert derived');
console.log('PASS: tarball Toaster generated Text part, multiline wrapping with firstLine alignment and symmetric padding, explicit multiline children isolated from parts.Text and unchanged queue lifecycle');
const packageToolbar=page.locator('.package-narrow-toolbar');
for(const font of[16,8]){
 await page.evaluate(font=>{document.documentElement.style.fontSize=`${font}px`;document.documentElement.style.setProperty('--gap-scale','.25');},font);
 for(const width of[320,180,120,80,320]){
  await packageToolbar.evaluate((n,width)=>n.style.width=`${width}px`,width);
  const q=await packageToolbar.evaluate(n=>{const a=n.querySelector('.snowui-table-toolbar-selection').getBoundingClientRect(),b=n.querySelector('.snowui-table-toolbar-bulk > .snowui-button').getBoundingClientRect();return{gap:b.left-a.right,sameRow:Math.abs(a.top+a.bottom-b.top-b.bottom)<1};});assert.ok(q.gap>=4&&q.sameRow,JSON.stringify(q));
 }
}
await packageToolbar.evaluate(n=>{n.style.width='80px';n.scrollLeft=n.scrollWidth;});await page.waitForFunction(()=>{const n=document.querySelector('.package-narrow-toolbar'),t=n.querySelector('.snowui-table-toolbar-scrollbar'),r=n.getBoundingClientRect(),b=t.getBoundingClientRect();return n.scrollLeft>0&&t.dataset.visible==='true'&&Math.abs(b.left-r.left-4)<1&&b.right<=r.right+.5;});
const packageTrack=packageToolbar.locator('.snowui-table-toolbar-scrollbar');assert.ok((await packageTrack.boundingBox()).y>=(await packageToolbar.locator('.snowui-table-toolbar-bulk').boundingBox()).y+(await packageToolbar.locator('.snowui-table-toolbar-bulk').boundingBox()).height+4);
for(const label of['Package copy selection','Package delete selection']){const control=page.getByRole('button',{name:label,exact:true});await control.scrollIntoViewIfNeeded();await control.click();}
assert.equal(await page.getByTestId('package-toolbar-results').textContent(),'1/1/2');const packageClear=page.getByRole('button',{name:'Package clear selection',exact:true});await packageClear.scrollIntoViewIfNeeded();await packageClear.click();await page.waitForFunction(()=>document.querySelector('[data-testid="package-toolbar-results"]').textContent==='1/1/0');await page.waitForFunction(()=>document.querySelector('.package-narrow-toolbar .snowui-table-toolbar-scrollbar').dataset.visible==='false');
await page.evaluate(()=>{document.documentElement.style.removeProperty('font-size');document.documentElement.style.removeProperty('--gap-scale');});
console.log('PASS: tarball TableToolbar 4px count/action gap, native local scrolling at 80px, pinned shared track below controls, 16/8px recovery and copy/delete/clear exactly once');
await page.emulateMedia({reducedMotion:'no-preference'});
await page.locator('[data-package-time-trigger="status"]').hover();await page.locator('.snowui-tooltip-portal [data-package-time-content="status"]').waitFor({state:'visible'});await page.waitForFunction(()=>{const el=document.querySelector('.snowui-tooltip-portal');return el&&el.getAnimations({subtree:true}).every(a=>a.playState!=='running');});
await page.evaluate(()=>{window.__packageTimelineSamples=[];window.__packageNativeRaf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=callback=>window.__packageNativeRaf(timestamp=>{callback(timestamp-50);queueMicrotask(()=>{const shell=document.querySelector('.snowui-tooltip-motion-shell');if(shell?.dataset.switchPhase!=='moving')return;const layers=[...document.querySelectorAll('.snowui-tooltip-content-layer')];window.__packageTimelineSamples.push({layers:layers.length,values:[shell.style.getPropertyValue('--snowui-tooltip-motion-x'),shell.style.getPropertyValue('--snowui-tooltip-motion-y'),...layers.flatMap(n=>[n.style.getPropertyValue('--snowui-tooltip-layer-x'),n.style.getPropertyValue('--snowui-tooltip-layer-y')])]});});});});
try{await page.locator('[data-package-time-trigger="shortcut"]').hover();await page.waitForFunction(()=>window.__packageTimelineSamples.length>0);await page.waitForFunction(()=>document.querySelector('.snowui-tooltip-motion-shell')?.dataset.switchPhase==='idle');const samples=await page.evaluate(()=>window.__packageTimelineSamples);assert.ok(samples.some(s=>s.layers===2),'必须实际覆盖新旧两层移动帧');assert.deepEqual(samples.filter(s=>s.values.some(v=>!Number.isFinite(parseFloat(v)))),[],'提前帧时间不能生成NaN坐标');assert.equal(await page.locator('.snowui-tooltip-portal [data-tooltip-layer="outgoing"]').count(),0);}finally{await page.evaluate(()=>{window.requestAnimationFrame=window.__packageNativeRaf;delete window.__packageNativeRaf;delete window.__packageTimelineSamples;});}
console.log('PASS: tarball Tooltip early animation-frame timestamps retain finite shell/content coordinates and complete the original joined-content lifecycle');
await page.emulateMedia({reducedMotion:'reduce'});
const packageCode=page.locator('.package-inline-code'),packageCodeWidth=page.locator('[data-package-code-width]');
for(const font of[16,8]){await page.evaluate(font=>{document.documentElement.style.fontSize=`${font}px`;document.documentElement.style.setProperty('--gap-scale','.25');},font);const originalLeadingWidth=await packageCode.locator('.snowui-code-block-single-line-leading').evaluate(n=>n.getBoundingClientRect().width);for(const width of[320,180,120,80,320]){await packageCodeWidth.evaluate((n,w)=>n.style.width=`${w}px`,width);const q=await packageCode.evaluate(n=>{const a=n.querySelector('.snowui-code-block-single-line-leading').getBoundingClientRect(),c=n.querySelector('.snowui-code-block-single-line-content').getBoundingClientRect(),b=n.querySelector('.snowui-code-block-single-line-trailing').getBoundingClientRect();return{gap:parseFloat(getComputedStyle(n).columnGap),gaps:[c.left-a.right,b.left-c.right],widths:[a.width,c.width,b.width]};});assert.ok(q.gap>=4&&q.gaps.every(g=>g>=4)&&q.widths.every(w=>w>0),JSON.stringify(q));assert.equal(await packageCode.locator('.snowui-code-block-single-line-leading').evaluate(n=>n.getBoundingClientRect().width),originalLeadingWidth);const viewport=packageCode.locator('.snowui-code-block-single-line-content');await viewport.evaluate(n=>n.scrollLeft=n.scrollWidth);assert.ok(await viewport.evaluate(n=>n.scrollLeft>0));const short=await page.locator('.package-short-code').evaluate(n=>{const r=n.getBoundingClientRect(),t=n.querySelector('.snowui-code-block-single-line-trailing').getBoundingClientRect();return Math.abs(r.right-t.right-parseFloat(getComputedStyle(n).paddingRight));});assert.ok(short<=.5);assert.ok(await page.locator('.package-code-default .snowui-code-block-toolbar').evaluate(n=>parseFloat(getComputedStyle(n).columnGap)>=4));}await packageCodeWidth.evaluate(n=>n.style.width='1024px');for(const override of['0px','24px']){await packageCode.evaluate((n,v)=>n.style.setProperty('--snowui-code-block-gap-override',v),override);await page.waitForFunction(expected=>parseFloat(getComputedStyle(document.querySelector('.package-inline-code')).columnGap)===expected,override==='0px'?4:24);}await packageCode.evaluate(n=>n.style.removeProperty('--snowui-code-block-gap-override'));}
const packageExpand=page.locator('.package-code-default .snowui-code-block-toolbar button').last();await packageExpand.focus();await packageExpand.press('Enter');await page.locator('.snowui-code-block-fullscreen').waitFor({state:'visible'});assert.ok(await page.locator('.snowui-code-block-fullscreen .snowui-code-block-toolbar').evaluate(n=>parseFloat(getComputedStyle(n).columnGap)>=4));const packageCollapse=page.locator('.snowui-code-block-fullscreen .snowui-code-block-toolbar button').last();await packageCollapse.focus();await packageCollapse.press('Enter');await page.locator('.snowui-code-block-fullscreen').waitFor({state:'detached'});
await page.evaluate(()=>{window.__packageClipboardDescriptor=Object.getOwnPropertyDescriptor(navigator,'clipboard');Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{window.__packageCodeCopied=value;}}});});try{await packageCode.locator('.snowui-code-block-single-line-trailing button').click();await page.waitForFunction(()=>window.__packageCodeCopied===document.querySelector('[data-testid="package-code-source"]').textContent);}finally{await page.evaluate(()=>{if(window.__packageClipboardDescriptor)Object.defineProperty(navigator,'clipboard',window.__packageClipboardDescriptor);else delete navigator.clipboard;delete window.__packageClipboardDescriptor;delete window.__packageCodeCopied;document.documentElement.style.removeProperty('font-size');document.documentElement.style.removeProperty('--gap-scale');});}
console.log('PASS: tarball CodeBlock 4px code/accessory and language/action gaps, shared fixed single-line direction, short-code Fill, larger overrides, original horizontal scroll, exact copy and fullscreen');

await page.emulateMedia({reducedMotion:'reduce'});
const packageActions=page.locator('.package-gap-actions'),packageActionWidth=page.locator('[data-package-action-width]');
for(const font of[16,8])for(const override of['0px','24px']){
 await page.evaluate(font=>{document.documentElement.style.fontSize=`${font}px`;document.documentElement.style.setProperty('--gap-scale','.25');},font);
 await packageActions.evaluate((n,v)=>n.style.setProperty('--snowui-overflow-actions-gap-override',v),override);
 assert.equal(await packageActions.evaluate(n=>parseFloat(getComputedStyle(n).columnGap)),override==='24px'?24:4);
 await packageActionWidth.evaluate(n=>n.style.width='80px');await packageActions.evaluate(n=>n.scrollIntoView({block:'center'}));const more=page.getByRole('button',{name:'Package gap actions',exact:true});await more.click();await page.getByRole('option',{name:'Archive document',exact:true}).waitFor();const hidden=await packageActions.locator('[data-overflow-mode="hidden"]').count();await packageActionWidth.evaluate(n=>n.style.width='600px');assert.equal(await packageActions.locator('[data-overflow-mode="hidden"]').count(),hidden);await page.getByRole('option',{name:'Archive document',exact:true}).click();await page.waitForFunction(()=>document.querySelectorAll('.package-gap-actions [data-overflow-mode="full"]').length===3);
}
assert.equal(await page.getByTestId('package-gap-action-selected').textContent(),'archive:menu;'.repeat(4));await page.evaluate(()=>{document.documentElement.style.removeProperty('font-size');document.documentElement.style.removeProperty('--gap-scale');});
console.log('PASS: tarball OverflowActions 4px group floor and larger override at 16/8px, real 80px overflow, open-menu freeze, full recovery and exactly-once menu actions');


const packageSliderWidth=page.locator('[data-package-slider-width]');
for(const font of[16,8]){
 await page.evaluate(font=>{document.documentElement.style.fontSize=`${font}px`;document.documentElement.style.setProperty('--gap-scale','.25');},font);
 for(const width of[320,180,120,80,320]){
  await packageSliderWidth.evaluate((n,w)=>n.style.width=`${w}px`,width);
  for(const root of await page.locator('.package-gap-slider,.package-gap-range-slider').all()){
   const q=await root.evaluate(n=>{const t=n.querySelector('.snowui-slider-title').getBoundingClientRect(),v=n.querySelector('.snowui-slider-labels').getBoundingClientRect();return getComputedStyle(n).direction==='rtl'?t.left-v.right:v.left-t.right;});assert.ok(q>=4,String(q));
   assert.equal(await root.locator('.snowui-slider-labels .snowui-text-single-line-visible').textContent(),await root.evaluate(n=>n.classList.contains('package-gap-range-slider')?'85%–100%':'65%'));
  }
  if(width===80){const title=page.locator('.package-gap-slider .snowui-slider-title').first();await page.waitForFunction(()=>document.querySelector('.package-gap-slider .snowui-slider-title')?.dataset.truncated==='true');await title.scrollIntoViewIfNeeded();await title.hover();await page.getByRole('tooltip').filter({hasText:'Complete notification volume setting'}).waitFor();await page.mouse.move(900,10);}
 }
}
assert.equal(await page.locator('.package-gap-slider .package-owned-slider-text').count(),8);assert.equal(await page.locator('.package-explicit-slider .package-owned-slider-text').count(),1);assert.ok(!(await page.locator('.package-explicit-label').getAttribute('class')).includes('package-owned-slider-text'));
const packageSliderInput=page.getByRole('slider',{name:'Package solid ltr volume',exact:true});await packageSliderInput.press('End');assert.equal(await packageSliderInput.inputValue(),'100');await page.waitForFunction(()=>document.querySelector('.package-gap-slider .snowui-slider-labels .snowui-text-single-line-visible')?.textContent==='100%');await page.getByRole('slider',{name:'Package business volume',exact:true}).press('End');assert.equal((await page.locator('.package-explicit-label').textContent()).trim(),'Business label');await page.getByRole('slider',{name:'Package ordinary value',exact:true}).press('ArrowRight');await page.waitForFunction(()=>document.querySelector('.package-ordinary-slider .snowui-text-single-line-visible')?.textContent==='13');
await page.evaluate(()=>{document.documentElement.style.removeProperty('font-size');document.documentElement.style.removeProperty('--gap-scale');});
console.log('PASS: tarball Slider horizontal title/value budgets at 16/8px, LTR/RTL, single/range narrow/recovery, complete title tooltip, unified owned Text and explicit-label isolation, native values and ordinary slider');

for(const font of[16,8])for(const size of['sm','md','lg']){
 await page.evaluate(font=>{document.documentElement.style.fontSize=`${font}px`;document.documentElement.style.setProperty('--gap-scale','.25');},font);await page.getByRole('button',{name:`Package dialog ${size}`,exact:true}).click();const dialog=page.getByRole('dialog',{name:'Package footer spacing',exact:true});await dialog.waitFor();const footer=dialog.locator('[data-as="footer"]');assert.ok(await footer.evaluate(n=>parseFloat(getComputedStyle(n).columnGap)>=4));assert.equal(await footer.evaluate(n=>getComputedStyle(n).flexWrap),'wrap');assert.ok((await dialog.getByRole('button',{name:'Package keep editing',exact:true}).getAttribute('class')).includes(`snowui-button-${size}`));await dialog.evaluate(n=>{n.style.width='512px';n.style.setProperty('--snowui-dialog-footer-gap-override','24px');});await page.waitForFunction(()=>getComputedStyle(document.querySelector('[role=dialog] [data-as=footer]')).gap==='24px');await dialog.getByRole('button',{name:'Package footer custom spacing',exact:true}).click();await page.waitForFunction(()=>getComputedStyle(document.querySelector('[role=dialog] [data-as=footer]')).gap==='5px');await dialog.getByRole('button',{name:'Package save changes',exact:true}).click();await dialog.waitFor({state:'detached'});
}
await page.evaluate(()=>{document.documentElement.style.removeProperty('font-size');document.documentElement.style.removeProperty('--gap-scale');});
console.log('PASS: tarball Dialog footer 4px at 16/8px and all sizes, original wrap and direct item size context, larger override, public inline style and close');
// Shared internal chart owner must also survive actual package installation.
for(const font of [16,8]) {
 await page.evaluate(font=>document.documentElement.style.fontSize=`${font}px`,font);
 for(const root of await page.locator('.package-chart-panel').all()) {
  await root.locator('[tabindex="0"]').first().focus();
  await root.locator('.snowui-chart-hover-panel').waitFor({state:'visible'});
  for(const profile of ['zero','default','large']) {
   await root.evaluate((node,profile)=>{for(const [key,value]of [['--gap-1','12px'],['--gap-2','24px']]){if(profile==='default')node.style.removeProperty(key);else node.style.setProperty(key,profile==='large'?value:'0px');}},profile);
   for(const width of [320,80,320]) {
    await root.evaluate((node,width)=>node.style.width=`${width}px`,width);
    const value=await root.locator('.snowui-chart-hover-panel').evaluate(node=>{
     const row=node.querySelector('.snowui-chart-hover-panel-row');const rect=selector=>row.querySelector(selector).getBoundingClientRect();
     const dot=rect('.snowui-chart-hover-panel-dot'),name=rect('.snowui-chart-hover-panel-name'),value=rect('.snowui-chart-hover-panel-value'),rtl=getComputedStyle(node).direction==='rtl';
     return {dot:rtl?dot.left-name.right:name.left-dot.right,value:rtl?name.left-value.right:value.left-name.right,marker:dot.width,hidden:node.getAttribute('aria-hidden'),pointer:getComputedStyle(node).pointerEvents};
    });
    assert.ok(Math.abs(value.dot-(profile==='large'?12:4))<.1,JSON.stringify(value));
    assert.ok(Math.abs(value.value-(profile==='large'?24:profile==='default'?Math.max(4,font/2):4))<.1,JSON.stringify(value));
    assert.ok(Math.abs(value.marker-font*3/8)<.1);assert.equal(value.hidden,'true');assert.equal(value.pointer,'none');
   }
  }
 }
}
await page.evaluate(()=>document.documentElement.style.fontSize='');
console.log('PASS: actual tarball five chart families, 16/8px, LTR/RTL, zero/default/large gaps and narrow/recovery');
for(const font of [16,8]){
 await page.evaluate(font=>document.documentElement.style.fontSize=`${font}px`,font);
 for(const form of await page.locator('.package-copy-textarea').all()){
  for(const width of [320,180,120,80,320]){
   await form.evaluate((node,width)=>node.style.width=`${width}px`,width);
   const gap=await form.locator('.snowui-copy-link').evaluate(node=>{const a=node.querySelector('a').getBoundingClientRect(),b=node.querySelector('button svg').getBoundingClientRect();return getComputedStyle(node).direction==='rtl'?a.left-b.right:b.left-a.right;});assert.ok(gap>=3.9,`CopyLink ${font}/${width}: ${gap}`);
   for(const root of await form.locator('.snowui-textarea').all()){
    await root.hover();await root.locator('.snowui-textarea-counter').waitFor({state:'visible'});
    const gap=await root.evaluate(node=>{const a=node.querySelector('.snowui-textarea-counter').getBoundingClientRect(),b=node.querySelector('.snowui-indicator-visual svg:not([data-indicator-filter])').getBoundingClientRect();return getComputedStyle(node).direction==='rtl'?a.left-b.right:b.left-a.right;});assert.ok(gap>=3.9,`Textarea glyph ${font}/${width}: ${gap}`);
   }
  }
  await form.evaluate(node=>{node.style.setProperty('--gap-2','24px');node.style.setProperty('--gap-1','24px');});
  for(const root of await form.locator('.snowui-copy-link,.snowui-textarea').all()){
   const gap=await root.evaluate(node=>{const copy=node.classList.contains('snowui-copy-link'),a=node.querySelector(copy?'a':'.snowui-textarea-counter').getBoundingClientRect(),b=node.querySelector(copy?'button svg':'[data-resize-handle]').getBoundingClientRect();return getComputedStyle(node).direction==='rtl'?a.left-b.right:b.left-a.right;});assert.ok(gap>=23.9,`larger preferred token: ${gap}`);
  }
  await form.locator('.snowui-copy-link button').focus();await page.keyboard.press('Space');await page.waitForFunction(()=>document.querySelector('[data-package-copied]').textContent==='https://snowui.dev/components/quick-start?source=complete-shared-address');
  const textarea=form.locator('textarea').first();await textarea.fill('Updated notes');assert.equal(await form.evaluate(node=>new FormData(node).get('standalone-'+node.dir)),'Updated notes');
 }
}
await page.evaluate(()=>document.documentElement.style.fontSize='');
console.log('PASS: actual tarball CopyLink and Textarea glyph gaps at 16/8px, LTR/RTL, narrow/recovery, standalone/Field/segment, full URL keyboard copy and native form data');
let paginationCalls=0;
for(const font of [16,8]){
 await page.evaluate(font=>document.documentElement.style.fontSize=`${font}px`,font);
 for(const host of await page.locator('.package-pagination-width').all()){
  const root=host.locator('.package-pagination-gap'),profile=await host.getAttribute('data-profile');
  for(const width of [1024,390,320,180,120,80,1024]){
   await host.evaluate((node,width)=>node.style.width=`${width}px`,width);
   await page.waitForFunction(node=>{const controls=node.querySelector('.snowui-pagination-controls'),selector=node.querySelector('.snowui-pagination-page-size');if(!controls)return false;const gap=selector?parseFloat(getComputedStyle(node.querySelector('.snowui-pagination-items')).columnGap)||0:0;return controls.scrollWidth+(selector?.getBoundingClientRect().width??0)+gap<=node.getBoundingClientRect().width+1;},await root.elementHandle());
   const gaps=await root.evaluate(node=>{const rtl=getComputedStyle(node).direction==='rtl',controls=node.querySelector('.snowui-pagination-controls'),rects=[...controls.children].map(child=>child.getBoundingClientRect());const items=node.querySelector('.snowui-pagination-items'),parts=[...items.children].map(child=>child.getBoundingClientRect());return {controls:rects.slice(1).map((r,i)=>rtl?rects[i].left-r.right:r.left-rects[i].right),outer:parts.length===2?(rtl?parts[0].left-parts[1].right:parts[1].left-parts[0].right):null};});
   assert.ok(gaps.controls.length>0&&gaps.controls.every(gap=>gap>=(profile==='large'?23.9:3.9)),JSON.stringify(gaps));if(gaps.outer!==null)assert.ok(gaps.outer>=(profile==='large'?47.9:3.9),JSON.stringify(gaps));
  }
  await root.locator('.snowui-pagination-controls [data-as="next"]').click();paginationCalls++;
  await page.waitForFunction(expected=>document.querySelector('[data-package-page-events]').textContent===`3:${expected}`,paginationCalls);
 }
}
await page.evaluate(()=>document.documentElement.style.fontSize='');
console.log('PASS: actual tarball Pagination default/zero/large effective gaps, 16/8px, LTR/RTL, real width-stage recovery, persistent previous/next and exactly-once page events');
assert.deepEqual(errors,[]);console.log('PASS: actual tarball SSR, hydration, Frame identity, Snippet, Input binding, Button event, DataTable/Toolbar Context chart/sidebar render, keyboard activation, animated numeric update and light/dark theme');
} finally { await browser.close(); }
