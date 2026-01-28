from translator import detect_language, translate

text_ta = "எனக்கு இன்று மனசு சரியில்லை"
lang = detect_language(text_ta)

print("Detected language:", lang)

translated = translate(text_ta, src_lang=lang, tgt_lang="en")
print("English:", translated)

back = translate(translated, src_lang="en", tgt_lang="ta")
print("Tamil:", back)
