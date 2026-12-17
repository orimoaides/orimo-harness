import argparse,json,re,os,base64,urllib.parse,subprocess
from pathlib import Path
from PIL import Image
script_dir=Path(__file__).resolve().parent
B=script_dir.parent
parser=argparse.ArgumentParser(description='デザインクエストのHTML版とGAS用ファイルを生成')
parser.add_argument('--html',type=Path,default=B.parent/'デザインクエスト_ゲーム版.html')
parser.add_argument('--gas',type=Path,default=script_dir/'gas')
args=parser.parse_args()
html_path=args.html.resolve()
gas_dir=args.gas.resolve()
os.chdir(script_dir)
os.makedirs('img',exist_ok=True)
def b64(b,m): return f'data:{m};base64,'+base64.b64encode(b).decode()
def enc(src,name,w=None,h=None,q=82,crop=False,pixel=False):
    out=f'img/{name}.webp'
    if not os.path.exists(out) or os.path.getmtime(out)<os.path.getmtime(src):
        im=Image.open(src)
        im=im.convert('RGBA') if 'A' in im.mode else im.convert('RGB')
        if crop:
            a=im.getchannel('A').point(lambda v:255 if v>40 else 0); im=im.crop(a.getbbox())
        resample=Image.Resampling.NEAREST if pixel else Image.Resampling.LANCZOS
        if w: im=im.resize((w,round(im.height*w/im.width)),resample)
        if h: im=im.resize((round(im.width*h/im.height),h),resample)
        im.save(out,'WEBP',quality=q,method=6,lossless=pixel)
    return b64(open(out,'rb').read(),'image/webp')
LOGO=os.environ.get('LOGO','f')
IMG={'logo':enc(f'{B}/logo2/logo-{LOGO}.png',f'logo-{LOGO}',w=1100,q=84,crop=True)}
IMG['studio']=enc(f'{B}/maps/studio-pixel.png','studio-pixel',w=1280,q=86)
IMG['village']=enc(f'{B}/maps/map3.png','village',w=1280,q=77)
IMG['meadow']=enc(f'{B}/maps/meadow-pixel.png','meadow-pixel',w=1280,q=86)
IMG['adventurer']=enc(f'{B}/chars/red-adventurer-pixel.png','red-adventurer-pixel',h=360,crop=True,pixel=True)
IMG['professor']=enc(f'{B}/chars/professor-pixel.png','professor-pixel',h=420,crop=True,pixel=True)
IMG['owl']=enc(f'{B}/chars/owl-pixel.png','owl-pixel',h=340,crop=True,pixel=True)
lessons=open('lesson.html').read()
SH={key:html for html,key in re.findall(r'(<section class="lesson-page" data-lesson="([a-z]+)">.*?</section>)',lessons,re.S)}
assert len(SH)==7
SH['refs']=open('references.html').read()
css=open(f'{B}/q/project/deck.css').read(); keep=[]
for r in re.findall(r'([^{}]+)\{([^{}]*)\}',css):
    s=r[0].strip()
    if s in(':root','body') or s.startswith('.ch'): continue
    keep.append(','.join('#sheet '+x.strip() for x in s.split(','))+'{'+r[1].strip()+'}')
sheetcss='#sheet[data-mode="refs"] section{font-family:"Noto Sans JP",Arial,sans-serif;color:#17233A;font-size:32px}\n#sheet[data-mode="refs"] *{margin:0}\n'+'\n'.join(keep)
story=open('story.js').read()+'\n'+open('questions.js').read(); game=open('music.js').read()+'\n'+open('game.js').read(); body=open('body.html').read(); gcss=open('game.css').read()
# 使う文字だけの書体を中に入れる（会場でネットが切れても崩れないように）
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'
def font(fam,spec,chars,fn):
    key=fn+'.txt'
    if os.path.exists(fn) and os.path.exists(key) and open(key).read()==chars: return open(fn).read()
    u='https://fonts.googleapis.com/css2?family='+spec+'&display=block&text='+urllib.parse.quote(chars)
    c=subprocess.run(['curl','-sL','-m','60','-A',UA,u],capture_output=True,text=True).stdout
    for m in set(re.findall(r'url\((https://fonts\.gstatic\.com[^)]+)\)',c)):
        c=c.replace(m,b64(subprocess.run(['curl','-sL','-m','60','-A',UA,m],capture_output=True).stdout,'font/woff2'))
    assert '@font-face' in c and 'base64' in c,c[:300]
    open(fn,'w').write(c); open(key,'w').write(chars); return c
