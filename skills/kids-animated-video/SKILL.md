---
name: "kids-animated-video"
description: "Create realistic AI-animated children's videos (3D feature-film style, photoreal animals, claymation or storybook) from a story idea — consistent characters, AI video clips, narration and captions, assembled into one MP4."
---

# Kids Animated Video (realistic AI animation)

Produces film-quality kids' videos with AI image and video models, not drawn shapes:

1. **Character reference sheets**: each character is generated once.
2. **Keyframes**: one still per shot, generated *from the reference sheets*, so Bella looks like the same bunny in every shot.
3. **Video clips**: each keyframe is animated by an image-to-video model (Kling, Veo, Sora…).
4. **Narration**: edge-tts neural voices.
5. **Assembly** with ffmpeg: Ken-Burns title and end cards, crossfades, burned-in kid-friendly captions, optional music ducked under the voice, and loudness normalisation.

Everything runs through one fal.ai key and one script. **On first use in a session, write the script in Appendix A to `make_video.py` in the working directory** (and the example storyboard in Appendix B if useful), then run it as shown below with `S=make_video.py`.

## Setup (once)
```bash
pip install fal-client edge-tts pillow requests     # plus ffmpeg on PATH
export FAL_KEY=...        # https://fal.ai/dashboard/keys (prepaid credits)
```
If `FAL_KEY` is missing, stop and ask the user for it. Never invent one.

## Workflow

### 1. Brief (ask only what's missing)
- Age group (default 3–6), topic or moral, length (default 5–8 shots ≈ 45–90 s)
- **Style**: `3d` (feature-film 3D animation, default), `photoreal` (real animals, nature-documentary look), `claymation`, `storybook`
- Aspect ratio: `16:9` (YouTube), or `9:16` (Shorts/Reels)
- Language and voice: `en-US-AnaNeural` (default, child-like), `en-IN-NeerjaNeural`, `hi-IN-SwaraNeural`, `te-IN-ShrutiNeural`, `ta-IN-PallaviNeural` (`edge-tts --list-voices` for all)
- Budget: show the `--estimate` figure before spending anything.

### 2. Write the story
- One narration line per shot, 6–16 words, simple concrete words; repetition helps toddlers.
- 1–3 named characters, each with a **very specific, fixed visual description** (species, colour, size, one accessory). These descriptions are reused word-for-word in every prompt, and they are what keeps the characters consistent.
- Arc: meet → small problem → help each other → happy ending, with the moral said plainly.
- Each shot is **one simple action**. Video models do 5–10 s well; they struggle with complex choreography, many characters interacting, or text in the scene.
- Nothing scary, no peril beyond "lost/sad", no brands, no known cartoon characters, no real people.

### 3. Storyboard JSON
Start from the example storyboard in Appendix B. Key fields:

| Field | Meaning |
|---|---|
| `style`, `style_notes` | preset plus optional extra look notes |
| `aspect_ratio` | `16:9`, `9:16`, `1:1`; `resolution` overrides `[W,H]` |
| `characters.{id}.description` | fixed visual description (most important field) |
| `title`, `subtitle`, `title_scene` | title card text and what the backdrop shows |
| `end_card`, `end_subtitle`, `end_scene` | closing card |
| `shots[]` | `id`, `narration`, `characters` (ids in frame), `scene` (setting/light), `keyframe` (the frozen moment), `motion` (what moves during the clip), `camera`, `camera_move`, optional `duration`, `voice`, `video_params` |
| `voice`, `speech_rate`, `say_title`, `say_end` | narration |
| `captions`, `caption_font`, `font_path` | captions; for Telugu/Hindi set `caption_font`/`font_path` to a Noto Sans font of that script |
| `music_file`, `music_volume` | optional royalty-free track; it is ducked under the voice automatically |
| `keep_clip_audio`, `clip_audio_volume` | keep ambient audio from models that make sound (Veo with `generate_audio: true`) |
| `models` | endpoints and params (below) |

**Models** (fal.ai endpoint IDs; swap freely):

| Purpose | Default | Alternatives |
|---|---|---|
| `image` (character sheets) | `fal-ai/nano-banana-pro` (~$0.15) | `fal-ai/nano-banana` (cheaper) |
| `image_edit` (keyframes from references) | `fal-ai/nano-banana-pro/edit` | `fal-ai/nano-banana/edit` |
| `video` (image-to-video) | `fal-ai/kling-video/v2.5-turbo/pro/image-to-video` (~$0.07/s, `duration` "5"/"10") | `fal-ai/kling-video/v3/pro/image-to-video`, `fal-ai/veo3.1/fast/image-to-video` (`duration` "8s", `generate_audio`), `fal-ai/veo3.1/image-to-video`, `fal-ai/sora-2/image-to-video/pro` |

Set model-specific options in `models.video_params` (or per shot in `shots[].video_params`). If a call returns 422, the error lists the accepted parameter names; fix `video_params` and re-run.

