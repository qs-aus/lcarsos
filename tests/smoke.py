"""Browser regression suite. No application runtime dependencies. python tests/smoke.py"""
from pathlib import Path
import json,os,re
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
def main():
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':1366,'height':768})
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  page.goto(ROOT.joinpath('index.html').as_uri())
  # Audio is explicitly mocked: inspect beep progression, never claim to hear output.
  page.evaluate("""() => { L.audio.init=async()=>{}; L.audio.play=function(name='LCARSLoad',rate=1,duration=.065){this.events.push({name,rate,duration})}; }""")
  page.get_by_role('button',name='TOUCH TO INITIALISE').click()
  expect(page.locator('#boot')).to_be_hidden()
  routes=page.evaluate("Object.entries(L.programs).flatMap(([id,p])=>p.tabs.length?p.tabs.map(t=>id+'/'+t[0]):[id])")
  for route in routes:
   page.evaluate('(r)=>L.go(r)',route)
   page.wait_for_timeout(55)
   assert page.locator('#screen').inner_text().strip(),route
  print(f'PASS: {len(routes)} program routes rendered without uncaught or console errors')
  page.evaluate('L.state.clearance=5')
  # README is the source of truth: additions must work, not drift from a copied list.
  command_block=re.search(
   r'<!-- smoke-commands:start -->\s*```text\n(.*?)\n```\s*<!-- smoke-commands:end -->',
   ROOT.joinpath('README.md').read_text(),re.S)
  assert command_block,'README smoke command block is missing'
  examples=[line.strip() for line in command_block[1].splitlines() if line.strip()]
  assert len(examples)>=10,'README must retain the documented command coverage'
  for command in examples:
   response=page.evaluate('(q)=>L.command(q)',command)
   assert response and not any(failure in response for failure in
    ['No matching','Access denied','denied.','rejected.','Specify a receiving']), (command,response)
   page.wait_for_timeout(25)
   if page.locator('#sequence').is_visible():page.locator('#sequence-cancel').click()
  print(f'PASS: {len(examples)} README example commands executed at clearance 5')
  for q in ["Computer, what are Sera's vital signs?","Computer, what are Sera’s vital signs?!","please show me the vital signs for Sera.","Computer, show me Tomas Rhee's medical status."]:
   response=page.evaluate('(q)=>L.command(q)',q)
   assert ('68 bpm' in response if 'Sera' in q else '72 bpm' in response),(q,response)
  page.evaluate('L.state.clearance=1')
  response=page.evaluate('L.command("Computer, what are Sera\\\'s vital signs?")')
  assert 'Access denied' in response and '68' not in response,response
  assert page.evaluate('L.subject("Computer, what are Sera\\\'s vital signs?")')=='sera'
  assert page.evaluate('L.subject("What are James\\\'s vital signs?")')=='james'
  print('PASS: Sera punctuation / possessives / name-boundary regression and clearance gate')
  page.evaluate('L.state.clearance=5')
  prior=page.evaluate('L.state.chat.length')
  page.evaluate('L.transcript("ordinary background conversation")')
  assert page.evaluate('L.state.chat.length')==prior
  page.evaluate('L.transcript("Computer"); L.transcript("what are Sera\\\'s vital signs?")')
  assert '68 bpm' in page.evaluate('L.state.lastResponse')
  # Only final recognition results execute. This is a browser API contract mock.
  page.evaluate("""() => {
    window.SpeechRecognition=class {start(){window.testRecognition=this}stop(){this.onend?.()}};
    L.voice(true);
    const interim=[{0:{transcript:'Computer, lower shields'},isFinal:false}];
    window.testRecognition.onresult({resultIndex:0,results:interim});
  }""")
  assert page.evaluate('L.state.shields[0]')==100
  page.evaluate("""() => { window.testRecognition.onresult({resultIndex:0,results:[{0:{transcript:'Computer, what are Sera’s vital signs?'},isFinal:true}]});L.stopVoice(); }""")
  assert '68 bpm' in page.evaluate('L.state.lastResponse')
  print('PASS: opt-in wake word, background speech ignored, complete/final utterance boundaries')

  page.evaluate('L.state.clearance=5; L.audio.events=[]; L.alertSequence("red")')
  page.locator('#sequence-next').click()
  page.locator('#sequence-next').click()
  page.locator('#sequence-value').fill('WRONG')
  page.locator('#sequence-next').click()
  expect(page.locator('#sequence-error')).to_contain_text('Incorrect')
  assert page.evaluate('L.state.alert')!='red'
  page.locator('#sequence-value').fill('ALPHA-47')
  page.locator('#sequence-next').click()
  expect(page.locator('#sequence')).not_to_be_visible()
  assert page.evaluate('L.state.alert')=='red'
  events=page.evaluate('L.audio.events')
  rates=[e['rate'] for e in events]
  assert .45 in rates and any(r>1.4 for r in rates),rates
  print('PASS: staged red alert / wrong-code denial / final commit / rising and confirm audio events')
  page.evaluate('L.setAlert("normal")')
  before=page.evaluate('JSON.stringify(L.state.power)')
  response=page.evaluate("""() => {try{L.transfer('lifeSupport','shields',5);return 'BAD'}catch(e){return e.message}}""")
  assert 'life support' in response.lower()
  assert page.evaluate('JSON.stringify(L.state.power)')==before
  page.evaluate("L.transfer('auxiliary','shields',5)")
  assert page.evaluate('Object.values(L.state.power).reduce((a,b)=>a+b,0)')==100
  assert page.evaluate('L.state.power.lifeSupport')>=20
  print('PASS: power conservation / protected life support / no partial transaction')
  assert not errors,'\n'.join(errors)
  print('PASS: file:// boot and all checks; zero browser console errors')
  browser.close()
if __name__=='__main__':main()
