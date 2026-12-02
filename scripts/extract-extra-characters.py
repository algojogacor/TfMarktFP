"""Read-only extractor for the 5 remaining Transfermarkt Flash Peak characters
(Orion, Hayato, Shirou, Moco, Tatsuya).

Reads strictly from D:\\Projects\\FlashPeak and D:\\Projects\\web_prime (never modifies them)
and writes optimized .glb, -card.webp, and -face.webp assets into public/assets/.
"""

from __future__ import annotations

import glob
import importlib.util
import os
from pathlib import Path
from typing import Any

import UnityPy
from PIL import Image

PROJECT_ROOT = Path(__file__).resolve().parent.parent
OUT_3D = PROJECT_ROOT / "public" / "assets" / "3d" / "characters"
OUT_2D = PROJECT_ROOT / "public" / "assets" / "characters"
FLASHPEAK_ROOT = Path(os.environ.get("FLASHPEAK_ROOT", r"D:\Projects\FlashPeak"))
WEB_PRIME_EXTRACTOR = Path(r"D:\Projects\web_prime\scripts\prepare-3d-assets.py")
PREVIEW_DIR = Path(
    r"D:\Projects\web_prime\docs\asset-audit\asset-previews\characters"
)

EXTRA_SPECS: list[dict[str, Any]] = [
    {"key": "orion", "id": "1001", "name": "Orion", "idle_clip": "MAX_PRV_001_MAL_Orion_idle"},
    {"key": "hayato", "id": "1002", "name": "Hayato", "idle_clip": "MAX_PRV_001_MAL_Hayato_idle"},
    {"key": "shirou", "id": "1006", "name": "Shirou", "idle_clip": "MAX_PRV_001_MAL_Shirou_idle"},
    {"key": "moco", "id": "1008", "name": "Moco", "idle_clip": "MAX_PRV_001_MAL_Moco_idle"},
    {"key": "tatsuya", "id": "1011", "name": "Tatsuya", "idle_clip": "Lobby_FP_Common_Idle_008"},
]


def extract_3d_models() -> None:
    spec = importlib.util.spec_from_file_location("prep3d", str(WEB_PRIME_EXTRACTOR))
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Cannot load {WEB_PRIME_EXTRACTOR}")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)

    OUT_3D.mkdir(parents=True, exist_ok=True)
    mod.PROJECT_ROOT = PROJECT_ROOT
    mod.PUBLIC_DIR = PROJECT_ROOT / "public"
    mod.OUT_3D_CHARS = OUT_3D

    yoo_dir = FLASHPEAK_ROOT / "extracted_base" / "assets" / "yoo" / "Default"
    all_bundles = glob.glob(str(yoo_dir / "*.bundle"))

    target_keywords = [
        *(f"playergraphics{c['key']}_" for c in EXTRA_SPECS),
        *(f"rig_entity_player_{c['key']}_" for c in EXTRA_SPECS),
        *(f"material_entity_player_{c['key']}_" for c in EXTRA_SPECS),
        *(f"texture_entity_player_{c['key']}_" for c in EXTRA_SPECS),
        "material_entity_player_hayato_",
        "material_common_",
        "texture_entity_player_hayato_",
        "texture_entity_common_",
    ]
    load_list = [
        b
        for b in all_bundles
        if any(k in os.path.basename(b).lower() for k in target_keywords)
    ]
    env = UnityPy.load(*load_list)
    resolve = mod.build_pptr_resolver(env)

    idle_bundle = glob.glob(str(yoo_dir / "*commonidle*.bundle"))[0]
    idle_env = UnityPy.load(idle_bundle)
    idle_clips: dict[str, dict[str, Any]] = {}
    for obj in idle_env.objects:
        if obj.type.name == "AnimationClip":
            parsed = mod.parse_unity_animation_clip(obj.get_raw_data())
            idle_clips[parsed["name"]] = parsed

    for item in EXTRA_SPECS:
        res = mod.export_character_glb(item, env, resolve, idle_clips)
        print(f"[3D OK] {res['name']} -> {res['output']} ({res['sizeKB']:.1f} KB)")


def extract_2d_portraits() -> None:
    OUT_2D.mkdir(parents=True, exist_ok=True)
    for item in EXTRA_SPECS:
        key = item["key"]
        card_src = next(
            p
            for p in [
                PREVIEW_DIR / f"fp_{key}_3d.png",
                PREVIEW_DIR / f"fp_{key}.png",
                PREVIEW_DIR / f"fp_{key}.jpg",
                PREVIEW_DIR / f"icon_ui_icon_face_{key}.png",
            ]
            if p.exists()
        )
        card_img = Image.open(card_src).convert("RGBA")
        card_img.thumbnail((512, 512), Image.Resampling.LANCZOS)
        card_img.save(OUT_2D / f"{key}-card.webp", "WEBP", quality=82, method=6)

        face_img = Image.open(PREVIEW_DIR / f"icon_ui_icon_face_{key}.png").convert("RGBA")
        face_img.thumbnail((128, 128), Image.Resampling.LANCZOS)
        face_img.save(OUT_2D / f"{key}-face.webp", "WEBP", quality=82, method=6)


if __name__ == "__main__":
    extract_3d_models()
    extract_2d_portraits()
