import json,re,urllib.parse,datetime
from collections import Counter
GM=[("dokument","Dokument"),("horor","Horor"),("monstr","Horor"),("duchař","Horor"),("slasher","Horor"),("sci-fi","Sci-fi"),("apokalyp","Sci-fi"),("dystop","Sci-fi"),("western","Western"),("noir","Film noir"),
 ("krimi","Krimi"),("detektiv","Krimi"),("loupež","Krimi"),("mysteri","Krimi"),("thriller","Thriller"),("napínav","Thriller"),("muzikál","Hudební"),("hudeb","Hudební"),("romant","Romantický"),("melodram","Romantický"),
 ("válečn","Válečný"),("propagand","Válečný"),("dobrodruž","Dobrodružný"),("akční","Dobrodružný"),("pirát","Dobrodružný"),("mušketýr","Dobrodružný"),("fantasy","Fantasy"),("pohádk","Dětský a rodinný"),("rodinn","Dětský a rodinný"),("dětsk","Dětský a rodinný"),
 ("animovan","Animovaný"),("životopis","Životopisný"),("histor","Historický"),("komed","Komedie"),("parodi","Komedie"),("satir","Komedie"),("drama","Drama"),("tragéd","Drama"),("povídk","Drama"),("nová vlna","Nová vlna"),("němý","Němý film")]
def genres(raw):
    out=[]
    for g in raw:
        gl=g.lower()
        for k,v in GM:
            if k in gl and v not in out: out.append(v)
    return out
items=[]
# ---------- Internet Archive (public domain per Wikidata, US origin) ----------
for e in json.load(open("data/ia_checked.json"))+json.load(open("data/ia_checked_eu.json")):
    w=e["wd"]; ia=w["ia"]
    eps=[x for x in e["eps"] if "preview" not in x["n"].lower()] or e["eps"]
    series=w["kind"]=="series"
    if series:
        eps=[x for x in eps if not x["n"].endswith("_512kb.mp4")] or eps
    else:
        eps=[max(eps,key=lambda x:(round(x["len"]/30),x["h"],x["size"]))]
    best=eps[0]
    if best["h"] and best["h"]<240: continue
    dur=None
    try: dur=round(float(w["dur"])) if w.get("dur") else None
    except: pass
    flen=round(sum(x["len"] for x in eps)/60) if series else round(best["len"]/60)
    if flen and (not dur or abs(dur-flen)>max(15,dur*0.4)): dur=flen   # trust the real file
    if not dur or dur<5: continue
    raw=[g for g in w.get("genres","").split("|") if g]; g=genres(raw)
    silent="Němý film" in g
    typ="serial" if series else "dokument" if "Dokument" in g else "kratky" if dur<40 else "film"
    url=lambda n:"https://archive.org/download/%s/%s"%(urllib.parse.quote(ia),urllib.parse.quote(n))
    langs=[l for l in w.get("langs","").split("|") if l]
    items.append({"id":"ia:"+ia,"t":w.get("cs") or w.get("en") or ia,"ot":w.get("en") if w.get("cs") and w.get("cs")!=w.get("en") else None,
      "y":int(w["year"]) if w.get("year") else None,"type":typ,"g":g,"dir":", ".join(w.get("directors","").split("|")[:2]) or None,"dur":dur,
      "lang":"silent" if silent else (langs[0] if langs else "en"),"subs":sorted({s["l"] for s in e["subs"]}),
      "c":w.get("cname","USA"),"src":"ia","ads":False,"q":best["h"] or None,"poster":"https://archive.org/services/img/"+urllib.parse.quote(ia),
      "desc":w.get("desc") or None,"prov":"Internet Archive – volné dílo","page":"https://archive.org/details/"+ia,"wd":w["f"].rsplit("/",1)[1],
      "eps":[{"t":re.sub(r"\.mp4$","",x["n"]).replace("_"," "),"u":url(x["n"])} for x in eps],
      "st":[{"l":s["l"],"u":url(s["n"])} for s in e["subs"]]})
# ---------- YouTube (official channels) ----------
EN_G=[("COMED","Komedie"),("WAR","Válečný"),("MUSIC","Hudební"),("ADVENT","Dobrodružný"),("ACTION","Dobrodružný"),("FAIRY","Dětský a rodinný"),("FAMILY","Dětský a rodinný"),("CHILD","Dětský a rodinný"),("KIDS","Dětský a rodinný"),
 ("SCI","Sci-fi"),("FANTASY","Fantasy"),("DETECT","Krimi"),("CRIME","Krimi"),("THRILL","Thriller"),("HORROR","Horor"),("HISTOR","Historický"),("BIOGR","Životopisný"),("ROMAN","Romantický"),("MELODRAMA","Romantický"),("LOVE","Romantický"),("WESTERN","Western"),("ANIMAT","Animovaný"),("CARTOON","Animovaný"),("DRAMA","Drama")]
def en_genres(txt):
    out=[]
    for k,v in EN_G:
        if k in txt.upper() and v not in out: out.append(v)
    return out
