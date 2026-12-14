#!/usr/bin/env python3
"""
Génère assets/data/ipa-data.js, le fichier de données utilisé par la carte.

Le site est statique : au lieu de télécharger PHOIBLE (27 Mo) à chaque visite,
on prépare ici, une fois pour toutes, un petit fichier qui contient pour chaque
pays la liste de ses langues et l'inventaire phonologique de chacune.

Usage (Python 3.8+, aucune dépendance) :
    python scripts/build_data.py            # génère le fichier
    python scripts/build_data.py --details  # affiche en plus l'inventaire choisi pour chaque langue

Sources :
  - PHOIBLE (https://phoible.org) : inventaires phonologiques, licence CC BY-SA 3.0
  - mledoze/countries (paquet npm world-countries) : langues officielles par pays, licence ODbL 1.0
"""

import argparse
import collections
import csv
import datetime
import io
import json
import re
import sys
import unicodedata
import urllib.request
import zipfile
from pathlib import Path

PHOIBLE_URL = "https://raw.githubusercontent.com/phoible/dev/master/data/phoible.csv.zip"
COUNTRIES_URL = "https://cdn.jsdelivr.net/npm/world-countries@5.1.0/countries.json"
OUTPUT = Path(__file__).resolve().parent.parent / "assets" / "data" / "ipa-data.js"

# Codes génériques (macrolangues ISO 639-3) remplacés partout par une langue présente dans PHOIBLE.
LANGUAGE_SUBSTITUTIONS = {
    "ara": "arb",  # arabe => arabe standard
    "sqi": "als",  # albanais => albanais tosque (comme pour l'Albanie)
}