txt=lambda s:re.sub(r'<[^>]+>','',s)
asc=''.join(chr(c) for c in range(33,127))
dot=''.join(sorted(set(asc+re.sub(r'\s','',story+txt(body)+game))))
noto=''.join(sorted(set(asc+re.sub(r'\s','',txt(''.join(SH.values()))+story+txt(body)+game))))
fonts=font('DotGothic16','DotGothic16',dot,'img/dot.css')+font('Noto','Noto+Sans+JP:wght@400;700',noto,'img/noto.css')
for fam in ('dotgothic16','notosansjp'):
    license_text=open(f'{B}/licenses/{fam}-OFL.txt').read()
    fonts+=f'\n/* {fam}\n{license_text} */\n'
TITLE='デザインクエスト デザインハーネス'
META='<meta name="description" content="AIを仲間にする発表用RPG。生成AIの歴史をたどり、草原の復習クイズで、AIに何をどう任せるかを考える。">'
js=lambda o:json.dumps(o,ensure_ascii=False).replace('</','<\\/')
data='const SHEETS='+js(SH)+';'
def page(local): return f'''<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><title>{TITLE}</title>
{META}
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>{fonts}</style>
<style>{gcss}
{sheetcss}</style></head><body>
{body}
<script>const IMG={js(IMG)};</script>
<script>{data}
{story}</script>
<script>{game}</script>
</body></html>'''
html=page(True)
open('index.html','w').write(html)
html_path.parent.mkdir(parents=True,exist_ok=True)
html_path.write_text(html,encoding='utf-8')
# GAS用
gas_dir.mkdir(parents=True,exist_ok=True)
# GASプロジェクトの設定やユーザーのファイルを保持する
def w(name,content):
    (gas_dir/name).write_text(content,encoding='utf-8')
w('css.html',f'<style>\n{gcss}\n{sheetcss}\n</style>\n')
font_rules=re.findall(r'@font-face\s*\{[^}]*\}',fonts)
font_licenses='\n'.join(re.findall(r'/\*.*?\*/',fonts,re.S))
font_names=[]
for i,rule in enumerate(font_rules,1):
    name=f'fonts_{i}'
    font_names.append(name)
    w(name+'.html',f'<style>{rule}\n{font_licenses}</style>\n')
old_fonts=gas_dir/'fonts.html'
if old_fonts.is_file():
    old_fonts.unlink()
for old in gas_dir.glob('fonts_*.html'):
    if old.stem not in font_names:
        old.unlink()
w('story.html',f'<script>\n{story}</script>\n'); w('sheets.html',f'<script>\n{data}\n</script>\n'); w('game.html',f'<script>\n{game}</script>\n'); w('body.html',body)
# 前版のビルドが書き出した、現行版では使わない画像の断片。
for old in ('map1','map2','map3','map4','map5','map6','clerk','monster','robot','robot_harness','classroom','elder','slime','battle','orimo'):
    filename=gas_dir/f'img_{old}.html'
    if filename.is_file():
        filename.unlink()
names=[]
for k,v in IMG.items():
    n='img_'+k.replace('-','_'); names.append(n); w(n+'.html',f'<script>window.IMG=window.IMG||{{}};IMG[{json.dumps(k)}]="{v}";</script>\n')
inc=lambda n:f"<?!= include('{n}') ?>\n"
w('index.html','<!DOCTYPE html>\n<html lang="ja"><head><base target="_top"><meta charset="utf-8">\n'+''.join(inc(name) for name in font_names)+inc('css')+'</head><body>\n'+inc('body')+''.join(inc(n) for n in names)+inc('sheets')+inc('story')+inc('game')+'</body></html>\n')
w('Code.gs',f"""// 発表用ゲーム「{TITLE}」を表示する
function doGet() {{
  return HtmlService.createTemplateFromFile('index').evaluate()
    .setTitle('{TITLE}')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}}

// 分けたファイルを1つにつなぐ
function include(name) {{
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}}
""")
w('appsscript.json',json.dumps({"timeZone":"Asia/Tokyo","exceptionLogging":"STACKDRIVER","runtimeVersion":"V8","webapp":{"executeAs":"USER_DEPLOYING","access":"MYSELF"}},indent=2))
sizes=[(file.stat().st_size,file.name) for file in gas_dir.iterdir() if file.is_file() and not file.name.startswith('.')]
print('1枚版',round(html_path.stat().st_size/1024),'KB / GAS',len(sizes),'個',round(sum(size for size,_ in sizes)/1024),'KB / 最大',max((round(size/1024),name) for size,name in sizes))
