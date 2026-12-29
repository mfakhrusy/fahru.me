from pathlib import Path
import json,re
colors={
'Original':'ff7799 64b4ff 53e6c2 ffc058 b199ff fff2db 353350 ff635e',
'Sonora':'f67956 5996a2 a5c375 ffc04f c07758 ffeccb 482d36 dc4233',
'Lagoon':'42b4be 5288ff 36dcc3 bde876 8896ec e5fbff 112e53 f77383',
'Sakura':'f34c86 b586d2 ff99bb ffc3a0 db639e fff1f5 501735 ec3456',
'Graphite':'b6bdc9 8696ae a1b2bc d9dce1 9291a7 f6f6f5 272932 8392a2',
'Aurora':'ff58cb 49ceff 63ff9c eaff54 ac79ff f6f2ff 211744 ff555c'}
keys='rose blue mint gold lilac milk ink red'.split()
paths={
'profile':'M32 14a8 8 0 1 0 .01 0 M15 48Q16 35 32 35T49 48Z',
'site':'M32 13a19 19 0 1 0 .01 0 M32 13C20 17 20 47 32 51C44 47 44 17 32 13 M14 32H50',
'mail':'M17 17H47Q52 17 52 22V42Q52 47 47 47H17Q12 47 12 42V22Q12 17 17 17Z M13 21L29 33Q32 36 35 33L51 21',
'education':'M10 26L32 15L54 26L32 37Z M18 31V43Q32 52 46 43V31 M53 27V42',
'work':'M17 21H47Q52 21 52 26V44Q52 49 47 49H17Q12 49 12 44V26Q12 21 17 21Z M24 21V15H40V21M12 32Q32 39 52 32 M32 33V39',
'projects':'M15 23Q18 17 25 20Q32 23 39 20Q46 17 49 23L54 41Q54 50 47 46L40 40H24L17 46Q10 50 10 41Z M18 30H26M22 26V34M40 33h.5M46 28h.5',
'blog':'M21 13H46V50H21Q16 50 16 45V18Q16 13 21 13Z M16 45Q16 40 21 40H46 M26 14V39 M33 23H40',
'creative':'M15 49L18 37L42 13Q44 11 46 13L51 18Q53 20 51 22L27 46Z M18 37L27 46 M37 18L46 27 M19 13V25 M13 19H25 M44 37V49 M38 43H50',
'terminal':'M17 16H47Q52 16 52 21V43Q52 48 47 48H17Q12 48 12 43V21Q12 16 17 16Z M21 26L28 32L21 38M34 38H43',
'launcher':' '.join(f'M{x} {y}h8q3 0 3 3v8q0 3 -3 3h-8q-3 0 -3 -3v-8q0 -3 3 -3Z' for x in (17,39) for y in (14,36)),
'restart':'M46 22A18 18 0 1 0 49 38M35 23H48V10',
'shutdown':'M21 18A18 18 0 1 0 43 18 M32 11V30'}
def blend(a,b,t):
 return ''.join(f'{round(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t):02x}' for i in (0,2,4))
Path('palettes.json').write_text(json.dumps({k:v.split()[:5] for k,v in colors.items()}))
for scheme,row in colors.items():
 c=dict(zip(keys,row.split()))
 for (name,d),key in zip(paths.items(),'rose blue rose lilac gold mint mint gold lilac blue mint red'.split()):
  svg=Path(f'public/petal/{name}.svg').read_text()
  if scheme!='Original':
   def gradient(m):
    a=c[m[1]]
    it=iter([blend(a,'ffffff',.50),a,blend(a,c['ink'] if m[1]!='ink' else '000000',.32)])
    return re.sub('#[a-f0-9]{6}',lambda _:'#'+next(it),m[0])
   svg=re.sub('<linearGradient id="(.*?)".*?</linearGradient>',gradient,svg)
   for k,values in dict(ink='37304f 564098 6752a0',rose='bc456a b33e5d da5370 ffc1c2',gold='ffcc55 a45037 b65738 ac563e fff9d3',mint='2c786f 258984 87ffda',lilac='ab88ce',milk='d9bbaa efffff').items():
    for val in values.split():
     svg=svg.replace('#'+val,'#'+(c[k] if val in '37304f ffcc55 87ffda efffff' else blend(c[k],c['ink'],.36)))
  flat=re.sub('<defs>.*?</defs>|<ellipse.*?/>','',svg,flags=re.S)
  flat=re.sub(r'url\(#(\w+)\)',lambda m:'#'+c[m[1]],flat)
  flat=flat.replace('fill="','stroke="#'+c['ink']+'" stroke-width="1.45" fill="').replace('stroke="#'+c['ink']+'" stroke-width="1.45" fill="none"','fill="none"')
  a=c[key]; b=blend(a,c['ink'],.5); ink=c['ink']
  start='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" stroke-linejoin="round" stroke-linecap="round">'
  def line(color,width):return f'<path fill="none" stroke="#{color}" stroke-width="{width}" d="{d}"/>'
  tile=start+f'<rect x="4" y="6" width="56" height="55" rx="16" fill="#{b}"/><rect x="4" y="3" width="56" height="54" rx="16" fill="#{a}"/><path d="M10 11Q13 6 21 6H43Q51 6 54 11" stroke="white" opacity=".48" stroke-width="2" fill="none"/><g transform="translate(3.2 1.6) scale(.9)">'+line(ink,4.2)+'</g></svg>'
  tube=start+f'<g transform="translate(-5.76 -5.76) scale(1.18)">'+line(ink,7.2)+line(a,3.8)+line(blend(a,'ffffff',.55),1.1)+'</g></svg>'
  for style,art in zip(['Gloss','Print','Tile','Tube'],[svg,flat,tile,tube]):
   folder=Path('public/sets')/scheme/style
   folder.mkdir(parents=True,exist_ok=True)
   (folder/(name+'.svg')).write_text(art)
