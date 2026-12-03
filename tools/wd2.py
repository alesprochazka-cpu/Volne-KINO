import json,urllib.request,urllib.parse,sys,time,os
UA={"User-Agent":"VolneKinoCatalog/1.0","Accept":"application/sparql-results+json"}
def q(s):
    for a in range(6):
        try:
            r=urllib.request.Request("https://query.wikidata.org/sparql?"+urllib.parse.urlencode({"query":s}),headers=UA)
            out=json.load(urllib.request.urlopen(r,timeout=120))["results"]["bindings"]; time.sleep(62); return [{k:v["value"] for k,v in b.items()} for b in out]
        except Exception as e: print("retry",str(e)[:60],file=sys.stderr); time.sleep(70)
    return None
BASE="?f wdt:P31/wdt:P279* wd:Q11424; wdt:P10 ?v."
Q={"video":"SELECT ?f (SAMPLE(?v) AS ?video) (MIN(YEAR(?d)) AS ?year) (MAX(?du) AS ?dur) WHERE{%s OPTIONAL{?f wdt:P577 ?d} OPTIONAL{?f wdt:P2047 ?du}} GROUP BY ?f",
 "label":"SELECT ?f (SAMPLE(?lc) AS ?cs) (SAMPLE(?le) AS ?en) (SAMPLE(?dc) AS ?desc) WHERE{%s OPTIONAL{?f rdfs:label ?lc FILTER(LANG(?lc)='cs')} OPTIONAL{?f rdfs:label ?le FILTER(LANG(?le)='en')} OPTIONAL{?f schema:description ?dc FILTER(LANG(?dc)='cs')}} GROUP BY ?f",
 "genre":"SELECT ?f (GROUP_CONCAT(DISTINCT ?gl;separator='|') AS ?genres) WHERE{%s ?f wdt:P136 ?g. ?g rdfs:label ?gl FILTER(LANG(?gl)='cs')} GROUP BY ?f",
 "dir":"SELECT ?f (GROUP_CONCAT(DISTINCT ?dl;separator='|') AS ?directors) WHERE{%s ?f wdt:P57 ?di. ?di rdfs:label ?dl FILTER(LANG(?dl)='en')} GROUP BY ?f",
 "country":"SELECT ?f (GROUP_CONCAT(DISTINCT ?cl;separator='|') AS ?countries) WHERE{%s ?f wdt:P495 ?c. ?c rdfs:label ?cl FILTER(LANG(?cl)='cs')} GROUP BY ?f",
 "lang":"SELECT ?f (GROUP_CONCAT(DISTINCT ?lang;separator='|') AS ?langs) WHERE{%s ?f wdt:P364 ?lo. ?lo wdt:P218 ?lang} GROUP BY ?f"}
M={}
for k,s in Q.items():
    r=q(s%BASE); print(k,None if r is None else len(r),flush=True)
    for row in r or []: M.setdefault(row["f"],{"f":row["f"]}).update(row)
json.dump([v for v in M.values() if v.get("video")],open("data/wd_commons.json","w"),ensure_ascii=False)
B='''SELECT ?f (MAX(YEAR(?dd)) AS ?lastdeath) (COUNT(DISTINCT ?p) AS ?np) (COUNT(DISTINCT ?pd) AS ?ndead)
WHERE { ?f wdt:P6216 wd:Q19652; wdt:P724 ?ia; wdt:P57|wdt:P58|wdt:P86 ?p. OPTIONAL{?p wdt:P570 ?dd. BIND(?p AS ?pd)} } GROUP BY ?f'''
b=q(B); print("deaths",None if b is None else len(b)); json.dump(b or [],open("data/wd_deaths.json","w"))