### 4. Generate in stages and review before spending on video
```bash
S=make_video.py
python3 $S story.json --estimate                         # cost, spends nothing
python3 $S story.json --yes --stop-after characters      # review character sheets
python3 $S story.json --yes --stop-after keyframes       # review every still (cheap)
python3 $S story.json --yes                              # clips + final video
```
Everything is cached in a project folder next to the storyboard (`characters/`, `keyframes/`, `clips/`, `audio/`, `final.mp4`), so re-runs only pay for what's missing.

**Review keyframes visually** (Read the PNGs) before generating clips. Check that the characters match their sheets, nobody is cropped or deformed, the frame has no stray text, and the lower fifth is clear for captions. Fix a bad shot by editing its prompt fields and running `--redo s3:keyframe`. A bad clip (morphing, extra limbs, wrong action): `--redo s3:clip`, or simplify the `motion` text. `--redo characters` regenerates all reference sheets (then redo the keyframes too).

`--mock` runs the whole pipeline offline with placeholder art, which is useful for testing timing, captions and assembly for free.

### 5. QA the final video
Extract one frame per shot (`ffmpeg -ss T -i final.mp4 -frames:v 1 f.png`) and look at them. Check caption readability, that the transitions are clean, and that the narration ends inside its shot. The script prints JSON: if `"narration": false`, edge-tts couldn't reach the internet, so tell the user.

### 6. Deliver
Give the MP4 and the storyboard JSON. Offer follow-ups: a 9:16 Shorts cut, another language (change `voice` and captions, and redo audio with `--redo sN:audio` for every shot), or a series that reuses the same `characters/` sheets for consistent episodes.

## Prompt tips for good results
- Describe characters by appearance only; never use the names of existing cartoon characters or studios.
- Motion prompts: one verb phrase plus one camera move ("Toby waves his paw, slow push in"). Calm, slow motion looks most realistic.
- Avoid hands holding small objects, text and signs, crowds, and fast action. These are where video models still fail.
- `photoreal` works best with real animal species behaving naturally; talking is better left to the narrator than to on-screen mouths.

## Publishing
On YouTube, mark the video "Made for Kids". Disclose AI-generated content where the platform requires it. Check the current commercial-use terms of the model you use on fal.ai.

## Appendix A: make_video.py

