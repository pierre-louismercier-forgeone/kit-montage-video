# Verrou : aucun blanc de plus de 0,30 s dans la voix dérushée (seuil -38 dB). Sort en erreur sinon.
import subprocess, re, sys
f = sys.argv[1] if len(sys.argv) > 1 else "cam_d.mov"
o = subprocess.run(["ffmpeg","-nostats","-i",f,"-af","silencedetect=noise=-38dB:d=0.30","-f","null","-"],capture_output=True,text=True).stderr
s = re.findall(r"silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+) \| silence_duration: ([\d.]+)", o)
for a,b,d in s: print(f"blanc {float(a):7.2f} → {float(b):7.2f} ({float(d):.2f} s)")
print(len(s), "blancs de plus de 0,30 s"); sys.exit(1 if s else 0)
