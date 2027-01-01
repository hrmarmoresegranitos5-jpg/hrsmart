# Só para a voz natural (.wav do gravar-voz.html): acha o tempo de cada palavra e mostra o que foi falado, para conferir com o roteiro (a gente não ouve o som).
# Uso: python3 ouve.py roteiro.json voz.wav → palavras.json.  pip install sherpa-onnx soundfile scipy
# Modelo (uma vez, 480 MB): curl -L https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.tar.bz2 | tar xj -C /tmp
import json, sys, glob, numpy as np, sherpa_onnx as so
from scipy.signal import resample_poly
import voz
R = json.load(open(sys.argv[1])); S, _ = voz.falas(sys.argv[2], [f['id'] for f in R['falas']]); m = glob.glob('/tmp/sherpa-onnx-nemo-parakeet*')[0] + '/'
r = so.OfflineRecognizer.from_transducer(m + 'encoder.int8.onnx', m + 'decoder.int8.onnx', m + 'joiner.int8.onnx', m + 'tokens.txt', num_threads=2, model_type='nemo_transducer'); o = []
for f, v in zip(R['falas'], S):
    s = r.create_stream(); s.accept_waveform(16000, np.r_[np.zeros(4800, np.float32), resample_poly(v, 1, 3).astype(np.float32), np.zeros(8000, np.float32)]); r.decode_stream(s); w = []
    for t, a in zip(s.result.timestamps, s.result.tokens):
        if a.startswith((' ', '▁')) or not w: w.append([a.strip(' ▁'), round(max(0, t - .3), 2)])
        else: w[-1][0] += a
    o.append(w); print(f"{f['id']}  {len(v) / voz.SR:.2f} s\n  escrito: {f['texto'].replace('|', ' ')}\n  falado:  {s.result.text.strip()}")
json.dump(o, open('palavras.json', 'w'), ensure_ascii=False)
