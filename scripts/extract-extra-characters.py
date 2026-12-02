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

EXTRA_SPECS: list[dict[str, Any]] = [
    {
        "key": "orion",
        "id": "1001",
        "name": "Orion",
        "idle_clip": "MAX_PRV_001_MAL_Orion_idle",
        "card_sprite": "UI_FPCard_1001_Orion",
        "face_sprite": "UI_Icon_Face_Orion",
    },
    {
        "key": "hayato",
        "id": "1002",
        "name": "Hayato",
        "idle_clip": "MAX_PRV_001_MAL_Hayato_idle",
        "card_sprite": "UI_FPCard_1002_Hayato",
        "face_sprite": "UI_Icon_Face_Hayato",
    },
    {
        "key": "shirou",
        "id": "1006",
        "name": "Shirou",
        "idle_clip": "MAX_PRV_001_MAL_Shirou_idle",
        "card_sprite": "UI_FPCard_1006_ShiRou",
        "face_sprite": "UI_Icon_Face_Shirou",
    },
    {
        "key": "moco",
        "id": "1008",
        "name": "Moco",
        "idle_clip": "MAX_PRV_001_MAL_Moco_idle",
        "card_sprite": "UI_FPCard_1008_Moco",
        "face_sprite": "UI_Icon_Face_Moco",
    },
    {
        "key": "tatsuya",
        "id": "1013",
        "name": "Tatsuya",
        "idle_clip": "Lobby_FP_Common_Idle_008",
        "card_sprite": "UI_FPCard_1013_Tatsuya",
        "face_sprite": "UI_Icon_Face_Tatsuya",
    },
]


def _render_key_tuple(rdk: Any) -> tuple[tuple[int, int, int, int], int]:
    g = rdk[0]
    return ((g.data_0_, g.data_1_, g.data_2_, g.data_3_), rdk[1])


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
    yoo_dir = FLASHPEAK_ROOT / "extracted_base" / "assets" / "yoo" / "Default"
    bundles = [
        *glob.glob(str(yoo_dir / "*fpcard*.bundle")),
        *glob.glob(str(yoo_dir / "*playeravatar*.bundle")),
    ]
    env = UnityPy.load(*bundles)

    render_lookup: dict[tuple[tuple[int, int, int, int], int], Any] = {}
    sprites_by_name: dict[str, Any] = {}
    tex_cache: dict[int, Image.Image] = {}

    for obj in env.objects:
        if obj.type.name == "SpriteAtlas":
            sa = obj.read()
            for k, v in sa.m_RenderDataMap:
                render_lookup[_render_key_tuple(k)] = v
        elif obj.type.name == "Sprite":
            sp = obj.read()
            sprites_by_name[sp.m_Name] = sp

    def slice_sprite(sprite_name: str) -> Image.Image:
        sp = sprites_by_name.get(sprite_name)
        if sp is None:
            raise RuntimeError(f"Sprite not found in FlashPeak bundles: {sprite_name}")
        rd = render_lookup.get(_render_key_tuple(sp.m_RenderDataKey))
        if rd is None:
            raise RuntimeError(f"SpriteAtlasData missing for {sprite_name}")
        tex_reader = rd.texture
        if tex_reader.path_id not in tex_cache:
            tex = tex_reader.read()
            tex_cache[tex_reader.path_id] = tex.image.convert("RGBA")
        atlas_img = tex_cache[tex_reader.path_id]
        rect = rd.textureRect
        left = int(round(rect.x))
        right = int(round(rect.x + rect.width))
        # Unity Texture2D origin is bottom-left; convert to PIL top-left origin
        top = int(round(atlas_img.height - rect.y - rect.height))
        bottom = int(round(atlas_img.height - rect.y))
        cropped = atlas_img.crop((left, top, right, bottom))

        rot = (rd.settingsRaw >> 2) & 0xF
        if rot == 2:
            cropped = cropped.transpose(Image.Transpose.ROTATE_90)
        elif rot == 3:
            cropped = cropped.transpose(Image.Transpose.ROTATE_180)
        elif rot == 4:
            cropped = cropped.transpose(Image.Transpose.ROTATE_270)
        return cropped

    for item in EXTRA_SPECS:
        key = item["key"]
        card_img = slice_sprite(item["card_sprite"])
        if card_img.size != (450, 450):
            card_img = card_img.resize((450, 450), Image.Resampling.LANCZOS)
        card_out = OUT_2D / f"{key}-card.webp"
        card_img.save(card_out, "WEBP", quality=86, method=4)

        face_img = slice_sprite(item["face_sprite"])
        if face_img.size != (100, 100):
            face_img = face_img.resize((100, 100), Image.Resampling.LANCZOS)
        face_out = OUT_2D / f"{key}-face.webp"
        face_img.save(face_out, "WEBP", quality=86, method=4)

        print(
            f"[2D NATIVE OK] {item['name']:8s} -> card={card_out.stat().st_size/1024:.1f} KB, "
            f"face={face_out.stat().st_size/1024:.1f} KB"
        )


if __name__ == "__main__":
    extract_2d_portraits()
