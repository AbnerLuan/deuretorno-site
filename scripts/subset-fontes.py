"""Gera subconjuntos latinos (portugues completo) das fontes do kit da marca.

Uso: python scripts/subset-fontes.py [pasta-do-kit-fontes]
Padrao: C:/Users/Abner/Documents/obsidian-deuretorno/DeuRetorno/10-Marketing/marca/kit/fontes
Saida: public/fontes/*.woff2 (mesmos nomes do kit) e as licencas.
Requer: pip install fonttools brotli
"""
import shutil
import sys
from pathlib import Path

from fontTools import subset

KIT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(
    "C:/Users/Abner/Documents/obsidian-deuretorno/DeuRetorno/10-Marketing/marca/kit/fontes")
SAIDA = Path(__file__).resolve().parent.parent / "public" / "fontes"

# Faixa "latin" (a mesma que o Google usa): cobre todo o portugues, R$, travessao, aspas.
UNICODES = ("U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,"
            "U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,"
            "U+2192,U+2212,U+2215,U+FEFF,U+FFFD")
FONTES = ["Inter-Regular", "Inter-Medium", "Inter-SemiBold", "Inter-Bold",
          "Sora-SemiBold", "Sora-Bold", "Sora-ExtraBold"]


def main() -> None:
    SAIDA.mkdir(parents=True, exist_ok=True)
    for nome in FONTES:
        origem = KIT / "web" / f"{nome}.woff2"
        destino = SAIDA / f"{nome}.woff2"
        subset.main([
            str(origem), f"--unicodes={UNICODES}", "--flavor=woff2",
            "--layout-features=kern,liga,calt,tnum,case,ccmp,locl,mark,mkmk",
            "--no-hinting", "--desubroutinize", f"--output-file={destino}",
        ])
        print(f"{nome}: {origem.stat().st_size // 1024} KB -> {destino.stat().st_size // 1024} KB")
    for licenca in KIT.glob("LICENCA-*.txt"):
        shutil.copy(licenca, SAIDA / licenca.name)


if __name__ == "__main__":
    main()
