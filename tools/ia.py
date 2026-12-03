import json,urllib.request,urllib.parse,re,sys
from concurrent.futures import ThreadPoolExecutor
UA={"User-Agent":"tv-catalog-builder/1.0"}
rows=json.load(open(sys.argv[1]))
US="http://www.wikidata.org/entity/Q30"
rows=[r for r in rows if US in r.get("countries","").split("|")]
seen={}
for r in rows: seen.setdefault(r["ia"],r)
rows=list(seen.values()); print(len(rows),"US-origin unique IA ids",file=sys.stderr)
LANGS={"cs":"cs","cz":"cs","cze":"cs","ces":"cs","czech":"cs","cesky":"cs","en":"en","eng":"en","english":"en","sk":"sk","slo":"sk","slovak":"sk","de":"de","ger":"de","german":"de","fr":"fr","fre":"fr","french":"fr","es":"es","spa":"es","spanish":"es","pl":"pl","pol":"pl","polish":"pl","it":"it","ita":"it","ru":"ru","rus":"ru","pt":"pt","por":"pt"}
def sublang(name):
    toks=re.split(r"[^a-z]+",name.lower().rsplit(".",1)[0])
    for t in reversed(toks):
        if t in LANGS: return LANGS[t]
    return "und"
def meta(r):
    for attempt in range(3):
        try:
            m=json.load(urllib.request.urlopen(urllib.request.Request("https://archive.org/metadata/"+urllib.parse.quote(r["ia"]),headers=UA),timeout=40)); break
        except Exception as e: m=None
    if not m or not m.get("files") or m.get("is_dark"): return None
    md=m.get("metadata",{})
    if md.get("mediatype")!="movies": return None
    if md.get("access-restricted-item")=="true": return None
    vids=[]
    for f in m["files"]:
        n=f["name"]; fmt=f.get("format","")
        if n.lower().endswith(".mp4") and ("h.264" in fmt.lower() or "mpeg4" in fmt.lower()) and f.get("private")!="true":
            try: L=float(f.get("length",0)) if ":" not in str(f.get("length","0")) else sum(float(x)*60**i for i,x in enumerate(reversed(str(f["length"]).split(":"))))
            except: L=0
            vids.append({"n":n,"h":int(f.get("height") or 0),"w":int(f.get("width") or 0),"len":L,"size":int(f.get("size") or 0),"src":f.get("source"),"orig":f.get("original",n)})
    if not vids: return None
    # group by original; pick best height per original
    groups={}
    for v in vids:
        k=v["orig"] if v["src"]=="derivative" else v["n"]
        if k not in groups or (v["h"],v["size"])>(groups[k]["h"],groups[k]["size"]): groups[k]=v
    eps=sorted(groups.values(),key=lambda v:v["n"])
    subs=[{"n":f["name"],"l":sublang(f["name"])} for f in m["files"] if f["name"].lower().endswith((".srt",".vtt")) and "asr" not in f.get("format","").lower()]
    desc=md.get("description","");  desc=desc[0] if isinstance(desc,list) else desc
    desc=re.sub(r"<[^>]+>"," ",desc or ""); desc=re.sub(r"\s+"," ",desc).strip()[:500]
    return {"wd":r,"eps":eps,"subs":subs,"desc":desc,"lic":md.get("licenseurl"),"ia_lang":md.get("language")}
with ThreadPoolExecutor(10) as ex: res=list(ex.map(meta,rows))
ok=[x for x in res if x]
json.dump(ok,open(sys.argv[2],"w"),ensure_ascii=False)
print(len(ok),"playable of",len(rows))
from collections import Counter
print("heights",sorted(Counter(min(1080,(e["eps"][0]["h"]//120)*120) for e in ok).items()))
print("multi-ep",sum(1 for e in ok if len(e["eps"])>1),"with subs",sum(1 for e in ok if e["subs"]),"cs subs",sum(1 for e in ok if any(s["l"]=="cs" for s in e["subs"])))