# Pays dont les langues ne correspondent pas exactement aux codes ISO fournis par le jeu de données pays.
# La liste remplace entièrement les langues du pays.
COUNTRY_LANGUAGES = {
    "AL": ["als"],
    "AR": ["spa", "gug"],
    "AS": ["eng", "smq"],
    "AT": ["deu"],  # bar (austro-bavarois) => deu, absent de PHOIBLE
    "EG": ["arz"],  # arabe (égyptien)
    "PY": ["spa", "gug"],
    "BO": ["spa", "ayr", "gug", "quh"],
    "MA": ["ary", "tzm", "shi"],
    "DZ": ["arb"],
    "NA": ["afr", "deu", "eng", "her", "hgm", "kwn", "ndo"],  # retirés : tsn (tswana), loz (lozi)
    "NF": ["eng"],  # retiré : pih (norfuk)
    "NO": ["nob", "sme"],  # retiré : nno ; smi => sme
    "NP": ["npi"],
    "BN": ["kxd"],
    "AF": ["pes", "pst", "pbu"],  # pus => pes (persan), pst (pachto du Sud) et pbu (pachto du Nord)
    "AZ": ["azb", "azj"],  # aze => azb (azéri du Sud) et azj (azéri du Nord)
    "BA": ["hrv", "srp"],  # retiré : bos
    "BQ": ["nld", "eng"],  # retiré : pap (papiamento)
    "BW": ["eng"],  # retiré : tsn (tswana)
    "BY": ["rus"],  # retiré : bel (biélorusse)
    "BZ": ["bzj", "eng", "spa"],  # le jeu de données pays écrit bjz (baruga, Papouasie) au lieu de bzj (créole bélizien)
    "CD": ["fra", "lin", "swh"],  # retirés : lua (luba-kasaï), kon (kongo)
    "CG": ["fra", "lin"],  # retiré : kon (kongo)
    "CK": ["eng"],  # retiré : rar (maori des îles Cook)
    "CN": ["cmn"],  # zho => cmn
    "CW": ["eng", "nld"],  # retiré : pap (papiamento)
    "EE": ["ekk"],  # est => ekk
    "AW": ["nld"],  # retiré : pap (papiamento)
    "EH": ["shi", "spa"],  # retiré : mey
    "ES": ["spa", "cat", "eus"],  # retiré : glc
    "FJ": ["eng", "fij"],  # retiré : hif (hindi des Fidji)
    "HK": ["yue", "eng"],  # zho => yue
    "HT": ["fra", "kmv"],  # hat => kmv
    "IM": ["eng", "gle"],  # glv => gle
    "IQ": ["arb", "ckb"],  # retiré : arc
    "IR": ["pes"],  # fas => pes
    "KE": ["eng", "swh"],  # swa => swh
    "KI": ["eng"],  # retiré : gil (gilbertin)
    "KZ": ["rus"],  # retiré : kaz (kazakh)
    "LV": ["lvs"],  # lav => lvs
    "ME": ["srp", "als", "hrv"],  # retiré : cnr (monténégrin) ; bos ?
    "MG": ["fra", "plt"],  # mlg => plt
    "MH": ["eng"],  # retiré : mah (marshallais)
    "MO": ["cmn", "por"],  # zho => cmn
    "MP": ["eng", "cha"],  # retiré : cal (carolinien)
    "MW": ["eng"],  # retiré : nya
    "MY": ["eng", "zsm"],  # msa => zsm
    "NR": ["eng"],  # retiré : nau (nauruan)
    "NU": ["eng"],  # retiré : niu (niuéen)
    "NZ": ["eng", "mri"],
    "PE": ["spa", "ayr", "quh"],  # aym => ayr, que => quh
    "PG": ["eng"],  # retirés : tpi (tok pisin), hmo (hiri motu)
    "SC": ["eng", "fra"],  # retiré : crs (créole seychellois)
    "SG": ["eng", "cmn", "tam", "zsm"],  # msa => zsm
    "SZ": ["eng"],  # retiré : ssw (swati)
    "TK": ["eng"],  # retirés : tkl (tokelau), smo (samoan)
    "TV": ["eng"],  # retiré : tvl (tuvaluan)
    "TW": ["cmn"],  # pas de code pour le mandarin de Taïwan
    "TZ": ["eng", "swh"],  # swa => swh
    "UG": ["eng", "swh"],  # swa => swh
    "UZ": ["rus", "uzn"],  # uzb => uzn
    "VA": ["ita"],  # retiré : lat
    "VU": ["eng", "fra"],  # retiré : bis (bichelamar)
    "WS": ["eng"],  # retiré : smo (samoan)
    "ZA": ["afr", "eng", "nde", "sot", "xho", "zul"],  # nbl => nde ; retirés : ven, tso, tsn, ssw, nso
    "ZW": ["eng", "kck", "nde", "sna", "sot", "toi", "xho"],  # retirés : zib, ven, tsn, tso, nya, ndc, khi, bwg
}

# Inventaire imposé pour une langue, quand le choix automatique ne convient pas.
# Les identifiants viennent de la colonne InventoryID de PHOIBLE (voir --details).
PINNED_INVENTORIES = {
    "jpn": "pe634a",  # japonais de Tokyo (le choix automatique prend SPA, qui compte tons et géminées comme phonèmes)
}

# Inventaire imposé pour une langue dans un pays précis, quand PHOIBLE décrit la variété nationale.
COUNTRY_INVENTORIES = {
    ("US", "eng"): "peba87",  # English (American)
    ("AU", "eng"): "p28175",  # English (Australian)
    ("NZ", "eng"): "p64863",  # English (New Zealand)
    ("BR", "por"): "pb2967",  # Portuguese (Brazilian), São Paulo
    ("PT", "por"): "p145f0",  # Portuguese (European), Lisbonne
}

# Sources PHOIBLE dont la notation est moins lisible (ex. UPSID écrit « t̪|t »), utilisées en dernier recours.
LOW_PRIORITY_SOURCES = {"upsid"}

STANDARD_DIALECT = re.compile(r"standard|\bRP\b|received", re.IGNORECASE)


def download(url):
    print(f"Téléchargement de {url}")
    with urllib.request.urlopen(url, timeout=120) as response:
        return response.read()