JUNK=r"\s*[|｜]\s*(DW Documentary|Free Documentary|Timeline|Real Stories|Celý dokument|Celý film|Full Movie|FULL MOVIE|Dokumenty ČT|ČT|HD|4K|English Subtitles?|with English subtitles|Eng ?Subs?)\s*(?=$|[|｜])"
for v in json.load(open("data/yt_raw.json")):
    if str(v["oembed_author"]).startswith("ERR"): continue
    t=v["title"]; d=None; y=None; ch=v["channel"]; g=[]
    if re.search(r"코멘터리|Commentary|GV |Talk|Interview|메이킹|Making",t): continue
    m=re.match(r"^(.*?)\s*\(([^()]*?),\s*((?:18|19|20)\d\d)(?:,[^()]*)?\)\s*$",t)
    if m: t=m.group(1).strip(' „“"'); d=m.group(2).strip(); y=int(m.group(3))
    else:
        my=re.search(r"\(((?:19|20)\d\d)\)",t)
        if my and v["type"]=="film": y=int(my.group(1))
        if ch=="Korean Classic Film" and " / " in t: t=t.split(" / ",1)[1]
        parts=[x.strip() for x in re.split(r"\s[|｜]\s",t)]
        if v["type"]=="film" and len(parts)>1:
            for x in parts[1:]:
                g+=[k for k in en_genres(x) if k not in g]
                mb=re.match(r"(?i)^(?:by|directed by|dir\.)\s+(.+)$",x)
                if mb: d=mb.group(1)
            t=parts[0]
        else:
            for _ in range(3): t=re.sub(JUNK,"",t)
        t=re.sub(r"^\[[^\]]*\]\s*","",t)
        if v["type"]=="film":
            pre=re.split(r"\s*\((?:19|20)\d\d\)",t)[0].strip()
            t=pre if len(pre)>1 else re.sub(r"\s*\((?:19|20)\d\d\)\s*"," ",t).strip()
            t=re.sub(r"(?i)\s*[-–|:]?\s*\b(new released|new release|latest|superhit|blockbuster|south|hindi dubbed|full hd|full hindi)\b.*$","",t).strip() or t
        t=re.sub(r"(?i)\s*[-–|]?\s*\(?(full movie|full film|celý film|cały film|ganzer film|film complet|película completa)\)?\s*$","",t).strip(" |-–")
    if v["type"]=="film":
        raw_t=t
        t=re.sub(r"(?i)\s+[-–]\s+(full|film completo|película|pelicula)\b.*$","",t)
        t=re.sub(r"(?i)\s*\((?=[^)]*(movie|film|hd|full|english|free))[^)]*\).*$","",t)
        t=re.sub(r"(?i)\s+by Film&Clips.*$","",t); t=re.sub(r"\s+4K$","",t)
        mq=re.search(r"«([^»]+)»",t)
        if mq:
            my2=re.search(r"((?:19|20)\d\d)\s*(?:г|ж)",raw_t); y=y or (int(my2.group(1)) if my2 else None); t=mq.group(1)
        g+=[k for k in en_genres(raw_t) if k not in g]
        t=t.strip(" -–|")
    if not t: continue
    if v["type"]=="film": g=(genres(v["genres"])+[x for x in g if x not in genres(v["genres"])]) or ["Drama"]
    else: g=["Dokument"]
    items.append({"id":"yt:"+v["id"],"t":t,"ot":None,"y":y,"type":v["type"],"g":g,"dir":d,"dur":round(v["dur"]/60),"lang":v["lang"],"subs":v.get("subs") or [],"c":(v.get("country") or "").replace(" / svět","") or None,
      "src":"yt","ads":True,"q":None,"poster":"https://i.ytimg.com/vi/%s/hqdefault.jpg"%v["id"],"desc":None,
      "prov":"YouTube – %s (%s)"%(ch,v["operator"]),"page":"https://www.youtube.com/watch?v="+v["id"],"yt":v["id"],"ser":v.get("topic")})
best={}
for it in items:   # jeden film = jedna položka: z více kopií na Internet Archive nechat tu nejkvalitnější
    k=it.get("wd") or it["id"]; sc=(it.get("q") or 0, len(it.get("st") or []))
    if k not in best or sc>best[k][0]: best[k]=(sc,it)
items=[v[1] for v in best.values()]
for it in items:
    for k in [k for k,x in it.items() if x is None]: del it[k]
cat={"version":1,"generated":datetime.date.today().isoformat(),"items":items}
json.dump(cat,open("app/src/main/assets/www/catalog.json","w"),ensure_ascii=False,separators=(",",":"))
json.dump(cat,open("catalog.json","w"),ensure_ascii=False,separators=(",",":"))
print(len(items),Counter(i["type"] for i in items),Counter(i["src"] for i in items))
print("lang",Counter(i["lang"] for i in items)); print("genres",Counter(g for i in items for g in i["g"]).most_common())
print("IA q>=480:",sum(1 for i in items if i["src"]=="ia" and (i.get("q") or 0)>=480),"feature non-silent IA:",sum(1 for i in items if i["src"]=="ia" and i["type"]=="film" and i["lang"]!="silent"))
import os; print(os.path.getsize("catalog.json")//1024,"kB")
