# Deutsch Abenteuer 🦊

8 yaş civarındaki çocuklar için oyunla Almanca öğrenme uygulaması. Tilki Fritz ve arkadaşları alfabeyi, kelimeleri, dinleme ve konuşmayı, hikâyeleri ve mini oyunları Almanca olarak öğretir.

**Oyna:** https://pizzayn.github.io/deutsch-abenteuer/

- İlerleme (ad, yıldızlar, öğrenilen kelimeler) her cihazın kendi tarayıcısında saklanır. Her zaman aynı cihaz ve aynı tarayıcıdan girin.
- Ses için cihazın sesini açın; en iyi sonuç Chrome, Safari veya Edge ile alınır.

## Geliştirme

Yerel olarak çalıştırmak için:

```
python -m http.server 5180
```

Ardından `http://localhost:5180` adresini açın.

Yeni kelime ya da hikâye ekledikten sonra (`data.js`) sesleri yeniden üretin:

```
pip install edge-tts
node tools/phrases.js
python tools/generate_audio.py
```
