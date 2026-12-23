"""anlatim.json -> ses/<id>.mp3 (ElevenLabs "Yunus"), anahtar komur-video projesinden. Windows'ta calisir."""
import json, os, sys, urllib.request
BURASI = os.path.dirname(os.path.abspath(__file__))
K = os.path.expanduser('~/Projects/komur-video'); sys.path.insert(0, K); os.chdir(K)
import build
cfg = {'voice': 'fXhoW006nc5Wf8xkGVSy', 'model': 'eleven_v4'}
os.makedirs(os.path.join(BURASI, 'ses'), exist_ok=True)
for s in json.load(open(os.path.join(BURASI, 'anlatim.json'), encoding='utf8')):
    y = os.path.join(BURASI, 'ses', s['id'] + '.mp3')
    if not os.path.exists(y):
        open(y, 'wb').write(build._eleven_post(cfg, s['metin'], ''))
    print(s['id'], os.path.getsize(y))