def load_phoible():
    """Retourne {InventoryID: inventaire}, dans l'ordre du fichier."""
    archive = zipfile.ZipFile(io.BytesIO(download(PHOIBLE_URL)))
    csv_name = next(name for name in archive.namelist() if name.endswith(".csv"))
    reader = csv.DictReader(io.TextIOWrapper(archive.open(csv_name), encoding="utf-8"))

    inventories = collections.OrderedDict()
    for row in reader:
        name = row["LanguageName"]
        if name.isupper() or name.islower():  # UPSID écrit « FIJIAN », d'autres sources « herero »
            name = name.title()
        inventory = inventories.setdefault(row["InventoryID"], {
            "id": row["InventoryID"],
            "iso": row["ISO6393"],
            "name": name,
            "dialect": None if row["SpecificDialect"] == "NA" else row["SpecificDialect"],
            "source": row["Source"],
            "consonants": [],
            "vowels": [],
            "tones": [],
            "marginal": [],
        })
        # PHOIBLE note le g avec U+0261 (ɡ) ; on s'assure qu'aucun g ASCII ne s'y glisse.
        phoneme = row["Phoneme"].replace("g", "ɡ")
        group = {"consonant": "consonants", "vowel": "vowels", "tone": "tones"}[row["SegmentClass"]]
        if phoneme not in inventory[group]:
            inventory[group].append(phoneme)
        if row["Marginal"] == "TRUE" and phoneme not in inventory["marginal"]:
            inventory["marginal"].append(phoneme)
    return inventories


def all_phonemes(inventory):
    return inventory["consonants"] + inventory["vowels"] + inventory["tones"]


def base_letters(phoneme):
    """Le phonème sans ses diacritiques, pour comparer des sources qui notent les détails différemment."""
    return "".join(c for c in unicodedata.normalize("NFD", phoneme) if not unicodedata.combining(c))


def similarity(a, b):
    a = {base_letters(p) for p in all_phonemes(a)}
    b = {base_letters(p) for p in all_phonemes(b)}
    return len(a & b) / len(a | b)


def default_inventory(candidates):
    """
    Choisit l'inventaire par défaut d'une langue parmi ceux de PHOIBLE :
      1. de préférence une description générale ou standard plutôt qu'une variété régionale ;
      2. de préférence une source à la notation lisible (pas UPSID) ;
      3. puis l'inventaire le plus proche des autres sources (le plus représentatif).
    """
    def is_regional(inventory):
        dialect = inventory["dialect"]
        return (dialect is not None and not STANDARD_DIALECT.search(dialect)) or "(" in inventory["name"]

    def rank(inventory):
        consensus = sum(similarity(inventory, other) for other in candidates if other is not inventory)
        return (is_regional(inventory), inventory["source"] in LOW_PRIORITY_SOURCES, -consensus)

    return min(candidates, key=rank)


def country_language_codes(countries):
    """Retourne {code pays ISO 3166-1 alpha-2: [codes de langue ISO 639-3]}."""
    result = {}
    for country in countries:
        code = country["cca2"]
        if code in COUNTRY_LANGUAGES:
            result[code] = list(COUNTRY_LANGUAGES[code])
        else:
            languages = (country.get("languages") or {}).keys()
            result[code] = [LANGUAGE_SUBSTITUTIONS.get(lang, lang) for lang in languages]
    return result


