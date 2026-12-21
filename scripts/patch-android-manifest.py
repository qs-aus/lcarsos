from pathlib import Path
p = Path('android/app/src/main/AndroidManifest.xml')
s = p.read_text(encoding='utf-8')
s = s.replace('<application', '<application android:usesCleartextTraffic="true"', 1)
p.write_text(s, encoding='utf-8')