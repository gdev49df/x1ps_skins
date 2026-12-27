# Сборка сайта: python3 build.py -> index.html (только стандартный Python)
import base64, os
H = os.path.dirname(os.path.abspath(__file__)) + '/'
read = lambda p: open(H + p, encoding='utf-8').read()
logo = read('logo.svg').strip().replace('<svg ', '<svg class="logo" aria-hidden="true" ')
s = read('template.html').replace('@LOGO@', logo).replace('@DATA@', read('assets/data.json'))
for key, name in (('@R@', 'Onest-Regular.ttf'), ('@S@', 'Onest-SemiBold.ttf')):
    s = s.replace(key, base64.b64encode(open(H + 'assets/fonts/' + name, 'rb').read()).decode())
open(H + 'index.html', 'w', encoding='utf-8').write(s)
