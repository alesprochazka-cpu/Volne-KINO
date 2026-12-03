I found 6 channels with independent proof of the operator, 7 where the operator is clear but the proof is weaker, and 6 candidates I excluded. Three limits apply to everything below:

- **Evidence pages were not opened.** My sandbox could reach only youtube.com and web search, so evidence URLs for nfa.cz, mediaguru.cz, lupa.cz, bontonfilm.cz and similar come from search snippets. Channel IDs, descriptions, playlists and durations were read live from YouTube on 2026-12-03.
- **Geo-blocking in CZ is untested.** Watch pages returned "Sign in to confirm you're not a bot" from my IP, so I could not read `availableCountries`.
- **Czech subtitles are unconfirmed for every channel**, for the same reason. Nothing I found suggests any of the international channels offer them.

I did test embeddability through YouTube's oEmbed endpoint (200 = embeddable, 401 = embedding disabled), sampling 3–8 videos from one or two playlists per channel. Every playlist ID below came from the channel's own `/playlists` page, and the 13-character ones are real: one of them (`PLI3pBVyfZTvI`) was opened and lists full films, though the others of that length (e.g. `PLcbCUWwLR6GA`) were not opened.

## A. Verified with independent evidence

### 1. Filmová klasika (best Czech source)
- **Channel:** https://www.youtube.com/@Filmovaklasika, ID `UCvHPiBVqqGABv4iRhVBSEiA`
- **Operator:** Národní filmový archiv (NFA), the state film archive. Its description reads "Národní filmový archiv uvádí vybrané české filmy ze své sbírky", and it links to nfa.cz.
- **Evidence:**
  - https://www.mediaguru.cz/narodni-filmovy-archiv-spustil-na-youtube-kanal-filmova-klasika (NFA calls it a new channel "plně v naší režii")
  - https://www.lupa.cz/n/film/
  - https://www.svetandroida.cz/youtube-narodni-filmovy-archiv-filmy
- **Content:** full Czech feature films, 1930s–1990, titled "(director, year, celý film)", typically 65–105 minutes. Czech audio; one playlist has English subtitles.
- **Embedding:** all 8 sampled returned 200.
- **Playlists:**

| Playlist | ID | Videos |
|---|---|---|
| Drama | `PLUplz1FMTxAHAdnSIA2LksFTikM8X-SIn` | 82 |
| Komedie | `PLUplz1FMTxAHtErr2QbfW-CYzInC-Uoyg` | 49 |
| Dětský film | `PLUplz1FMTxAFehqoxJe07p9EracgrddiO` | 23 |
| Krimi & detektivky | `PLI3pBVyfZTvI` | 16 |
| Československá nová vlna | `PLUplz1FMTxAFjQz9XOvKuW82qmx3KJlYT` | 13 |
| Czech Films with English Subtitles | `PLUplz1FMTxAHi-h2NS6bfQbW1m2TXj2ff` | 13 |
| Historický film | `PLUplz1FMTxAH1RgppJo0vCzuDaakOPjHD` | 12 |
| Filmové ateliéry Zlín | `PLUplz1FMTxAHL_3NiMwzjP_TepxhiCMjq` | 12 |
| Hudební filmy a muzikály | `PLUplz1FMTxAHbtFcTc9Sgk4-J5I7unOax` | 9 |
| Životopisný film | `PLUplz1FMTxAEIcnucCVLpX_hg-H19wDGO` | 8 |
| Povídkový film | `PLUplz1FMTxAFxgBHJN17VoRp2ik0vPrG5` | 7 |
| Československý noir | `PLUplz1FMTxAHXWspzToHDqJAfWWfyGHUZ` | 6 |
| Červená knihovna | `PLUplz1FMTxAHIb46CyyzO12EdmHafjNzY` | 6 |
| Satira | `PLUplz1FMTxAFCux242xOVMhwDCYVkn1Rm` | 5 |
| Horor, sci-fi, fantasy | `PLUplz1FMTxAFuQQJY-0Kp64nHYshfA-HZ` | 5 |
| MFF Cannes | `PLUplz1FMTxAEZQtqPA9jCS1ddJdRZ0HT7` | 5 |
| Druhá světová válka | `PLUplz1FMTxAFED6xYamXxoDUYzubw0nws` | 4 |
| Detektiv Martin | `PLUplz1FMTxAFRUHGREcvWNEtw8wfg6fmp` | 3 |
| Němý film | `PLUplz1FMTxAGhBC4NSkItuBp3uNcLZvZB` | 2 |
| Budovatelský film | `PLUplz1FMTxAHOkp3gIqE-0g3X1OnwK3-h` | 2 |