```python
#!/usr/bin/env python3
"""
Realistic AI-animated kids' video pipeline.

storyboard.json --> character reference images --> per-shot keyframes (same
characters every shot) --> image-to-video clips --> narration --> captions,
crossfades, title/end cards, music --> final MP4.

Every stage is cached in the project folder, so re-running resumes where it
stopped and only regenerates what is missing. Delete a file (or use --redo) to
regenerate it.

Usage
  export FAL_KEY=...                      # https://fal.ai/dashboard/keys
  python3 make_video.py storyboard.json --estimate     # cost only, spends nothing
  python3 make_video.py storyboard.json --yes          # generate everything
  python3 make_video.py storyboard.json --yes --redo s3        # redo one shot's keyframe+clip
  python3 make_video.py storyboard.json --yes --redo s3:clip   # redo only the clip
  python3 make_video.py storyboard.json --stop-after keyframes # review stills before paying for video
  python3 make_video.py storyboard.json --mock          # offline test with placeholder art

Requires: Python 3.9+, ffmpeg, `pip install fal-client edge-tts pillow requests`
"""
import argparse, json, os, re, shutil, subprocess, sys, textwrap, time
from pathlib import Path

# ----------------------------------------------------------------------------- styles
STYLES = {
    "3d": ("high-end 3D animated feature film still, premium studio animation quality, "
           "soft cinematic global illumination, rich detailed textures, fur and fabric detail, "
           "expressive friendly characters with big eyes, warm vibrant colours, shallow depth of field"),
    "photoreal": ("photorealistic live-action nature film still, real animals, natural behaviour, "
                  "shot on a cinema camera, golden-hour light, sharp detail, shallow depth of field, "
                  "gentle and wholesome mood"),
    "claymation": ("stop-motion claymation film still, handcrafted plasticine characters with "
                   "visible fingerprint texture, miniature practical sets, soft studio lighting"),
    "storybook": ("painterly 3D storybook animation, soft watercolour textures, gentle pastel light, "
                  "cosy whimsical atmosphere"),
}
SAFETY = ("child-friendly, wholesome, gentle, safe for toddlers, no scary elements, "
          "no text, no letters, no watermark, no logos")
NEGATIVE = ("scary, creepy, horror, violence, blood, weapon, distorted face, extra limbs, "
            "deformed, blurry, low quality, text, watermark, logo")

DEFAULT_MODELS = {
    "image": "fal-ai/nano-banana-pro",
    "image_edit": "fal-ai/nano-banana-pro/edit",
    "image_params": {"resolution": "1K"},
    "video": "fal-ai/kling-video/v2.5-turbo/pro/image-to-video",
    "video_params": {"duration": "5"},
}
# rough USD prices for the cost estimate (check fal.ai, prices change)
PRICE_IMAGE = {"fal-ai/nano-banana-pro": 0.15, "fal-ai/nano-banana-pro/edit": 0.15,
               "fal-ai/nano-banana": 0.04, "fal-ai/nano-banana/edit": 0.04}
PRICE_VIDEO_PER_SEC = {
    "fal-ai/kling-video/v2.5-turbo/pro/image-to-video": 0.07,
    "fal-ai/kling-video/v3/pro/image-to-video": 0.112,
    "fal-ai/veo3.1/fast/image-to-video": 0.10,
    "fal-ai/veo3.1/image-to-video": 0.20,
    "fal-ai/sora-2/image-to-video/pro": 0.30,
}

XF = 0.5           # crossfade seconds
LEAD = 0.5         # silence before narration in each shot
TAIL = 0.7         # breathing room after narration


def log(*a):
    print(*a, file=sys.stderr, flush=True)


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        log(" ".join(map(str, cmd)))
        log(r.stderr[-3000:])
        raise SystemExit("ffmpeg failed")
    return r


def probe_duration(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
                        "default=nw=1:nk=1", str(p)], capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        return 0.0


def has_audio(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries",
                        "stream=index", "-of", "csv=p=0", str(p)], capture_output=True, text=True)
    return bool(r.stdout.strip())


# ----------------------------------------------------------------------------- generation backends
class Fal:
    def __init__(self):
        if not os.environ.get("FAL_KEY"):
            raise SystemExit("FAL_KEY is not set. Create a key at https://fal.ai/dashboard/keys and "
                             "run: export FAL_KEY=your_key")
        import fal_client  # noqa
        self.fc = fal_client
        self._uploads = {}

    def upload(self, path):
        path = str(path)
        if path not in self._uploads:
            self._uploads[path] = self.fc.upload_file(path)
        return self._uploads[path]

    def call(self, endpoint, args):
        log(f"    -> {endpoint}")
        for attempt in range(3):
            try:
                return self.fc.subscribe(endpoint, arguments=args, with_logs=False)
            except Exception as e:  # network blips, queue timeouts
                msg = str(e)
                if attempt == 2 or "422" in msg or "401" in msg or "403" in msg or "404" in msg:
                    raise SystemExit(f"{endpoint} failed: {msg[:800]}")
                log(f"    retrying after error: {msg[:200]}")
                time.sleep(5 * (attempt + 1))

    @staticmethod
    def download(url, dest):
        import requests
        r = requests.get(url, timeout=600)
        r.raise_for_status()
        Path(dest).write_bytes(r.content)

    def image(self, endpoint, prompt, aspect, refs, params, dest):
        args = {"prompt": prompt, "num_images": 1, "aspect_ratio": aspect, "output_format": "png", **params}
        if refs:
            args["image_urls"] = [self.upload(r) for r in refs]
        out = self.call(endpoint, args)
        self.download(out["images"][0]["url"], dest)

    def video(self, endpoint, prompt, image, params, dest):
        args = {"prompt": prompt, "image_url": self.upload(image), **params}
        if "kling" in endpoint:
            args.setdefault("negative_prompt", NEGATIVE)
        out = self.call(endpoint, args)
        url = out["video"]["url"] if isinstance(out.get("video"), dict) else out["video"]
        self.download(url, dest)


class Mock:
    """Offline placeholder art so the whole pipeline can be tested without a key."""

    def __init__(self, size):
        self.W, self.H = size

    def image(self, endpoint, prompt, aspect, refs, params, dest):
        from PIL import Image, ImageDraw, ImageFont
        import hashlib, random
        rnd = random.Random(int(hashlib.md5(prompt.encode()).hexdigest()[:8], 16))
        c1 = tuple(rnd.randint(90, 230) for _ in range(3))
        c2 = tuple(rnd.randint(40, 160) for _ in range(3))
        img = Image.new("RGB", (self.W, self.H))
        d = ImageDraw.Draw(img)
        for y in range(self.H):
            t = y / self.H
            d.line([(0, y), (self.W, y)], fill=tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3)))
        for _ in range(12):
            x, y, r = rnd.randint(0, self.W), rnd.randint(0, self.H), rnd.randint(30, 160)
            d.ellipse([x - r, y - r, x + r, y + r], outline=(255, 255, 255), width=4)
        try:
            f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 34)
        except OSError:
            f = ImageFont.load_default()
        d.multiline_text((60, 60), "MOCK\n" + "\n".join(textwrap.wrap(prompt[:300], 60)), font=f, fill=(255, 255, 255))
        img.save(dest)

    def video(self, endpoint, prompt, image, params, dest):
        dur = float(str(params.get("duration", "5")).rstrip("s"))
        run(["ffmpeg", "-y", "-loop", "1", "-i", str(image), "-vf",
             f"scale={self.W*2}:{self.H*2},zoompan=z='1+0.0015*on':d={int(dur*24)}:s={self.W}x{self.H}:fps=24",
             "-t", str(dur), "-c:v", "libx264", "-pix_fmt", "yuv420p", str(dest)])


# ----------------------------------------------------------------------------- narration
def tts(text, voice, rate, dest_wav):
    if not text.strip():
        return None
    mp3 = str(dest_wav).replace(".wav", ".mp3")
    try:
        subprocess.run([sys.executable, "-m", "edge_tts", "--voice", voice, "--rate", rate,
                        "--text", text, "--write-media", mp3], check=True, capture_output=True, timeout=90)
        run(["ffmpeg", "-y", "-i", mp3, "-ar", "48000", "-ac", "2", str(dest_wav)])
        return dest_wav
    except Exception:
        pass
    for exe in ("espeak-ng", "espeak"):
        if shutil.which(exe):
            subprocess.run([exe, "-s", "140", "-w", str(dest_wav), text], check=True)
            return dest_wav
    if shutil.which("say"):
        aiff = str(dest_wav).replace(".wav", ".aiff")
        subprocess.run(["say", "-r", "160", "-o", aiff, text], check=True)
        run(["ffmpeg", "-y", "-i", aiff, "-ar", "48000", "-ac", "2", str(dest_wav)])
        return dest_wav
    return None


# ----------------------------------------------------------------------------- prompts
def char_line(sb, cid):
    c = sb["characters"][cid]
    return f'{c.get("name", cid)}: {c["description"]}'


def character_sheet_prompt(sb, cid, style):
    c = sb["characters"][cid]
    return (f'Character reference sheet of {c.get("name", cid)}, {c["description"]}. '
            f"Full body, front view and three-quarter view side by side, neutral friendly smile, "
            f"plain soft light-grey studio background. {style}. {SAFETY}.")


def keyframe_prompt(sb, shot, style):
    names = [sb["characters"][c].get("name", c) for c in shot.get("characters", [])]
    refs = ""
    if names:
        refs = ("Use the reference images for the exact appearance of " + ", ".join(names) +
                " - keep species, colours, proportions, clothing and accessories identical. ")
    chars = " ".join(char_line(sb, c) + "." for c in shot.get("characters", []))
    return (f"{refs}Scene: {shot['scene']}. Action in this frame: {shot['keyframe']}. {chars} "
            f"{shot.get('camera', 'Medium-wide shot at the characters eye level')}. "
            f"Cinematic film frame composition, characters clearly visible and not cropped, "
            f"keep the lower fifth of the frame free of important detail. {style}. {SAFETY}.")


def motion_prompt(sb, shot, style_name):
    base = shot.get("motion") or shot["keyframe"]
    look = {"3d": "3D animated film", "photoreal": "realistic live-action nature film",
            "claymation": "stop-motion claymation", "storybook": "storybook 3D animation"}[style_name]
    return (f"{base}. Smooth natural motion, gentle pacing, characters keep consistent appearance, "
            f"{shot.get('camera_move', 'slow gentle camera movement')}. {look} style, "
            f"wholesome and calm, suitable for young children.")


# ----------------------------------------------------------------------------- captions
def ass_time(t):
    h, rem = divmod(max(0, t), 3600)
    m, s = divmod(rem, 60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}"


def chunk_caption(text, max_words=8):
    words = text.split()
    if len(words) <= max_words:
        return [text]
    parts, cur = [], []
    for w in words:
        cur.append(w)
        if (len(cur) >= max_words) or (re.search(r"[.!?,;:]$", w) and len(cur) >= 4):
            parts.append(" ".join(cur)); cur = []
    if cur:
        if parts and len(cur) <= 2:
            parts[-1] += " " + " ".join(cur)
        else:
            parts.append(" ".join(cur))
    return parts


def write_ass(events, W, H, path, font="DejaVu Sans"):
    fs = int(H * 0.058)
    mv = int(H * 0.05)
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Kids,{font},{fs},&H00FFFFFF,&H0000D7FF,&H00402010,&H64000000,-1,0,0,0,100,100,1,0,1,{max(3, fs//12)},2,2,{int(W*0.08)},{int(W*0.08)},{mv},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = [head]
    for st, en, txt in events:
        txt = txt.replace("\n", " ").replace("{", "(").replace("}", ")")
        lines.append(f"Dialogue: 0,{ass_time(st)},{ass_time(en)},Kids,,0,0,0,,{{\\fad(150,150)}}{txt}\n")
    Path(path).write_text("".join(lines), encoding="utf-8")


# ----------------------------------------------------------------------------- main pipeline
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("storyboard")
    ap.add_argument("-o", "--out", help="output mp4 (default: <project>/final.mp4)")
    ap.add_argument("--project", help="working folder (default: next to storyboard, named after it)")
    ap.add_argument("--yes", action="store_true", help="confirm spending credits")
    ap.add_argument("--estimate", action="store_true")
    ap.add_argument("--mock", action="store_true", help="placeholder art, no API calls")
    ap.add_argument("--redo", action="append", default=[], help="shot id, or id:keyframe / id:clip / id:audio, or 'characters'")
    ap.add_argument("--stop-after", choices=["characters", "keyframes", "clips"])
    a = ap.parse_args()

    sb_path = Path(a.storyboard).resolve()
    sb = json.loads(sb_path.read_text())
    proj = Path(a.project or sb_path.with_suffix("")).resolve()
    for sub in ("characters", "keyframes", "clips", "audio", "segments"):
        (proj / sub).mkdir(parents=True, exist_ok=True)

    style_name = sb.get("style", "3d")
    style = STYLES[style_name] + (". " + sb["style_notes"] if sb.get("style_notes") else "")
    aspect = sb.get("aspect_ratio", "16:9")
    W, H = (1920, 1080) if aspect == "16:9" else (1080, 1920) if aspect == "9:16" else (1080, 1080)
    if sb.get("resolution"):
        W, H = sb["resolution"]
    models = {**DEFAULT_MODELS, **sb.get("models", {})}
    vparams = dict(models.get("video_params", {}))
    clip_len = float(str(vparams.get("duration", "5")).rstrip("s"))
    voice = sb.get("voice", "en-US-AnaNeural")
    rate = sb.get("speech_rate", "-10%")
    shots = sb["shots"]
    chars = sb.get("characters", {})

    # ---- redo handling
    for r in a.redo:
        if r == "characters":
            for f in (proj / "characters").glob("*"):
                f.unlink()
            continue
        sid, _, what = r.partition(":")
        targets = {"keyframe": [proj / "keyframes" / f"{sid}.png"], "clip": [proj / "clips" / f"{sid}.mp4"],
                   "audio": [proj / "audio" / f"{sid}.wav"]}
        for p in (targets.get(what) if what else targets["keyframe"] + targets["clip"]):
            if p.exists():
                p.unlink()
        for p in (proj / "segments").glob("*"):
            p.unlink()

    # ---- cost estimate
    need_chars = [c for c in chars if not (proj / "characters" / f"{c}.png").exists()]
    need_kf = [s for s in shots if not (proj / "keyframes" / f"{s['id']}.png").exists()]
    need_cards = [n for n in ("title", "end") if (sb.get("title") if n == "title" else sb.get("end_card", "The End"))
                  and not (proj / "keyframes" / f"_{n}.png").exists()]
    need_clip = [s for s in shots if not (proj / "clips" / f"{s['id']}.mp4").exists()]
    pi = PRICE_IMAGE.get(models["image"], 0.15)
    pe = PRICE_IMAGE.get(models["image_edit"], 0.15)
    pv = PRICE_VIDEO_PER_SEC.get(models["video"])
    if "generate_audio" in vparams and vparams["generate_audio"] and "veo3.1" in models["video"]:
        pv = (pv or 0.1) * (1.5 if "fast" in models["video"] else 2)
    cost = len(need_chars) * pi + (len(need_kf) + len(need_cards)) * pe + (len(need_clip) * clip_len * (pv or 0))
    log(f"Project: {proj}")
    log(f"To generate: {len(need_chars)} character sheets, {len(need_kf) + len(need_cards)} keyframes/cards, "
        f"{len(need_clip)} video clips x {clip_len:g}s ({models['video']})")
    log(f"Estimated cost: ~${cost:.2f}" + ("" if pv else " + video (unknown price for this model)"))
    if a.estimate:
        return
    if not a.mock and cost > 0 and not a.yes:
        raise SystemExit("Re-run with --yes to spend the credits above (or --estimate / --mock).")

    gen = Mock((W, H)) if a.mock else Fal()
    iparams = dict(models.get("image_params", {}))

    # ---- 1. character reference sheets
    for cid in chars:
        p = proj / "characters" / f"{cid}.png"
        if not p.exists():
            log(f"[character] {cid}")
            gen.image(models["image"], character_sheet_prompt(sb, cid, style), "16:9", None, iparams, p)
    if a.stop_after == "characters":
        log(f"Stopped. Review {proj/'characters'}"); return

    # ---- 2. keyframes
    for s in shots:
        p = proj / "keyframes" / f"{s['id']}.png"
        if p.exists():
            continue
        log(f"[keyframe] {s['id']}")
        refs = [proj / "characters" / f"{c}.png" for c in s.get("characters", [])]
        prompt = keyframe_prompt(sb, s, style)
        if refs:
            gen.image(models["image_edit"], prompt, aspect, refs, iparams, p)
        else:
            gen.image(models["image"], prompt, aspect, None, iparams, p)
    # title / end card art (no text in image - text is overlaid later)
    all_refs = [proj / "characters" / f"{c}.png" for c in list(chars)[:4]]
    cards = {
        "title": sb.get("title") and (f"Opening title backdrop for a children's film: "
                                      f"{sb.get('title_scene', 'all the main characters together, smiling at the camera in a bright cheerful setting')}. "
                                      f"Leave the upper third as open sky or soft background for a title. {style}. {SAFETY}."),
        "end": sb.get("end_card", "The End") and (f"Closing scene of a children's film: "
                                                  f"{sb.get('end_scene', 'the main characters waving goodbye at sunset, warm and happy')}. "
                                                  f"Leave the centre-top area calm for an overlay. {style}. {SAFETY}."),
    }
    for n, prompt in cards.items():
        p = proj / "keyframes" / f"_{n}.png"
        if prompt and not p.exists():
            log(f"[card] {n}")
            if all_refs:
                gen.image(models["image_edit"], prompt, aspect, all_refs, iparams, p)
            else:
                gen.image(models["image"], prompt, aspect, None, iparams, p)
    if a.stop_after == "keyframes":
        log(f"Stopped. Review {proj/'keyframes'}"); return

    # ---- 3. clips
    for s in shots:
        p = proj / "clips" / f"{s['id']}.mp4"
        if p.exists():
            continue
        log(f"[clip] {s['id']}")
        sp = {**vparams, **s.get("video_params", {})}
        gen.video(models["video"], motion_prompt(sb, s, style_name), proj / "keyframes" / f"{s['id']}.png", sp, p)
    if a.stop_after == "clips":
        log(f"Stopped. Review {proj/'clips'}"); return

    # ---- 4. narration
    narr = {}
    for s in shots:
        wav = proj / "audio" / f"{s['id']}.wav"
        if not wav.exists() and s.get("narration"):
            tts(s["narration"], s.get("voice", voice), rate, wav)
        narr[s["id"]] = wav if wav.exists() else None
    title_wav = proj / "audio" / "_title.wav"
    if sb.get("title") and sb.get("say_title", True) and not title_wav.exists():
        tts(sb["title"], voice, rate, title_wav)
    end_wav = proj / "audio" / "_end.wav"
    end_text = sb.get("end_card", "The End")
    if end_text and sb.get("say_end", True) and not end_wav.exists():
        tts(f"{end_text}. {sb.get('end_subtitle', '')}", voice, rate, end_wav)
    voiced = any(narr.values())
    if not voiced:
        log("WARNING: no narration audio (edge-tts needs internet; or install espeak-ng). Captions only.")

    # ---- 5. normalised segments
    seg = proj / "segments"
    fontfile = sb.get("font_path") or next((f for f in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf",
        "/Library/Fonts/Arial Bold.ttf", "C:/Windows/Fonts/arialbd.ttf"] if os.path.exists(f)), None)
    keep_clip_audio = sb.get("keep_clip_audio", False)
    vf_norm = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,fps=24,format=yuv420p"

    def card_segment(name, img, text, sub, wav):
        out = seg / f"_{name}.mp4"
        nd = probe_duration(wav) if wav and Path(wav).exists() else 0
        D = max(4.0, LEAD + nd + 1.2)
        frames = int(D * 24)
        wrapped = textwrap.wrap(text, 22 if aspect == "16:9" else 14)
        tf = seg / f"_{name}.txt"; tf.write_text("\n".join(wrapped), encoding="utf-8")
        sf = seg / f"_{name}_sub.txt"; sf.write_text(sub or "", encoding="utf-8")
        fs, fs2 = int(H * (0.10 if aspect == "16:9" else 0.07)), int(H * 0.045)
        ffont = f":fontfile='{fontfile}'" if fontfile else ""
        y = "h*0.16" if name == "title" else "h*0.30"
        draw = (f",drawtext=textfile='{tf}'{ffont}:fontsize={fs}:fontcolor=white:line_spacing={fs//5}:borderw={max(4, fs//14)}:"
                f"bordercolor=0x5a2d82:shadowx=3:shadowy=3:x=(w-tw)/2:y={y}:alpha='min(1,t/0.8)'")
        if sub:
            draw += (f",drawtext=textfile='{sf}'{ffont}:fontsize={fs2}:fontcolor=white:borderw=3:bordercolor=0x5a2d82:"
                     f"x=(w-tw)/2:y={y}+{int(fs*1.25*len(wrapped) + fs*0.15)}:alpha='min(1,max(0,(t-0.6)/0.8))'")
        vf = (f"scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2},"
              f"zoompan=z='1.0+0.06*on/{frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps=24,"
              f"setsar=1,format=yuv420p{draw}")
        cmd = ["ffmpeg", "-y", "-loop", "1", "-i", str(img)]
        if wav and Path(wav).exists():
            cmd += ["-i", str(wav)]
            af = f"[1:a]adelay={int(LEAD*1000)}|{int(LEAD*1000)},apad,atrim=0:{D},aformat=sample_rates=48000:channel_layouts=stereo[a]"
        else:
            cmd += ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
            af = f"[1:a]atrim=0:{D}[a]"
        cmd += ["-filter_complex", f"[0:v]{vf},trim=0:{D}[v];{af}", "-map", "[v]", "-map", "[a]",
                "-t", f"{D}", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", str(out)]
        run(cmd)
        return out, D

    segments = []  # (path, duration, caption_events_relative)
    if sb.get("title"):
        segments.append((*card_segment("title", proj / "keyframes" / "_title.png", sb["title"], sb.get("subtitle"), title_wav), []))
    for s in shots:
        clip = proj / "clips" / f"{s['id']}.mp4"
        wav = narr[s["id"]]
        cd = probe_duration(clip)
        nd = probe_duration(wav) if wav else len(s.get("narration", "").split()) * 0.42
        D = s.get("duration") or max(3.5, LEAD + nd + TAIL)
        # gently slow the clip (max 1.3x) if narration is longer, then hold last frame
        slow = min(1.3, max(1.0, D / cd)) if cd else 1.0
        out = seg / f"{s['id']}.mp4"
        vf = f"[0:v]setpts={slow:.4f}*PTS,{vf_norm},tpad=stop_mode=clone:stop_duration={D+1},trim=0:{D},setpts=PTS-STARTPTS[v]"
        cmd = ["ffmpeg", "-y", "-i", str(clip)]
        parts = []
        if wav:
            cmd += ["-i", str(wav)]
            parts.append(f"[1:a]adelay={int(LEAD*1000)}|{int(LEAD*1000)},aformat=sample_rates=48000:channel_layouts=stereo,apad[n]")
        else:
            cmd += ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
            parts.append("[1:a]anull[n]")
        if keep_clip_audio and has_audio(clip):
            parts.append(f"[0:a]atempo={1/slow:.4f},volume={sb.get('clip_audio_volume', 0.35)},"
                         f"aformat=sample_rates=48000:channel_layouts=stereo,apad[c]")
            parts.append("[n][c]amix=inputs=2:normalize=0[m]")
            last = "[m]"
        else:
            last = "[n]"
        parts.append(f"{last}atrim=0:{D},asetpts=PTS-STARTPTS[a]")
        cmd += ["-filter_complex", vf + ";" + ";".join(parts), "-map", "[v]", "-map", "[a]", "-t", f"{D}",
                "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", str(out)]
        run(cmd)
        # caption chunks timed by word count across the narration
        ev = []
        if s.get("narration") and sb.get("captions", True):
            chunks = chunk_caption(s["narration"])
            total_w = sum(len(c.split()) for c in chunks)
            t = LEAD
            for c in chunks:
                dur = nd * len(c.split()) / total_w
                ev.append((t, t + dur + 0.15, c))
                t += dur
        segments.append((out, D, ev))
    if end_text:
        segments.append((*card_segment("end", proj / "keyframes" / "_end.png", end_text, sb.get("end_subtitle"), end_wav), []))

    # ---- 6. crossfade everything together
    body = seg / "_body.mp4"
    cmd = ["ffmpeg", "-y"]
    for p, _, _ in segments:
        cmd += ["-i", str(p)]
    fc, vlab, alab, offset = [], "[0:v]", "[0:a]", 0.0
    starts = [0.0]
    for i in range(1, len(segments)):
        offset += segments[i - 1][1] - XF
        starts.append(offset)
        fc.append(f"{vlab}[{i}:v]xfade=transition=fade:duration={XF}:offset={offset:.3f}[v{i}]")
        fc.append(f"{alab}[{i}:a]acrossfade=d={XF}:c1=tri:c2=tri[a{i}]")
        vlab, alab = f"[v{i}]", f"[a{i}]"
    total = starts[-1] + segments[-1][1]
    if len(segments) == 1:
        shutil.copy(segments[0][0], body)
    else:
        cmd += ["-filter_complex", ";".join(fc), "-map", vlab, "-map", alab,
                "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", str(body)]
        run(cmd)

    # ---- 7. captions + music + loudness
    events = [(starts[i] + st, starts[i] + en, txt) for i, (_, _, ev) in enumerate(segments) for st, en, txt in ev]
    ass = seg / "captions.ass"
    write_ass(events, W, H, ass, sb.get("caption_font", "DejaVu Sans"))
    out = Path(a.out).resolve() if a.out else proj / "final.mp4"
    cmd = ["ffmpeg", "-y", "-i", str(body)]
    vf = f"subtitles='{ass}'" if events else "null"
    music = sb.get("music_file")
    if music and not Path(music).is_absolute():
        music = str((sb_path.parent / music).resolve())
    if music and Path(music).exists():
        cmd += ["-stream_loop", "-1", "-i", music]
        mv = sb.get("music_volume", 0.12 if voiced else 0.4)
        af = (f"[1:a]volume={mv},afade=t=in:d=1.5,afade=t=out:st={max(0,total-2.5):.2f}:d=2.5,atrim=0:{total:.2f}[m];"
              f"[m][0:a]sidechaincompress=threshold=0.05:ratio=6:attack=20:release=400[md];"
              f"[0:a][md]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[a]")
    else:
        af = "[0:a]loudnorm=I=-16:TP=-1.5:LRA=11[a]"
    cmd += ["-filter_complex", f"[0:v]{vf}[v];{af}", "-map", "[v]", "-map", "[a]", "-t", f"{total:.2f}",
            "-c:v", "libx264", "-crf", "19", "-preset", "medium", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            "-c:a", "aac", "-b:a", "192k", str(out)]
    run(cmd)
    print(json.dumps({"output": str(out), "seconds": round(total, 1), "shots": len(shots),
                      "narration": voiced, "music": bool(music and Path(music).exists()), "mock": a.mock}))


if __name__ == "__main__":
    main()
```

