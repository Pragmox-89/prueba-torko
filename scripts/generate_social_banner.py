"""Banner social preview 1280x640 — branding TORKO.

Paleta "Safety Yellow" (parque industrial):
  - Fondo carbón:        #1C1F26
  - Acento amarillo:     #FFC400  (engranaje, slogan y acentos)
  - Azul acero:          #2F80ED  (líneas de detalle)
  - Tinte azul suave:    derivado de #2F80ED para texto secundario.

Genera assets/images/social-preview.png (1280x640) con el engranaje
de 8 dientes + letra T (logo) a la izquierda y los textos a la derecha.

Uso (desde la raíz del proyecto):
    python scripts/generate_social_banner.py
"""
import math
import os

from PIL import Image, ImageDraw, ImageFont

# ── Paleta Safety Yellow ──
CARBON: tuple[int, int, int] = (28, 31, 38)        # 1C1F26 (fondo)
SAFETY_YELLOW: tuple[int, int, int] = (255, 196, 0)  # FFC400 (acento)
STEEL_BLUE: tuple[int, int, int] = (47, 128, 237)    # 2F80ED (detalle)
STEEL_BLUE_SOFT: tuple[int, int, int] = (120, 172, 243)  # tinte 65% de 2F80ED
WHITE: tuple[int, int, int] = (245, 246, 247)      # F5F6F7 (título)

W: int = 1280
H: int = 640

PROJECT_ROOT: str = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT_PATH: str = os.path.join(PROJECT_ROOT, "assets", "fonts", "SpaceMono-Regular.ttf")
OUTPUT_PATH: str = os.path.join(PROJECT_ROOT, "assets", "images", "social-preview.png")


def draw_gear(
    draw: ImageDraw.ImageDraw,
    cx: int,
    cy: int,
    outer: int,
    inner: int,
    teeth: int,
    color: tuple[int, int, int],
) -> None:
    """Engranaje plano: disco interior + dientes circulares rotados."""
    draw.ellipse([cx - inner, cy - inner, cx + inner, cy + inner], fill=color)
    step = 360 / teeth
    tooth_w = step * 0.38
    for i in range(teeth):
        angle = math.radians(i * step - 90)
        for sign in (-1, 1):
            a = angle + math.radians(sign * tooth_w / 2)
            x = cx + math.cos(a) * inner
            y = cy + math.sin(a) * inner
            draw.ellipse(
                [x - (outer - inner) / 2, y - (outer - inner) / 2,
                 x + (outer - inner) / 2, y + (outer - inner) / 2],
                fill=color,
            )
    # centro del engranaje vacío (carbón)
    draw.ellipse(
        [cx - inner * 0.62, cy - inner * 0.62, cx + inner * 0.62, cy + inner * 0.62],
        fill=CARBON,
    )


def draw_t_mark(draw: ImageDraw.ImageDraw, cx: int, cy: int, inner: int) -> None:
    """Letra T en carbón dentro del engranaje (recorte estilo logo)."""
    t_w, t_h = int(inner * 1.04), int(inner * 1.05)
    bar_h = int(t_h * 0.22)
    stem_w = int(t_w * 0.30)
    x0, y0 = cx - t_w // 2, cy - t_h // 2
    draw.rectangle([x0, y0, x0 + t_w, y0 + bar_h], fill=CARBON)
    draw.rectangle([cx - stem_w // 2, y0 + bar_h, cx + stem_w // 2, y0 + t_h], fill=CARBON)


def draw_texts(draw: ImageDraw.ImageDraw) -> None:
    """Título, barra de detalle en azul acero, slogan y texto secundario."""
    f_title = ImageFont.truetype(FONT_PATH, 150)
    f_slogan = ImageFont.truetype(FONT_PATH, 44)
    f_sub = ImageFont.truetype(FONT_PATH, 30)

    tx = 520
    title = "TORKO"
    slogan1 = "Tu auto no avisa,"
    slogan2 = "Torko sí."
    sub = "App de mantenimiento preventivo"

    draw.text((tx, 160), title, font=f_title, fill=WHITE)
    w_title = int(draw.textlength(title, font=f_title))

    # Línea de detalle bajo el título en azul acero
    draw.rectangle([tx, 330, tx + w_title, 337], fill=STEEL_BLUE)

    draw.text((tx, 352), slogan1, font=f_slogan, fill=SAFETY_YELLOW)
    draw.text((tx, 410), slogan2, font=f_slogan, fill=SAFETY_YELLOW)

    # Texto secundario en azul suave
    draw.text((tx, 500), sub, font=f_sub, fill=STEEL_BLUE_SOFT)

    # Segunda línea de detalle (pie) en azul acero
    draw.rectangle([tx, 580, tx + 240, 584], fill=STEEL_BLUE)


def main() -> None:
    """Compone el banner 1280x640 y lo guarda en assets/images/."""
    img = Image.new("RGB", (W, H), CARBON)
    draw = ImageDraw.Draw(img)

    # Engranaje de 8 dientes en amarillo seguridad a la izquierda
    cx, cy = 250, H // 2
    outer, inner, teeth = 170, 118, 8
    draw_gear(draw, cx, cy, outer, inner, teeth, SAFETY_YELLOW)
    draw_t_mark(draw, cx, cy, inner)

    draw_texts(draw)

    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
    img.save(OUTPUT_PATH, "PNG")
    print(f"OK: {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
