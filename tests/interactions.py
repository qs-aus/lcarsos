"""Control-level integration, persistence, API contract and responsive tests."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import json,threading
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
def main():
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT.parent)))
 thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':1366,'height':768})
  errors=[];requests=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  def stapi(route):
   req=route.request;requests.append((req.url,req.method,req.post_data,req.headers.get('content-type')))
   kind=req.url.split('/rest/')[1].split('/')[0]
   coll={'character':'characters','episode':'episodes','series':'series'}[kind]
   item={'uid':'TEST-'+kind,'name':'Spock','title':'Voyager','gender':'Male','abbreviation':'VOY','episodesCount':172}
   route.fulfill(status=200,content_type='application/json',body=json.dumps({coll:[item]}),headers={'Access-Control-Allow-Origin':'*'})
  page.route('https://stapi.co/**',stapi)
  page.route('https://en.wikipedia.org/api/**',lambda r:r.fulfill(json={'extract':'Wikipedia fixture: Star Trek is a science fiction franchise.'},headers={'Access-Control-Allow-Origin':'*'}))
  page.route('https://geocoding-api.open-meteo.com/**',lambda r:r.fulfill(json={'results':[{'name':'Paris','country':'France','latitude':48.85,'longitude':2.35}]},headers={'Access-Control-Allow-Origin':'*'}))
  page.route('https://api.open-meteo.com/**',lambda r:r.fulfill(json={'current':{'time':'2026-12-16T10:00','temperature_2m':8.4,'wind_speed_10m':12.3,'weather_code':2}},headers={'Access-Control-Allow-Origin':'*'}))
  page.goto(f'http://127.0.0.1:{server.server_port}/{ROOT.name}/index.html')
  def boot():
   page.evaluate("() => { L.audio.init=async()=>{};L.audio.play=function(name='LCARSLoad',rate=1){this.events.push({name,rate})}; }")
   page.locator('#initialise').click();expect(page.locator('#boot')).to_be_hidden()
  def go(route):
   page.evaluate('(r)=>L.go(r)',route);page.wait_for_timeout(60)
  def click(action):page.locator(f'#screen [data-a="{action}"]').first.click()
  def fill(id,value):page.locator('#'+id).fill(str(value))
  def sequence(values):
   expect(page.locator('#sequence')).to_be_visible()
   for value in values:
    if value is not None:
     el=page.locator('#sequence-value')
     if el.evaluate('(e)=>e.tagName')=='SELECT':el.select_option(str(value))
     else:el.fill(str(value))
    page.locator('#sequence-next').click()
   expect(page.locator('#sequence')).not_to_be_visible()
  boot()
  # Use the actual command field, not the command function, for the headline regression.
  fill('command-input',"Computer, what are Sera's vital signs?")
  page.locator('#command-form button[type=submit]').click()
  expect(page.locator('#toast')).to_contain_text('68 bpm')
  page.locator('#rail-nav [data-go="engineering"]').click()
  expect(page.locator('#rs-engineering')).to_be_visible();go('engineering/warp-core')
  page.locator('#intermix').focus();page.locator('#intermix').press('ArrowRight');click('intermix')
  assert page.evaluate('L.state.intermix')==51
  click('fluctuate');assert page.evaluate('L.state.containment')<99
  click('restore-core')
  go('engineering/deflector');click('system-calibrate');expect(page.locator('#system-result')).to_contain_text('Calibration complete')
  go('engineering/power');click('power-transfer');sequence(['auto','shields','5',None])
  assert page.evaluate('L.state.power.shields')==23
  go('engineering/damage-control');click('dispatch-team');assert page.evaluate('L.state.damage[0]')=='Deck 5 EPS junction';click('recall-teams')
  go('engineering/shields');page.select_option('#shield-facing','forward');page.locator('#shield-level').focus();page.locator('#shield-level').press('ArrowLeft');click('shield-apply');assert page.evaluate('L.state.shields[0]')==99;click('shield-raise')
  print('PASS: engineering intermix, fluctuation/recovery, calibration, staged power, teams and shields')
  # Rejected data is atomic; input is escaped on display.
  go('database/notes');fill('note-title','Bridge note');fill('note-body','<img src=x onerror="throw 47"> Safe local note');click('note-store')
  assert page.locator('#screen img').count()==0
  go('database/index');fill('database-query','Bridge note');click('database-search');click('record-open');expect(page.locator('#record-view')).to_contain_text('Safe local note')
  before=page.evaluate('L.state.localRecords.length')
  good={'id':'IMPORT-TEST','source':'mission','title':'Test log','date':'2026-12-16','summary':'Fixture','body':'Imported fixture','clearance':2,'tags':['test']}
  go('database/archive');page.locator('#archive-file').set_input_files({'name':'fixture.json','mimeType':'application/json','buffer':json.dumps({'records':[good,good]}).encode()})
  expect(page.locator('#archive-result')).to_contain_text('1 new records')
  page.locator('#archive-file').set_input_files({'name':'invalid.json','mimeType':'application/json','buffer':b'{"records":[{"title":"bad"}]}'})
  expect(page.locator('#archive-result')).to_contain_text('rejected')
  assert page.evaluate('L.state.localRecords.length')==before+1
  cap=page.evaluate("""() => {const before=JSON.stringify(L.state.localRecords);try{L.importArchive(JSON.stringify(Array(1001).fill({})));return false}catch{return JSON.stringify(L.state.localRecords)===before}}""")
  assert cap
  for kind in ['character','episode','series']:
   go('database/stapi');page.select_option('#stapi-kind',kind);fill('stapi-query','Spock & Voyager');click('stapi-query');expect(page.locator('#stapi-status')).to_contain_text('1 LIVE RECORDS')
  assert len(requests)==3
  assert all(method=='POST' and 'Spock+%26+Voyager' in body and 'application/x-www-form-urlencoded' in ct for _,method,body,ct in requests),requests
  click('stapi-save')
  print('PASS: notes/XSS escaping, archive import/dedup/cap/atomic rejection, all STAPI POST contracts')
  go('computer/interface')
  for source,q,expected in [('stapi','Spock','STAPI:'),('wikipedia','Star Trek','Wikipedia fixture'),('weather','Paris','8.4°C')]:
   page.locator(f'[data-source="{source}"]').click();fill('computer-query',q);page.locator('#computer-form button[type=submit]').click();expect(page.locator('#computer-response')).to_contain_text(expected)
  go('computer/uplinks');click('uplink-check');expect(page.locator('#uplink-results')).to_contain_text('OPEN-METEO: REACHABLE')
  assert 'UNAVAILABLE' not in page.locator('#uplink-results').inner_text()
  print('PASS: Computer STAPI/Wikipedia/weather results and actual request-based reachability UI using fixtures')
  go('files/browser');fill('file-new-path','/notes/control-test.txt');click('file-create');fill('editor-content','Shipboard test text');click('file-save')
  go('terminal/shell');fill('terminal-input','cat /notes/control-test.txt');page.locator('#terminal-form button[type=submit]').click();expect(page.locator('#terminal-output')).to_contain_text('Shipboard test text')
  fill('terminal-input','write /notes/shell.txt Written in shell');page.locator('#terminal-form button[type=submit]').click();assert page.evaluate('L.state.files["/notes/shell.txt"]')=='Written in shell'
  go('files/browser');fill('file-selected','/notes/control-test.txt');fill('file-rename-path','/notes/renamed.txt');click('file-rename')
  click('file-delete');page.locator('#sequence-cancel').click();assert page.evaluate('Object.hasOwn(L.state.files,"/notes/renamed.txt")')
  click('file-delete');sequence([None,None]);assert not page.evaluate('Object.hasOwn(L.state.files,"/notes/renamed.txt")')
  go('access-terminal/keyboard');page.locator('#keyboard-demo').focus();click('keyboard')
  page.locator('#keyboard-panel [data-key="Q"]').click();page.locator('#keyboard-panel [data-key="SPACE"]').click();page.locator('#keyboard-panel [data-key="1"]').first.click()
  expect(page.locator('#keyboard-demo')).to_have_value('q 1');page.locator('#keyboard-panel [data-a="keyboard-close"]').click()
  print('PASS: shared filesystem create/edit/read/write/rename, staged delete/cancel, focused-input tactile keyboard')
  go('navigation/plot');click('nav-holo');expect(page.locator('#helm-map')).to_have_class('display holo-preview');click('nav-holo');fill('nav-destination','Kestrel');fill('nav-heading',123);fill('nav-mark',7);fill('nav-warp',6.2);fill('nav-distance',12.4);click('course-engage');sequence([None,None,'ENGAGE-47'])
  assert page.evaluate('L.state.engaged && L.state.heading===123')
  go('navigation/keypad')
  for k in ['0','5','0','0','7','5','SET']:page.locator(f'#screen [data-key="{k}"]').click()
  expect(page.locator('#cursor-display')).to_contain_text('X 50 / Y 75')
  go('astrometrics/chart');click('map-in');click('map-out');click('map-scan');click('star-course');expect(page.locator('#nav-destination')).to_have_value('Kestrel')
  go('tactical/defense');click('target-lock');sequence([None,None]);assert page.evaluate('!!L.state.target')
  go('tactical/weapons');click('weapon-fire');sequence([None,'FIRE-47',None]);assert page.evaluate('L.state.phaser')==80
  page.select_option('#weapon-select','Photon torpedo');click('weapon-fire');sequence([None,'FIRE-47',None]);assert page.evaluate('L.state.torpedoes')==37
  go('tactical/destruct');click('destruct-arm');sequence(['OKAFOR-47','RHEE-47','SATO-47',None]);assert page.evaluate('!!L.state.destruct')
  click('destruct-abort');sequence(['ABORT-47']);assert page.evaluate('L.state.destruct===null')
  go('engineering/warp-core');click('eject');sequence(['RHEE-47',None,None]);assert not page.evaluate('L.state.coreOnline');click('restore-core')
  print('PASS: helm engagement/keypad, map controls, tactical lock/phasers/torpedoes, self-destruct/abort, core ejection')
  # Reference-matched main screens: each renders, applies its own palette, routes from its buttons, fits a phone.
  screens={'engineering':'engineering/warp-core','medical':'medical/biobed','tactical':'tactical/weapons','navigation':'navigation/warp','science':'science/viewscreen','astrometrics':'astrometrics/catalogue'}
  for sid,target in screens.items():
   go(sid+'/main');expect(page.locator('#rs-'+sid)).to_be_visible()
   assert page.evaluate('document.body.dataset.refScreen')==sid,sid
   assert page.evaluate("document.body.style.getPropertyValue('--blue')")!='',sid
   page.locator(f'#rs-{sid} [data-go="{target}"]').first.click();page.wait_for_timeout(60)
   assert page.evaluate('location.hash').endswith(target),(sid,page.evaluate('location.hash'))
   # One screen: the sub-system opens inside the same console, palette kept.
   expect(page.locator('#rs-'+sid)).to_be_visible();assert page.evaluate('document.body.dataset.refScreen')==sid,sid
   assert page.locator(f'#rs-bay-{sid}').get_attribute('data-bay')==target,sid
  go('home');assert 'refScreen' not in page.evaluate('Object.keys(document.body.dataset)')
  assert page.evaluate("document.body.style.getPropertyValue('--blue')")==''
  go('engineering/main');page.locator('#rs-engineering [data-a="eject"]').click();sequence(['RHEE-47',None,None]);assert not page.evaluate('L.state.coreOnline')
  page.locator('#rs-engineering [data-a="restore-core"]').click();page.wait_for_timeout(100);assert page.evaluate('L.state.coreOnline')
  page.set_viewport_size({'width':390,'height':844})
  for sid in screens:
   go(sid+'/main');page.wait_for_timeout(120)
   assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth'),sid
   box=page.locator(f'#rs-{sid} .rs-canvas').bounding_box();assert box['x']>=-1 and box['x']+box['width']<=391,(sid,box)
  page.set_viewport_size({'width':1366,'height':768})
  print('PASS: six reference main screens: render, palette applied/removed, button routing, eject/restart from engineering main, phone fit')
  go('holodeck/library');click('holo-start');sequence([None,None,None]);assert page.evaluate('L.state.holodeck')=='Orbital observatory';click('holo-end')
  go('communications/queue');fill('message-body','Local simulated hail');click('message-queue');expect(page.locator('#screen')).to_contain_text('QUEUED');click('message-process');expect(page.locator('#screen')).to_contain_text('SIMULATED DELIVERY')
  go('communications/combadge');click('combadge-toggle');fill('combadge-message','Bridge to away team');click('combadge-send');assert page.evaluate('L.state.messages[0].status')=='CHANNEL ROUTED';click('combadge-toggle')
  go('communications/channels');click('hail-toggle');click('hail-id');expect(page.locator('#screen')).to_contain_text('OPEN / SIMULATED')
  go('medical/emh');click('emh-toggle');click('emh-protocol');expect(page.locator('#emh-response')).to_contain_text('complete')
  go('molecular/model');page.select_option('#compound','methane');click('molecule-select');expect(page.locator('#screen')).to_contain_text('CH₄');click('molecule-rotate');click('molecule-scan')
  go('science/survey');click('survey-run');expect(page.locator('#survey-output')).to_contain_text('survey')
  go('long-range-scan/sweep');page.select_option('#scan-mode','Active');fill('scan-range',20);click('sensor-scan');expect(page.locator('#scan-output')).to_contain_text('Selected range: 20')
  print('PASS: holodeck, persistent message queue/combadge/hail, EMH, molecules, field survey and scan parameters')
  go('system-monitor/overview');expect(page.locator('#browser-metrics')).to_contain_text('UPTIME');page.wait_for_timeout(1100);expect(page.locator('#browser-metrics')).to_contain_text('FPS');assert page.locator('#performance-chart').get_attribute('aria-label')=='Measured FPS, heap and network history'
  go('calculator/calculator');fill('calc-expression','sin(30)+sqrt(81)');page.locator('#calc-expression').press('Enter');expect(page.locator('#calc-result')).to_have_text('9.5')
  assert page.evaluate('L.calculate("2^3^2")')==512
  go('chronometer/converter');fill('stardate-date','1987-01-01T00:00');click('stardate-convert');expect(page.locator('#stardate-result')).to_contain_text('41000.0')
  go('chronometer/timers');fill('timer-seconds',1);fill('timer-label','Control test alarm');click('timer-start');expect(page.locator('#timers-list')).to_contain_text('COMPLETE',timeout=3000)
  go('sketchpad/canvas');box=page.locator('#sketch-canvas').bounding_box();page.mouse.move(box['x']+30,box['y']+30);page.mouse.down();page.mouse.move(box['x']+160,box['y']+90,steps=10);page.mouse.up();click('sketch-save');assert page.evaluate('!!localStorage.getItem("lcars47.sketch")')
  go('personal-log/record');fill('log-title','Control test');fill('log-body','All stations checked.');click('log-record');expect(page.locator('#screen')).to_contain_text('All stations checked.')
  go('tri-grid/play');before=page.locator('.tri-grid').inner_html();page.locator('.tri-grid button').first.click();assert before!=page.locator('.tri-grid').inner_html()
  go('blackjack/table');click('bj-deal');assert page.locator('.playing-card').count()==4
  if 'YOUR TURN' in page.locator('#screen').inner_text():click('bj-stand')
  go('web-viewer/viewer');fill('web-url','https://example.com/');click('web-save');go('web-viewer/bookmarks');expect(page.locator('#screen')).to_contain_text('https://example.com/')
  print('PASS: scientific calculator, stardate conversion, timed alarm, drawing, personal logs, puzzle, blackjack, bookmarks')
  go('settings/access');click('access-guest');assert page.evaluate('L.state.clearance')==1
  go('medical/biobed');assert '631' not in page.locator('#screen').inner_text();assert page.locator('#biobed').count()==0;go('settings/access')
  page.select_option('#access-officer','5');click('access-login');sequence([None,'OKAFOR-5']);assert page.evaluate('L.state.clearance')==5
  page.locator('.global-nav [data-a="theme"]').click();theme=page.evaluate('L.state.theme')
  page.reload();boot();assert page.evaluate('L.state.theme')==theme;assert page.evaluate('L.state.files["/notes/shell.txt"]')=='Written in shell';assert page.evaluate('L.state.localRecords.some(r=>r.title==="Bridge note")')
  # Back/forward works and the menu replaces the rail without horizontal overflow.
  go('engineering/power');go('computer/interface');page.go_back();expect(page.locator('#page-title')).to_have_text('ENGINEERING')
  for route in ['home','navigation/plot','database/index','access-terminal/keyboard','tactical/destruct']:
   page.set_viewport_size({'width':390,'height':844});go(route)
   assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth'),route
  page.locator('.mobile-menu').click();expect(page.locator('.rail')).to_have_class('rail open');page.locator('#rail-nav [data-go="engineering"]').click();expect(page.locator('#page-title')).to_have_text('ENGINEERING')
  page.locator('.global-nav [data-a="suspend"]').click();expect(page.locator('#standby')).to_be_visible();page.locator('[data-a="resume"]').click();expect(page.locator('#standby')).to_be_hidden()
  go('settings/status');click('shutdown');sequence([None]);expect(page.locator('#boot')).to_be_visible();boot()
  assert not errors,'\n'.join(errors)
  print('PASS: staged clearance login, persistence/reload, hash history, phone layouts/menu, suspend/resume/shutdown, zero console errors')
  browser.close()
 server.shutdown()
if __name__=='__main__':main()