### 2. Národní filmový archiv (main institutional channel)
- **Channel:** https://www.youtube.com/@narodnifilmovyarchiv, ID `UCb1x9pULHmmpa7B-MNB7Z3A`
- **Operator:** NFA; links to nfa.cz. Evidence as for channel 1.
- **Content:** mostly trailers and talks, plus archival shorts, newsreels and non-fiction. Embedding returned 200 on 8 samples from the first playlist.
- **Playlists:**
  - Filmová klasika (celé filmy online), `PLCvUgDACuTOBfk1Vll4sGkRw3cSIprifH`, 46 full features (overlaps with channel 1)
  - Mezi traumatem a budováním (post-war non-fiction), `PLCvUgDACuTOASZ7eYjZqk8_QAFzbiikty`, 28
  - Heydrichiáda, `PLCvUgDACuTOCrUsaG3jsRDc1cCNvjevWq`, 30
  - Filmy Jana Kříženeckého, `PLCvUgDACuTODLecg7yV1Nqencv2jlbiK-`, 38
  - Zpravodajský film, `PLCvUgDACuTOBaaaBncjPrJ67LJgp-Wczb`, 20
  - Animované agitky Václava Bedřicha, `PLCvUgDACuTOC0cIO7aGKRwZ7zTj-9yHM0`, 16
  - Americké válečné dokumenty v Československu, `PLCvUgDACuTOCQ63MVarI6XQb48YGkXJNh`, 7

### 3. Dokumenty České televize
- **Channel:** https://www.youtube.com/@ctdoku, ID `UC7yXEWDQJF56FdtsyII4OmA`, verified badge
- **Operator:** Česká televize, the public broadcaster.
- **Evidence:** https://www.mediaguru.cz/ct-loni-zvysila-dosah-v-digitalu-spustila-sedm-kanalu-na-youtube (ČT launched seven YouTube channels in 2025, this one named). The channel links to ceskatelevize.cz/ivysilani.
- **Content:** full Czech documentaries, but mostly about 26 minutes rather than feature length. Embedding returned 200 on 8 samples.
- **Playlists:**
  - Zóna zájmu, `PL8hk7jzDUFlDVrxdTUYBnskewTnQemBc6`, 46
  - Všechno, co nebudu, `PL8hk7jzDUFlBQGatdI_5Tpkj9yLP-Ax8M`, 5
  - Status: samota, `PL8hk7jzDUFlB3tESVbcFiexgqy0d8h287`, 4
- **Related:** Reportéři ČT, https://www.youtube.com/@reporteri_ct, ID `UCR0B4fydHrS0S0oHlGZlNGQ`, playlist `PLw6ys3i7vIAVoXJtSQdnKip5gyct60hE-` (165 episodes of current-affairs journalism).
- The same article names "Archiv ČT", "ČT art" and "Déčko" channels; I could not locate their handles.

### 4. Korean Classic Film
- **Channel:** https://www.youtube.com/@KoreanFilm, ID `UCvH6u_Qzn5RQdz9W198umDw`
- **Operator:** Korean Film Archive (KOFA), a state archive.
- **Evidence:**
  - https://blog.youtube/news-and-events/70-korean-cinema-classics-come-to/
  - https://www.mcst.go.kr/english/policy/kocis/newsView.jsp?pSeq=281 (Korean culture ministry, names the handle)
