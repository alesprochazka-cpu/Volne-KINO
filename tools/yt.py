import json,urllib.request,re,sys,time,os
from concurrent.futures import ThreadPoolExecutor
H={"User-Agent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36","Accept-Language":"cs,en;q=0.8","Cookie":"CONSENT=YES+1; SOCS=CAI"}
MAXV=int(os.environ.get("MAXV","600"))
def get(u,data=None):
    h=dict(H);
    if data: h["Content-Type"]="application/json"
    return urllib.request.urlopen(urllib.request.Request(u,data=data,headers=h),timeout=40).read().decode("utf-8","replace")
def secs(t):
    p=[int(x) for x in t.split(":")]; return sum(v*60**i for i,v in enumerate(reversed(p)))
def walk(o,out,tok):
    if isinstance(o,dict):
        if "playlistVideoRenderer" in o:
            v=o["playlistVideoRenderer"]
            try: out.append({"id":v["videoId"],"title":"".join(r["text"] for r in v["title"]["runs"]),"dur":int(v.get("lengthSeconds",0))})
            except Exception: pass
        elif "lockupViewModel" in o:
            v=o["lockupViewModel"]; d=json.dumps(v)
            t=None
            try: t=v["metadata"]["lockupMetadataViewModel"]["title"]["content"]
            except Exception:
                m=re.search(r'"title": \{"content": "((?:[^"\\\\]|\\\\.)*)"',d); t=json.loads('"'+m.group(1)+'"') if m else None
            mm=re.search(r'"text": "(\d+(?::\d+)+)"',d)
            if t and v.get("contentId") and v.get("contentType","LOCKUP_CONTENT_TYPE_VIDEO")=="LOCKUP_CONTENT_TYPE_VIDEO": out.append({"id":v["contentId"],"title":t,"dur":secs(mm.group(1)) if mm else 0})
        elif "continuationItemRenderer" in o or "continuationItemViewModel" in o:
            m=re.search(r'"token": "([^"]+)"',json.dumps(o))
            if m: tok.append(m.group(1))
        else:
            for x in o.values(): walk(x,out,tok)
    elif isinstance(o,list):
        for x in o: walk(x,out,tok)
def playlist(pid):
    html=get("https://www.youtube.com/playlist?list="+pid+"&hl=cs")
    m=re.search(r"var ytInitialData = (\{.*?\});</script>",html,re.S)
    if not m: return []
    ver=(re.search(r'"INNERTUBE_CLIENT_VERSION":"([^"]+)"',html) or [0,"2.20240101.00.00"])[1]
    out=[];tok=[]; walk(json.loads(m.group(1)),out,tok)
    while tok and len(out)<MAXV:
        body=json.dumps({"context":{"client":{"clientName":"WEB","clientVersion":ver,"hl":"cs","gl":"CZ"}},"continuation":tok[0]}).encode()
        n=len(out); tok2=[]
        try: walk(json.loads(get("https://www.youtube.com/youtubei/v1/browse?prettyPrint=false",body)),out,tok2)
        except Exception as e: print("cont fail",e,file=sys.stderr); break
        if len(out)==n: break
        tok=tok2; time.sleep(0.5)
    return out
def oembed(vid):
    for a in range(2):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request("https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v="+vid,headers=H),timeout=30)).get("author_name")
        except urllib.error.HTTPError as e:
            if e.code in (401,403,404,400): return "ERR%d"%e.code
            time.sleep(3)
        except Exception: time.sleep(2)
    return "ERR"
if __name__=="__main__":
    cache=json.load(open("data/yt_cache.json")) if os.path.exists("data/yt_cache.json") else {}
    items={}
    for s in json.load(open("data/yt_sources.json")):
        for genre,pid in s["playlists"]:
            if pid not in cache:
                try: cache[pid]=playlist(pid)
                except Exception as e: print("FAIL",pid,e,file=sys.stderr); continue
                json.dump(cache,open("data/yt_cache.json","w"),ensure_ascii=False); time.sleep(1)
            vs=[v for v in cache[pid] if v["dur"]>=s.get("min",20)*60 and v["dur"]<=5*3600 and not re.search(r"trailer|teaser|ukázka|#shorts|livestream|live stream|24/7",v["title"],re.I)]
            print("%-28s %-36s %4d / %4d"%(s["channel"][:28],pid,len(vs),len(cache[pid])),file=sys.stderr)
            for v in vs:
                it=items.setdefault(v["id"],{**v,"channel":s["channel"],"operator":s["operator"],"type":s["type"],"lang":s["lang"],"country":s.get("country"),"subs":list(s.get("subs",[])),"genres":[],"topic":None})
                if genre=="__ensub":
                    if "en" not in it["subs"]: it["subs"].append("en")
                elif s["type"]=="dokument": it["topic"]=it["topic"] or genre
                elif genre not in it["genres"] and not pid.startswith("UU"): it["genres"].append(genre)
    L=list(items.values())
    oc=json.load(open("data/yt_oembed.json")) if os.path.exists("data/yt_oembed.json") else {}
    todo=[v["id"] for v in L if v["id"] not in oc]
    with ThreadPoolExecutor(6) as ex:
        for vid,a in zip(todo,ex.map(oembed,todo)): oc[vid]=a
    json.dump(oc,open("data/yt_oembed.json","w"),ensure_ascii=False)
    for v in L: v["oembed_author"]=oc[v["id"]]
    json.dump(L,open("data/yt_raw.json","w"),ensure_ascii=False)
    from collections import Counter
    print(len(L),Counter(v["channel"] for v in L).most_common()); print("blocked",Counter(v["channel"] for v in L if str(v["oembed_author"]).startswith("ERR")).most_common())
    print("author mismatch",Counter((v["channel"],v["oembed_author"]) for v in L).most_common(30))
