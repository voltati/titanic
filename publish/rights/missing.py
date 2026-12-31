# SPDX-License-Identifier: GPL-3.0-or-later
# Writes refs/missing.csv: every reference file that is not in the repository.
# Run from the project folder: python3 -I publish/rights/missing.py
import csv,hashlib,os,re,subprocess,sys,tempfile,shutil
T='https://trmaarchive.com'; X='refs/exterior/'; TR=X+'trma/'
G='https://trmaarchive.com/articles/Rigging/DIAGRAMS_AND_TABLES/'
C='https://commons.wikimedia.org/wiki/'
# known: written down in our index files or inside the saved page itself
KNOWN={
 TR+'sidelight-port.gif':T+'/articles/sidelights/titanic-sidelight-port.gif',
 TR+'sidelight-star.gif':T+'/articles/sidelights/titanic-sidelight-star.gif',
 TR+'rigdiagram.gif':G+'TRMA_Rigging_Diagram.gif', TR+'rigderrick.gif':G+'Rigging_diagram_DERRICK.gif',
 TR+'rigboats.gif':G+'Rigging_diagram_LIFEBOATS.gif', TR+'rigsizes.html':G+'Titanic_Rigging_Reference_RiggingSizesTable.htm',
 TR+'rigging.html':T+'/articles/Rigging/Titanic_Rigging_Reference_MainPage.htm',
 TR+'paint.html':T+'/paint', TR+'straps.html':T+'/articles/markchirnside2/index.shtml',
 TR+'expjoints.html':T+'/articles/markchirnside3/index.shtml', TR+'read.html':T+'/articles/br_bob_read/br_bob_read.html',
 TR+'fix.html':T+'/fix_article.html', TR+'wooddecks.html':T+'/db/db-02/bruce-1-db-02.html',
 TR+'collapsible.html':T+'/db/db-01/db_02.html', X+'mengot/db_09.html':T+'/db/db-01/db_09.html',
 TR+'flags.html':T+'/articles/tech/TechFeatureApr2005_beta.htm',
 TR+'propdossier.html':'https://markchirnside.co.uk/titanics-centre-propeller-dossier/',
 X+'text/stabtrim.pdf':'https://www.titanicology.com/Titanica/Stability%26Trim.pdf',
 'refs/ends-rooms/piano.html':'https://titanicpiano.blog/2012/04/06/titanics-third-class-piano-and-general-room/',
 'refs/below/web/et_accom.html':'https://www.encyclopedia-titanica.org/passenger-accommodation.html',
 'refs/below/web/wiki23.html':'https://en.wikipedia.org/wiki/Second-_and_third-class_facilities_on_the_Titanic',
 'refs/below/web/wreck.html':'https://en.wikipedia.org/wiki/Wreck_of_the_Titanic',
}
Q='https://www.titanicinquiry.org/BOTInq/'
KNOWN.update({X+'text/accomo.html':Q+'BOTReport/botRepAccomo.php',X+'text/titanicdesc.html':Q+'BOTReport/botRepTitanic.php',X+'text/w1.html':Q+'BOTInq18Wilding01.php'})
# inferred: put together from the relative link inside a saved page, not yet opened
INFER={}
for i in range(1,7):
    KNOWN[TR+f'lifeboat/br-{i}.jpg']=T+f'/db/graphics/br-db-2-lb/br-{i}.jpg'
    KNOWN[TR+f'lifeboat/hahn_0{i}.jpg']=T+f'/db/graphics/db_02/hahn_0{i}.JPG'
for n in ('rm_skidlight1.gif','rm_skidlight2.jpg','rm_windows.gif'):
    KNOWN['refs/rooms/mengot/'+n]=T+'/db/graphics/db_09/'+n
PAGE='works, the page changes with every visit, so the checksum differs'
TEST={'refs/exterior/from-above/olympic-1929-raised-view.jpg':'works, same checksum','refs/exterior/mengot/db_09.html':'works, same checksum','refs/below/web/et_accom.html':'the site refuses downloads (HTTP 403), open it in a browser',
 'refs/below/web/wiki23.html':PAGE,'refs/ends-rooms/piano.html':PAGE,'refs/exterior/text/accomo.html':PAGE,'refs/exterior/trma/propdossier.html':PAGE}