- **Content:** full Korean features from the 1930s to 1990s, some in 4K. Korean audio with English subtitles on most titles, per the sources. Embedding returned 200 on 8 samples.
- **Playlists:** the channel has dozens of curated ones, for example:
  - Ahn Sung-ki memorial, `PL28d5JImIlH5KvTpdqRhuIFZJ3h7TQLCf`, 10
  - Lee Man-hee, `PL28d5JImIlH7ii0TndOFT9PHBUnEERoCm`, 12
  - Yu Hyun-mok, `PL28d5JImIlH4RH9c7j6e7IGGFoMo7J-Ow`, 8
  - Chung Jin Woo, `PL28d5JImIlH5OU4WfmeM7FSZgzkAEY8Qx`, 4
  - Im Kwon-taek, `PL28d5JImIlH4XUXtHP6gsFZIcoJ03MhtP`, 3
- The uploads list (`UUvH6u_Qzn5RQdz9W198umDw`, about 680 videos) also contains clips and commentary, so filter by duration.

### 5. Mosfilm (English-facing channel)
- **Channel:** https://www.youtube.com/@Mosfilm_eng, ID `UCm5U4zqpahzyNXBv5ZT51Jw`
- **Operator:** Mosfilm Cinema Concern, the Russian state studio and rights holder; links to en.mosfilm.ru. You may want to weigh the state ownership as a policy question.
- **Evidence:**
  - https://www.themoscowtimes.com/archive/mosfilm-uploads-classics-to-youtube
  - https://www.openculture.com/2022/07/watch-70-soviet-films-free-online-courtesy-of-mosfilm-the-hollywood-of-the-soviet-union.html
- **Content:** full Soviet and Russian features in Russian. Subtitle playlists exist for English, Spanish, Arabic and German, none for Czech. Embedding returned 200 on 8 samples. Sources say some titles are region-restricted.
- **Playlists:**
  - Full movies with English subtitles, `PL7EqAsBxqGggrcgR5EkZmWtLydBdTS6hF`, 160
  - Drama, `PL7EqAsBxqGgjipzfY7nN_FILn8kQAhE87`, 85
  - War movies, `PL7EqAsBxqGggzz6k2wjqVzd35VDyZnI-B`, 61
  - Tarkovsky, `PL7EqAsBxqGgjarBzACNmCNDdr0y0iFu8U`, 9
  - War and Peace, `PL7EqAsBxqGgjSVnUCKe4XszPVUblcQMac`, 4
- **Russian main channel:** https://www.youtube.com/@MosfilmRuOfficial, ID `UCEK3tT7DcfWGWJpNEDBdWog`, verified badge.

### 6. DW Documentary
- **Channel:** https://www.youtube.com/@DWDocumentary, ID `UCW39zufHfsuGgpLviKh297Q`, verified badge
- **Operator:** Deutsche Welle, Germany's public international broadcaster; links to dw.com/en/tv/docfilm/s-3610.
- **Evidence:** https://www.openculture.com/2021/04/watch-400-documentaries-from-german-broadcaster-deutsche-welle.html
- **Content:** full documentaries of 28–58 minutes in English. Embedding returned 200 on 8 samples.
- **Playlists:**
  - Crime & Corruption, `PLovlAKbQVz6D3nqwNV7XmIAJBlZ_6OmYw`, 89
  - Background on the War in Ukraine, `PLovlAKbQVz6Aon7itnl8OIilO2O16JCuE`, 42
  - Climate Change, `PLovlAKbQVz6BufA7Y-gmoYIVQsGxQH0iH`, 23
  - Train Ride Documentaries, `PLovlAKbQVz6DoWH3TuN06TWGA5VTbZ6nR`, 15
  - Us & Them, `PLovlAKbQVz6ADQRs-01GJxfY-phAbHCmo`, 11
  - Hitler's Reich, `PLovlAKbQVz6ALEUpkLQMB7KuU1qPPU9SI`, 4

## B. Operator clear, but weaker proof

For these the operator is either self-declared on the channel or is a licensed distributor or aggregator rather than the original producer. Decide whether they meet your "rights holder" bar.

