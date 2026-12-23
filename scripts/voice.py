"""python scripts/voice.py caminho/pt_BR-faber-medium.onnx"""
import io
import json
from pathlib import Path
import subprocess
import sys
import wave
import imageio_ffmpeg
from piper_tts import PiperVoice

voice = PiperVoice.load(sys.argv[1])
out = Path("public/audio")
out.mkdir(exist_ok=True)
for index, text in enumerate(json.loads(Path("src/lines.json").read_text("utf8"))):
    if sys.argv[2:] and str(index) not in sys.argv[2:]:
        continue
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wav:
        voice.synthesize_wav(text, wav)
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-loglevel", "error", "-y",
                    "-i", "pipe:0", "-b:a", "64k", str(out / f"{index}.mp3")],
                   input=buf.getvalue(), check=True)
