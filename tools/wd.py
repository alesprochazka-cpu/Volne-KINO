import json,urllib.request,urllib.parse,sys
UA={"User-Agent":"tv-catalog-builder/1.0","Accept":"application/sparql-results+json"}
def q(s):
    r=urllib.request.Request("https://query.wikidata.org/sparql?"+urllib.parse.urlencode({"query":s}),headers=UA)
    return json.load(urllib.request.urlopen(r,timeout=120))["results"]["bindings"]
Q='''SELECT ?f ?ia ?kind (SAMPLE(?lc) AS ?cs) (SAMPLE(?le) AS ?en) (SAMPLE(?dc) AS ?desc) (MIN(YEAR(?d)) AS ?year) (MAX(?du) AS ?dur)
 (GROUP_CONCAT(DISTINCT ?gl;separator="|") AS ?genres) (GROUP_CONCAT(DISTINCT ?dl;separator="|") AS ?directors)
 (GROUP_CONCAT(DISTINCT ?c;separator="|") AS ?countries) (GROUP_CONCAT(DISTINCT ?lang;separator="|") AS ?langs) (GROUP_CONCAT(DISTINCT ?jur;separator="|") AS ?jurs)
WHERE { VALUES (?cls ?kind) { %s }
 ?f wdt:P31/wdt:P279* ?cls; p:P6216 ?st; wdt:P724 ?ia. ?st ps:P6216 wd:Q19652.
 OPTIONAL{?st pq:P1001 ?jur} OPTIONAL{?f rdfs:label ?lc FILTER(LANG(?lc)="cs")} OPTIONAL{?f rdfs:label ?le FILTER(LANG(?le)="en")}
 OPTIONAL{?f schema:description ?dc FILTER(LANG(?dc)="cs")} OPTIONAL{?f wdt:P577 ?d} OPTIONAL{?f wdt:P2047 ?du}
 OPTIONAL{?f wdt:P136 ?g. ?g rdfs:label ?gl FILTER(LANG(?gl)="cs")} OPTIONAL{?f wdt:P57 ?di. ?di rdfs:label ?dl FILTER(LANG(?dl)="en")}
 OPTIONAL{?f wdt:P495 ?c} OPTIONAL{?f wdt:P364 ?lo. ?lo wdt:P218 ?lang}
} GROUP BY ?f ?ia ?kind'''
out=[]
for cls in ['(wd:Q11424 "film")','(wd:Q5398426 "series")','(wd:Q7697093 "series")']:
    try:
        r=q(Q%cls); print(cls,len(r),file=sys.stderr); out+=r
    except Exception as e: print(cls,"ERR",e,file=sys.stderr)
rows=[{k:v["value"] for k,v in b.items()} for b in out]
json.dump(rows,open("data/wd_raw.json","w"),ensure_ascii=False)
from collections import Counter
print(len(rows),Counter(r["kind"] for r in rows))
print(Counter(c for r in rows for c in r.get("countries","").split("|")).most_common(8))
print(Counter(c for r in rows for c in r.get("jurs","").split("|")).most_common(8))
print(sum(1 for r in rows if r.get("cs")), "with cs label")
