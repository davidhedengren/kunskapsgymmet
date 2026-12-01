"""Kontrollera rapporterade elevsvar i de ordinarie svarsfälten med Playwright."""
import os
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import urlopen

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
BANKS = ["uppgifter2", "uppgifterma1", "uppgifterma2", "uppgiftermato2"]
NERDAMER = "https://cdn.jsdelivr.net/npm/nerdamer@1.1.13/all.min.js"


def local_page(route):
    url = urlparse(route.request.url)
    if route.request.url == NERDAMER:
        with urlopen(NERDAMER, timeout=30) as response:
            route.fulfill(body=response.read(), content_type="application/javascript")
    elif url.hostname == "localhost":
        path = ROOT / url.path.lstrip("/")
        if path.is_file() and path.resolve().is_relative_to(ROOT):
            route.fulfill(path=path)
        else:
            route.abort()
    else:
        route.abort()


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page()
    page.route("**/*", local_page)
    page.goto("http://localhost/index.html")
    for bank in BANKS:
        page.add_script_tag(url=f"/{bank}.js")
    count = page.evaluate(r"""() => {
  const cases = [
    ['fy2',BANK2,'3.321',1,['2,14*10^-15 J'],[true]],
    ['fy2',BANK2,'3.321',1,['2,09*10^-15 J'],[true]],
    ['fy2',BANK2,'3.321',1,['2,13*10^-15 J'],[false]],
    ['fy2',BANK2,'3.321',1,['2,14*10^-15 N'],[false]],
    ['fy2',BANK2,'3.321',2,['0,0131 MeV'],[true]],
    ['fy2',BANK2,'3.321',null,['1,6e6','2,14e-15','0,01336'],[true,true,true]],
    ['fy2',BANK2,'3.8',null,['1,18 A'],[true]],
    ['fy2',BANK2,'3.8',null,['1178 mA'],[true]],
    ['fy2',BANK2,'3.8',null,['1,2 A'],[true]],
    ['fy2',BANK2,'3.8',null,['1,19 A'],[false]],
    ['ma1',BANKMA1,'4.186',0,['13 cm'],[true]],
    ['ma1',BANKMA1,'4.186',0,['12'],[false]],
    ['ma2',BANKMA2,'4.284',null,['53,21','46,79'],[true,true]],
    ['ma2',BANKMA2,'4.284',null,['46,79','53,21'],[true,true]],
    ['ma2',BANKMA2,'4.284',null,['46,79','50'],[true,false]],
    ['mato2',BANKMATO2,'2.66',null,['1,414 km'],[true]],
    ['mato2',BANKMATO2,'2.66',null,['1,41'],[true]],
    ['mato2',BANKMATO2,'2.66',null,['sqrt(2)'],[true]],
    ['mato2',BANKMATO2,'2.66',null,['1,42'],[false]],
    ['mato2',BANKMATO2,'2.244',null,['sqrt(6) m','2*sqrt(6) m'],[true,true]],
    ['mato2',BANKMATO2,'2.244',null,['2,45','4,90'],[true,true]],
    ['mato2',BANKMATO2,'2.244',null,['4,90','2,45'],[false,false]],
    ['mato2',BANKMATO2,'2.244',null,['12','1'],[false,false]],
    ['ma2',BANKMA2,'1.1028',null,['8x'],[true]],
    ['ma2',BANKMA2,'1.1028',null,['8*x'],[true]],
    ['ma2',BANKMA2,'1.1028',null,['-8x'],[false]],
  ];
  finishAttempt=parts=>{state.answered=true;state.partResults=parts};
  for (const [course,bank,id,part,answers,expected] of cases){
    const parent=bank.find(q=>q.id===id);
    const task=part===null?parent:expandGameTask(parent)[part];
    Object.assign(state,{course,currentTask:task,answered:false,partIndex:0,partResults:[],solutionShown:false,samladKomplettering:false,altValda:new Set()});
    renderTraining();
    const fields=[...document.querySelectorAll('input[id^="ans-"]')];
    if(fields.length!==answers.length)throw Error(id+' antal svarsrutor '+fields.length);
    if(id==='2.244' && !['Bredd','Höjd'].every(label=>document.querySelector('.task').innerText.includes(label)))throw Error('Måttens etiketter saknas');
    for(let i=0;i<fields.length;i++) fields[i].value=answers[i];
    for(let i=0;i<fields.length&&!state.answered;i++)checkAnswer();
    if(JSON.stringify(state.partResults)!==JSON.stringify(expected))
      throw Error([id,part,answers,JSON.stringify(state.partResults),expected].join(' / '));
  }
  return cases.length;
}""")
    print(f"{count} svarskombinationer godkända")
    browser.close()