OPENED={TR+'sidelight-port.gif','refs/exterior/text/stabtrim.pdf','refs/exterior/photos/rms-olympic-s-propellers.jpg'}  # fetched with tools/fetch-refs, checksum right
def sha(p):
    h=hashlib.sha256()
    with open(p,'rb') as f:
        for b in iter(lambda:f.read(1<<20),b''): h.update(b)
    return h.hexdigest()
out=[r for r in csv.DictReader(open('publish/rights/refs-list.csv')) if r['decision']=='out']
names={r['file'] for r in out}
page={}
import glob
for f in glob.glob('refs/index-*.csv'):
    for r in csv.DictReader(open(f)): page[r['file']]=r['url']
# which script or record names the file
use={r['file']:set() for r in out}; base={}
for n in names: base.setdefault(os.path.basename(n),[]).append(n)
pat='\n'.join(base)
g=subprocess.run(['/usr/bin/grep','-rnoFI','--exclude-dir=node_modules','--exclude-dir=__pycache__','-f','-','src','tools','records'],input=pat,capture_output=True,text=True).stdout
for l in g.splitlines():
    p,_,b=l.split(':',2)
    for n in base.get(b,[]): use[n].add(p)
def made(n,d):
    b,e=os.path.splitext(n)
    if n.endswith('.txt'):
        for s in ('.html','.pdf'):
            if os.path.exists(b+s):
                t=os.path.join(d,'x'+s); shutil.copy(b+s,t); o=os.path.join(d,'x.txt')
                if s=='.html':
                    subprocess.run([sys.executable,'-I','tools/clean_html.py',t],check=True)
                    if re.sub(rb'[>\s]+',b'',open(o,'rb').read())==re.sub(rb'[>\s]+',b'',open(n,'rb').read()): return b+s,'tools/clean_html.py','same'
                else:
                    for a in (['-layout'],[]):
                        subprocess.run(['pdftotext',*a,t,o],check=True,stderr=subprocess.DEVNULL)
                        if open(o,'rb').read()==open(n,'rb').read(): return b+s,'pdftotext'+(' -layout' if a else ''),'same'
                return b+s,'clean_html' if s=='.html' else 'pdftotext','differs'
    return None
rows=[]; d=tempfile.mkdtemp()
for r in out:
    n=r['file']; m=made(n,d); src=page.get(n) or page.get(os.path.splitext(n)[0]+'.txt') or r['source']; url=''; how=''
    if m: mode,how='derived',f'{m[1]} {m[0]}'+('' if m[2]=='same' else ' (our copy differs, made another way)')
    elif n.startswith(X+'halpern-'): mode,how='derived','cut by hand from '+X+'text/stabtrim.pdf'
    elif n.endswith('titanic9-segments-ship-ft.json'): mode,how='derived','tools/exterior/table.py from refs/exterior/cad/Titanic9.pdf'
    elif n==X+'cad/Titanic9.txt': mode,how='derived','pdftotext refs/exterior/cad/Titanic9.pdf'
    elif n in KNOWN: mode,url='auto',KNOWN[n]
    elif n in INFER: mode,url='auto',INFER[n]; how='link put together from the saved page, not opened yet'
    elif 'commons.wikimedia.org/wiki/File:' in src:
        mode='auto'; url=src.split(',')[0].replace('/wiki/File:','/wiki/Special:FilePath/')
    elif 'rmg.co.uk' in src: mode='manual'
    else: mode='link unknown'
    rows.append(dict(file=n,mode=mode,url=url,page=src,author=r['author'],sha256=sha(n),bytes=os.path.getsize(n),
        used_by=' '.join(sorted(use[n])),how=how,link_state=TEST.get(n) or ('works, same checksum' if n in OPENED else 'not opened yet') if url else '',link_date='2026-12-31' if n in OPENED or n in TEST else '',reason=r['reason']))
shutil.rmtree(d)
with open('refs/missing.csv','w',newline='') as f:
    w=csv.DictWriter(f,rows[0].keys(),lineterminator='\n'); w.writeheader(); w.writerows(rows)
import collections
print(len(rows),dict(collections.Counter(r['mode'] for r in rows)),'used by a script or record:',sum(bool(r['used_by']) for r in rows))
for r in rows:
    if r['mode']=='link unknown' or 'differs' in r['how']: print(r['mode'],r['file'],r['page'][:60],r['how'][:80],r['used_by'][:80],sep=' | ')