### 7. FILMY ČESKY A SLOVENSKY (not usable in an embedded player)
- **Channel:** https://www.youtube.com/@FILMYCESKYASLOVENSKY447, ID `UCoemQ3xsaVdIYtnh2B7K3Eg`, verified badge, about 780K subscribers. Formerly "Filmy česky a zadarmo".
- **Operator:** AQS a.s. (Magic Box / Bioscop), a Czech distributor; the channel links to aqs.cz.
- **Evidence:**
  - https://filmcommission.gov.cz/director/aqs-as-magic-box/ (Magic Box profile stating a Google/YouTube contract)
  - https://www.skrblik.cz/telefon/filmy-online-zdarma/
  - https://eurozpravy.cz/kultura/film-a-tv/na-youtube-je-hromad-filmu-ktere-lze-shlednout-legalne-pracovni-nazev.61ac7302
- **Embedding is disabled:** all 24 sampled videos across three playlists returned 401. Re-test from your side, but as it stands this channel cannot be played in the embedded player.
- **Content:** it is the largest Czech catalogue, about 1,000 videos of features, documentaries, animation and series. This also answers your Krátký film Praha question: I found no channel of its own, and its documentaries appear here.
- **Playlists:**
  - Krátký film - dokumenty, `PLql8Ul6KKObI1u7Ujxaxj7-CC4-si7FKt`, 63
  - Zdeněk Troška, `PLql8Ul6KKObJkmfas2rBTNuGNw9UIARe2`, 18
  - Jan Svěrák, `PLql8Ul6KKObLy9-O0i48pyCa35-iqrGnZ`, 22
  - Martin Kratochvíl dokumenty, `PLql8Ul6KKObKtCobYXmjG4mwmWIptazK1`, 102
  - FAMU, `PLJa2IabMew_A`, 23

### 8. KoukeYTe - celé filmy zdarma
- **Channel:** https://www.youtube.com/@KoukeYTe-celéfilmyzdarma, ID `UCg5m6u890_WGiqOsbJ3Mr4w`, about 140K subscribers
- **Operator:** Bontonfilm a.s., self-declared. The description says "Ke všem těmto filmům máme potřebná práva" and links to bontonfilm.cz and shop.bontonfilm.cz.
- **Evidence:** https://touchit.sk/ako-si-pozriet-pozriet-filmy-na-youtube-zadarmo/507414/ lists it as a legal source without naming Bontonfilm. I found no independent page naming Bontonfilm as operator. To close this, check whether bontonfilm.cz links to the channel.
- **Content:** Czech films and Czech-dubbed foreign films, 50–100 minutes. Embedding returned 200 on 8 samples.
- **Playlists:**
  - CELÉ FILMY, `PL0NxBdMaWrKA6Qar9_STIeIOA320Nh0yI`, 108
  - České filmy, `PL0NxBdMaWrKDckssFL5YQh1O6a0LrAoxk`, 51
  - Dokumenty, `PL0NxBdMaWrKDEM9oWen-HtY9xT6WazATX`, 56
  - Drama, `PL0NxBdMaWrKAYMHvM77LWGP318vL7SUoS`, 26
  - Komedie, `PL0NxBdMaWrKA__tpLz4cRzB6LN0BUElgZ`, 15
  - Vorel Film, `PL0NxBdMaWrKBnOXJWXYbi0WOYgy_1XDwb`, 6

### 9. Filmy česky od Urania s.r.o.
- **Channel:** https://www.youtube.com/@FilmyceskyodUraniasro, ID `UCGTh08fOviSglXLtbGPuUzQ`, about 52K subscribers
- **Operator:** Urania s.r.o., a Czech distributor, self-declared; links to urania.cz.
- **Evidence:** the company itself is confirmed as a distributor, but I found no independent page tying it to this channel.
  - https://www.filmovyprehled.cz/en/person/113397/urania-sro
  - https://www.mediaguru.cz/urania-dodala-sweet-tv-obsah-pro-dalsi-bezplatne-filmove-kanaly
