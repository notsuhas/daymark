# /// script
# requires-python = ">=3.10,<3.14"
# dependencies = ["kokoro-onnx==0.7.0", "soundfile==0.14.0"]
# ///
"""Speaks lines with Kokoro, an open model that runs on this computer. `film.ts` runs it.

Reads {"file.wav": "What to say"} from stdin. The model is downloaded once.
"""

import json
import sys
import urllib.request
from pathlib import Path

import soundfile
from kokoro_onnx import Kokoro

MODELS = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"
CACHE = Path.home() / ".cache" / "daymark-voice"
VOICE = "af_heart"


def cached(name: str) -> str:
    path = CACHE / name

    if not path.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        partial = path.with_suffix(".part")
        urllib.request.urlretrieve(f"{MODELS}/{name}", partial)
        partial.rename(path)

    return str(path)


kokoro = Kokoro(cached("kokoro-v1.0.onnx"), cached("voices-v1.0.bin"))

for file, line in json.load(sys.stdin).items():
    samples, rate = kokoro.create(line, voice=VOICE, speed=1.0, lang="en-us")
    soundfile.write(file, samples, rate)