## Appendix B: example storyboard (bella_bunny.json)

```json
{
  "title": "Bella and the Lost Chick",
  "subtitle": "A story about helping friends",
  "style": "3d",
  "aspect_ratio": "16:9",
  "voice": "en-US-AnaNeural",
  "speech_rate": "-10%",
  "captions": true,
  "music_file": null,
  "models": {
    "image": "fal-ai/nano-banana-pro",
    "image_edit": "fal-ai/nano-banana-pro/edit",
    "video": "fal-ai/kling-video/v2.5-turbo/pro/image-to-video",
    "video_params": {"duration": "5"}
  },
  "characters": {
    "bella": {"name": "Bella", "description": "a small fluffy white bunny with soft pink inner ears, a pink satin bow on her left ear, big shiny brown eyes and a tiny pink nose"},
    "toby": {"name": "Toby", "description": "a chubby young brown bear cub with a round tummy, light tan muzzle, and a red knitted scarf"},
    "pip": {"name": "Pip", "description": "a tiny round fluffy yellow baby chick with an orange beak and orange feet"}
  },
  "title_scene": "Bella the bunny and Toby the bear cub sitting together in a sunny flower meadow, smiling at the camera",
  "end_scene": "Bella, Toby and Pip with a mother hen, all waving goodbye under a soft rainbow at sunset",
  "shots": [
    {"id": "s1", "narration": "One sunny morning, Bella the bunny hopped happily through the meadow.", "characters": ["bella"], "scene": "a lush green meadow full of daisies and buttercups, morning sun, butterflies", "keyframe": "Bella mid-hop through the tall grass, ears bouncing, joyful", "motion": "Bella hops forward through the flowers in two playful bounces, butterflies flutter around her", "camera_move": "camera slowly tracks backward at ground level"},
    {"id": "s2", "narration": "She met her best friend Toby, who waved a big hello.", "characters": ["bella", "toby"], "scene": "edge of the meadow beside a big old oak tree, soft morning light", "keyframe": "Toby the bear cub waving his paw at Bella, both smiling at each other", "motion": "Toby waves his paw cheerfully, Bella's ears wiggle and she smiles back", "camera_move": "slow gentle push in"},
    {"id": "s3", "narration": "In the forest, they heard a tiny voice. Peep, peep! It was little Pip, all alone.", "characters": ["bella", "toby", "pip"], "scene": "a friendly sunlit forest clearing with mossy logs and ferns, dappled light", "keyframe": "Bella and Toby crouching down kindly next to tiny Pip who looks a little sad beside a mossy log", "motion": "Pip looks up with small sad peeps, Bella and Toby lean in gently and smile to comfort Pip", "camera_move": "camera slowly lowers to Pip's eye level"},
    {"id": "s4", "narration": "Don't worry, Pip! We will help you find your mommy.", "characters": ["bella", "toby", "pip"], "scene": "a winding forest path with flowers, sunbeams through the trees", "keyframe": "Bella, Toby and Pip walking together along the path, Pip riding on Toby's head", "motion": "the three friends walk happily along the path, Pip bobbing on Toby's head", "camera_move": "camera tracks sideways alongside them"},
    {"id": "s5", "narration": "Mommy hen was so happy! And a big rainbow filled the sky. Helping friends feels wonderful!", "characters": ["bella", "toby", "pip"], "scene": "a cosy farmyard at the edge of the forest with a soft rainbow in the sky, golden hour", "keyframe": "Pip snuggling under a fluffy mother hen's wing while Bella and Toby cheer", "motion": "the mother hen hugs Pip with her wing, Bella hops with joy and Toby claps his paws", "camera_move": "slow pull back revealing the rainbow"}
  ],
  "end_card": "The End",
  "end_subtitle": "Always help your friends!"
}
```