- **Content:** Czech-dubbed foreign films and series (Inspektor Rebus, Fantozzi, 800 slov), 67–105 minutes. Embedding returned 200 on 3 samples.
- **Playlists:**
  - Nové filmy česky, `PLxVH_OHEjtKsW8_BhLKEE_nYv3FpE49IS`, 123
  - Krimi, `PLxVH_OHEjtKt1g70T9K_xrnBK9BQcUx9Q`, 49
  - Válečné a westerny, `PLxVH_OHEjtKvmXEj0ouk8iL_oKJArfPN_`, 44
  - Romantické, `PLxVH_OHEjtKt_M90i0P6RRBZT59Txx0x3`, 29
  - Komedie, `PLxVH_OHEjtKvZquIra7RCDDFxtXSPdx8k`, 12
  - Fantozzi, `PLxVH_OHEjtKt3hjrcVyjQwIBxTeC0GIEi`, 11

### 10. Free Documentary
- **Channel:** https://www.youtube.com/@FreeDocumentary, ID `UCijcd0GR0fkxCAZwkiuWqtQ`, verified badge
- **Operator:** Quintus Studios GmbH, Berlin (imprint in the description). It is a producer and licensed distributor, not always the original producer.
- **Evidence:** https://blog.littledotstudios.com/en-gb/news-views/quintus-studios
- **Content:** English documentaries of about 52 minutes. Embedding returned 200 on 8 samples.
- **Playlists:**
  - Earth Untold, `PLLgqOez346ZNDWpR6-4rJ2NpX-ch6V4bJ`, 19
  - Habitats of the World, `PLLgqOez346ZM7G5AZpv3buz58gnysnGX4`, 21
  - World's Toughest Ships & Planes, `PLLgqOez346ZMjDiNjU-2px5xIkotJ5fNP`, 22
  - World's Last Tribes, `PLLgqOez346ZOm3oWHNGXHaZjukMffkMzw`, 14

### 11. Real Stories and Timeline - World History Documentaries
- **Channels:**
  - Real Stories, https://www.youtube.com/@RealStories, ID `UCu4XcDBdnZkV6-5z2f16M0g`
  - Timeline, https://www.youtube.com/@TimelineChannel, ID `UC88lvyJe7aHZmcvzvubDFRg`
- **Operator:** Little Dot Studios (All3Media), which licenses programmes from the BBC, Channel 4 and others. It is an authorised licensee, not the producer.
- **Evidence:**
  - https://www.littledotstudios.com/en-us/network
  - https://blog.littledotstudios.com/de-de/news-views/timeline
  - https://digiday.com/future-of-tv/youtube-channel-real-stories-gets-1-million-daily-youtube-views/
- **Content:** English documentaries of 45–140 minutes. Embedding returned 200 on 8 samples each.
- **Geo-blocking:** licensed broadcast content like this is often region-limited per title, so check each video from a Czech IP.
- **Playlists:**
  - Real Stories, Corruption Documentaries, `PLKX-YBD4nIPddfYtcRHgbXp1Rz1mlyrJ4`, 38
  - Real Stories, Documentary Marathons, `PLKX-YBD4nIPfSvn9wr-gd0moNTumJ9_ys`, 25
  - Timeline, Classics, `PLhMDlPcDRBKTptoEyHdlcd2GP_9Mi4hnl`, 325
  - Timeline, World War II In Color, `PLhMDlPcDRBKQ5iQZNKF1LrT61CHPB4k5T`, 13
  - Timeline, Ancient Civilisations, `PLhMDlPcDRBKR1CvY6P_whRv8x1-R9sTLC`, 19

### 12. ARTE.tv Documentary
- **Channel:** https://www.youtube.com/@artetvdocumentary, ID `UCVogAsASqbceBmQMi1WA39g`, verified badge
- **Operator:** ARTE; links to arte.tv/en. I did not find a separate independent page, so this rests on the badge and links.
- **Content:** English or English-subtitled reports and documentaries, many only 12–36 minutes. Embedding returned 200 on 8 samples. Wikipedia lists ARTE's online subtitle languages as English, Spanish, Polish and Italian, with no Czech. ARTE often restricts by territory per title.
- **Playlists:**
  - Arte Reportage, `PL-eZcc0GI8-V7YRL2wmJhXYIKg8OIrh85`, 22
  - Nature, `PL-eZcc0GI8-Vpqjzo1Dau8yhXEVTP9Rnq`, 59
  - Stories From the Continent, `PL-eZcc0GI8-X3iinpmRf0OjdYGP5z2F_i`, 102
