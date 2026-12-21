"""Relaciona fotos da galeria a publicações da conta via API oficial."""
import io
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image, ImageOps, ImageStat, ImageChops

destino = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
token = os.environ.get("INSTAGRAM_ACCESS_TOKEN")
versao = os.environ.get("INSTAGRAM_API_VERSION", "v27.0")
if not token or not re.fullmatch(r"v\d+\.\d+", versao):
    raise SystemExit("Configure o token e a versão da API.")

def obter(url, limite):
    with urllib.request.urlopen(url, timeout=30) as resposta:
        dados = resposta.read(limite + 1)
    if len(dados) > limite:
        raise ValueError("Arquivo grande demais")
    return dados

def api(caminho, **params):
    params["access_token"] = token
    url = "https://graph.instagram.com/" + versao + "/" + caminho + "?" + urllib.parse.urlencode(params)
    try:
        return json.loads(obter(url, 5_000_000))
    except Exception:
        raise RuntimeError("Falha na API do Instagram") from None

def link_valido(link):
    try:
        u = urllib.parse.urlsplit(link)
        return u.scheme == "https" and u.hostname in ("instagram.com", "www.instagram.com") and bool(re.fullmatch(r"/(p|reel|tv)/[A-Za-z0-9_-]+/?", u.path))
    except (TypeError, ValueError):
        return False

def assinaturas(im):
    im = ImageOps.exif_transpose(im).convert("RGB")
    return [im.resize((20, 20), Image.Resampling.LANCZOS),
            ImageOps.fit(im, (20, 20), method=Image.Resampling.LANCZOS),
            ImageOps.fit(im, (20, 25), method=Image.Resampling.LANCZOS).resize((20, 20))]

def distancia(a, b):
    return min(sum(ImageStat.Stat(ImageChops.difference(x, y)).mean) / (3 * 255)
               for x in a for y in b)

perfil = api("me", fields="user_id,username")
if perfil.get("username", "").lower() != "harcanjoink_tattoo":
    raise SystemExit("O token deve pertencer a @harcanjoink_tattoo.")
html = (destino / "index.html").read_text(encoding="utf-8-sig")
nomes = set(re.findall(r'<img[^>]+src="(fotos/[^"]+)"', html))
locais = {}
for nome in nomes:
    try:
        with Image.open(destino / nome) as im:
            locais[nome] = assinaturas(im)
    except (OSError, ValueError):
        pass

candidatos = {nome: {} for nome in locais}
after = None
for _ in range(10):
    dados = api("me/media", fields="id,media_type,media_url,permalink", limit=50, **({"after": after} if after else {}))
    for post in dados.get("data", []):
        link = post.get("permalink", "")
        if not link_valido(link):
            continue
        if post.get("media_type") == "CAROUSEL_ALBUM":
            itens = api(post["id"] + "/children", fields="media_type,media_url", limit=100).get("data", [])
        else:
            itens = [post]
        for item in itens:
            url = item.get("media_url", "")
            if item.get("media_type") != "IMAGE" or urllib.parse.urlsplit(url).scheme != "https":
                continue
            try:
                with Image.open(io.BytesIO(obter(url, 10_000_000))) as im:
                    assinatura = assinaturas(im)
                for nome, local in locais.items():
                    nota = distancia(local, assinatura)
                    candidatos[nome][link] = min(nota, candidatos[nome].get(link, 1))
            except (OSError, ValueError):
                continue
    after = dados.get("paging", {}).get("cursors", {}).get("after") if dados.get("paging", {}).get("next") else None
    if not after:
        break

resultado = {}
for nome, opcoes in candidatos.items():
    ranking = sorted(opcoes.items(), key=lambda p: p[1])
    # Exige semelhança alta e distância suficiente da segunda publicação.
    if ranking and ranking[0][1] < 0.045 and (len(ranking) == 1 or ranking[1][1] - ranking[0][1] > 0.018):
        resultado[nome] = ranking[0][0]
manual = destino / "instagram-fotos-manuais.json"
if manual.exists():
    for nome, link in json.loads(manual.read_text(encoding="utf-8-sig")).items():
        if nome in locais and link_valido(link):
            resultado[nome] = link
(destino / "instagram-fotos.json").write_text(json.dumps(resultado, ensure_ascii=False, indent=2), encoding="utf-8")
print("Fotos com links identificados:", len(resultado))