def build(details=False):
    inventories = load_phoible()
    countries = json.loads(download(COUNTRIES_URL))

    by_language = collections.defaultdict(list)
    for inventory in inventories.values():
        by_language[inventory["iso"]].append(inventory)

    for iso, inventory_id in PINNED_INVENTORIES.items():
        if inventory_id not in inventories:
            sys.exit(f"Erreur : l'inventaire épinglé {inventory_id} ({iso}) n'existe plus dans PHOIBLE.")
    for (country, iso), inventory_id in COUNTRY_INVENTORIES.items():
        if inventory_id not in inventories:
            sys.exit(f"Erreur : l'inventaire épinglé {inventory_id} ({country}, {iso}) n'existe plus dans PHOIBLE.")

    chosen = {}  # code de langue -> inventaire par défaut
    used = {}  # InventoryID -> inventaire, uniquement ceux référencés par un pays
    country_inventories = {}
    missing = collections.defaultdict(list)  # code de langue absent de PHOIBLE -> pays concernés

    for country, languages in sorted(country_language_codes(countries).items()):
        ids = []
        for iso in languages:
            inventory_id = COUNTRY_INVENTORIES.get((country, iso)) or PINNED_INVENTORIES.get(iso)
            if inventory_id is None:
                if iso not in by_language:
                    missing[iso].append(country)
                    continue
                if iso not in chosen:
                    chosen[iso] = default_inventory(by_language[iso])
                inventory_id = chosen[iso]["id"]
            used[inventory_id] = inventories[inventory_id]
            ids.append(inventory_id)
        country_inventories[country] = ids

    write_output(country_inventories, used)

    countries_without_data = sorted(c for c, ids in country_inventories.items() if not ids)
    print(f"\n{OUTPUT.relative_to(OUTPUT.parent.parent.parent)} : {OUTPUT.stat().st_size // 1024} Ko, "
          f"{len(country_inventories)} pays, {len(used)} inventaires.")
    if missing:
        print(f"\nLangues absentes de PHOIBLE ({len(missing)}), ignorées :")
        for iso, where in sorted(missing.items()):
            print(f"  {iso} : {', '.join(where)}")
    if countries_without_data:
        print(f"\nPays sans aucune donnée ({len(countries_without_data)}) : {', '.join(countries_without_data)}")
    if details:
        print("\nInventaire utilisé pour chaque langue :")
        for inventory in sorted(used.values(), key=lambda i: (i["iso"], i["id"])):
            dialect = f" — {inventory['dialect']}" if inventory["dialect"] else ""
            print(f"  {inventory['iso']} {inventory['id']} [{inventory['source']}] {inventory['name']}{dialect} "
                  f"({len(all_phonemes(inventory))} phonèmes, {len(by_language[inventory['iso']])} inventaire(s) disponible(s))")


def write_output(country_inventories, inventories):
    def dump(value):
        return json.dumps(value, ensure_ascii=False, separators=(",", ":"))

    lines = [
        "// Fichier généré par scripts/build_data.py : ne pas le modifier à la main.",
        f"// Généré le {datetime.date.today().isoformat()}.",
        "//",
        "// Inventaires phonologiques : PHOIBLE, Moran, Steven & McCloy, Daniel (eds.), https://phoible.org,",
        "// licence CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/).",
        "// Langues par pays : mledoze/countries (world-countries 5.1.0), licence ODbL 1.0.",
        "//",
        "// countries   : code pays (ISO 3166-1) -> identifiants d'inventaire, un par langue.",
        "// inventories : identifiant PHOIBLE -> langue, source et phonèmes (consonnes, voyelles, tons,",
        "//               et la liste des phonèmes marginaux).",
        "const IPA_DATA = {",
        '"countries":{',
        ",\n".join(f"{dump(code)}:{dump(ids)}" for code, ids in country_inventories.items()),
        "},",
        '"inventories":{',
    ]
    entries = []
    for inventory_id, inventory in sorted(inventories.items()):
        entry = {key: inventory[key] for key in ("iso", "name", "dialect", "source", "consonants", "vowels", "tones")}
        if inventory["marginal"]:
            entry["marginal"] = inventory["marginal"]
        entries.append(f"{dump(inventory_id)}:{dump(entry)}")
    lines += [",\n".join(entries), "}", "};", ""]

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text("\n".join(lines), encoding="utf-8", newline="\n")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")  # la console Windows n'affiche pas l'IPA par défaut
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--details", action="store_true", help="affiche l'inventaire choisi pour chaque langue")
    build(parser.parse_args().details)