- **Sister channels:** @artetvculture (cinema and culture) and @ARTEde, ID `UCLLibJTCy3sXjHLVaDimnpQ` (German).

### 13. FRONTLINE PBS and NFB
Both operators are certain (verified badges, links to pbs.org and nfb.ca), but I did not look for independent evidence pages.
- **FRONTLINE PBS | Official:** https://www.youtube.com/@frontline, ID `UC3ScyryU9Oy9Wse3a8OAmYQ`. Playlists `PL_pPc6-qR9Zxu-Wr0_NOuu34PUOP2noXT` (144 episodes) and `PL_pPc6-qR9ZwyXH3Vua7-QvvS6MX7Xr27` (49). The first mixes full 53–85 minute films with shorter clips. Embedding returned 200.
- **NFB (National Film Board of Canada):** https://www.youtube.com/@nfb, ID `UCeihXBww7ckKsKDF3JX13gA`. Mostly shorts and animation; The Classics, `PLcbCUWwLR6GA`, 23.

## C. Unverified, excluded

- **"Česká filmová klasika"** (https://www.youtube.com/@Českáfilmováklasika, `UCYaOg_rguYLsHrz2IjlvnGQ`). This is not the NFA channel, despite 2018–2020 press tying that name to an NFA project.
  - Its description calls it "Český Filmový Klub … Hollywood classics dubbed to Czech", "operated exclusively by Blue Sky Film Distribution, a.s."
  - Its featured channels are a multi-language aggregator network (Filmy v češtině, Filmek Magyarul, Filmy po Polsku, Kings of Horror, The Movie Club).
  - The licensing claim is self-asserted only. I found no independent source linking Blue Sky to it, and it is a licensee at best.
  - Its single playlist (`PL1cpez5jRHoDK1x5rk1-bsz-YnaxQSk10`, 68 videos) showed zero items from my non-Czech IP, which may mean geo-restriction.
- **"Filmy v češtině"** (https://www.youtube.com/@filmvcestine, `UCv0W5cceRN1yunMx4p44OgQ`). It belongs to the same aggregator network and says its films are "licensed thanks to ads", but names no operator and I found none. Press sources contradict each other on whether Bioscop or Magic Box is behind it. Full films are present and embeddable.
- **Slovenský filmový ústav** (https://www.youtube.com/@SlovakFilmInstitute, `UCZOEpvY0rWfgJZOsFpFi4xA`). The operator is genuine (links to sfu.sk), but the channel has only trailers and 1–3 minute extracts. Its "Slovenské filmy" playlist (`PLe6y98_nfD4c4RCo8HAmCpT0R5kI7Sa1V`) contains no full films.
- **Popcornflix** (https://www.youtube.com/@Popcornflix, `UCVFYikepF-avelvuIaQ_lHA`). Its parent, Chicken Soup for the Soul Entertainment, went into Chapter 7 liquidation in 2024. Current ownership rests on a single report (https://cordcuttersnews.com/redbox-sister-streaming-service-popcornflix-is-back-online-with-free-movies-tv-shows/), so the rights status of the catalogue is unclear, and US-licensed films are probably geo-blocked. Full films are present and embeddable.
- **NASA** (https://www.youtube.com/@NASA, `UCLA_DiR1FfKNvjuUpBHmylQ`). The operator is certain, but I found no playlist of full-length documentaries, only mission coverage, briefings and trailers. Add individual videos by hand if you want them.
- **"Filmy top CZ"** (`UCFm3QY65I1YceM9ieCCMffA`) and similar. Anonymous, no rights statement; exclude.

## What would close the gaps

To finish verification from your side, either allow nfa.cz, bontonfilm.cz, urania.cz, aqs.cz and mediaguru.cz in the network settings, or run a region check per video from a Czech IP.