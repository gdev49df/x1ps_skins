# Сборка сайта: python3 build.py -> *.html (только стандартный Python).
# Тексты страниц лежат в pages/, общая шапка и подвал — здесь.
import os
H = os.path.dirname(os.path.abspath(__file__)) + '/'
read = lambda p: open(H + p, encoding='utf-8').read()
logo = read('logo.svg').strip().replace('<svg ', '<svg class="logo" aria-hidden="true" ')

NAV = [('index', 'Главная', 'h'), ('prices', 'Цены', ''), ('install', 'Установка', ''), ('help', 'Помощь', ''), ('profile', 'Профиль', '')]
TITLES = {'index': 'X1ps skins', 'prices': 'Цены · X1ps skins', 'install': 'Установка · X1ps skins', 'help': 'Помощь · X1ps skins', 'profile': 'Профиль · X1ps skins'}
SCRIPTS = {'index': ['demo-data', 'demo'], 'prices': ['shop'], 'profile': ['shop']}

# Тарифы: дни, название, цена, подпись, для кого. Цены должны совпадать с PLANS в воркере.
PLANS = [(7, 'Неделя', 39, '≈ 6 ₽ в день', 'Попробовать'), (30, 'Месяц', 129, '≈ 129 ₽ в месяц', 'В своём ритме'),
         (90, '3 месяца', 299, '≈ 100 ₽ в месяц', 'Остаться подольше'), (180, 'Полгода', 499, '≈ 83 ₽ в месяц', 'На весь вайп и дальше'),
         (365, 'Год', 799, '≈ 67 ₽ в месяц', 'Для больших планов')]

def plans():
    out = []
    for days, name, price, per, about in PLANS:
        best = days == 365
        out.append(f'<div class="k{" best" if best else ""}">' + ('<i>Выгоднее всего</i>' if best else '') +
            f'<span class="tag">{days} дней</span><h3>{name}</h3><strong>{price} ₽</strong><p class="per">{per}</p><p class="about">{about}</p>'
            '<ul><li>Все скины</li><li>Звуки и боссбары</li><li>Облачные конфиги</li><li>Друзья и чат <span class="soon">скоро</span></li></ul>'
            '<div class="chips"><span>RollyPay</span><span>Код сразу</span></div>'
            f'<button class="b{" p" if best else ""}" data-days="{days}" data-price="{price}" disabled>Оплата — скоро</button></div>')
    return '<div class="plans">' + ''.join(out) + '</div>'

for page, _, _ in NAV:
    nav = ''.join(f'<a class="{cls}{" on" if p == page else ""}" href="{p}.html">{t}</a>' for p, t, cls in NAV)
    scripts = ''.join(f'<script src="js/{s}.js"></script>' for s in ['background'] + SCRIPTS.get(page, []))
    body = read(f'pages/{page}.html').replace('@LOGO@', logo).replace('@PLANS@', plans())
    foot = ('<footer><div class="foot"><div><b>X1ps skins</b><br>Визуальный мод для Minecraft<br>1.21.4 и 1.21.11</div>'
            '<div><b>Разделы</b><a href="index.html">Главная</a><a href="prices.html">Цены</a><a href="install.html">Установка</a></div>'
            '<div><b>Поддержка</b><a href="help.html">Частые вопросы</a><a href="profile.html">Проверить код</a></div></div>'
            'Не связано с Mojang и Microsoft. Разработано gDev</footer>')
    open(H + page + '.html', 'w', encoding='utf-8').write(
        f'<!DOCTYPE html>\n<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'
        f'<title>{TITLES[page]}</title><link rel="stylesheet" href="css/site.css"></head>\n'
        f'<body class="{"home" if page == "index" else "inner"}"><canvas></canvas>\n'
        f'<nav><b>{logo}X1ps skins</b><div>{nav}</div></nav>\n<canvas id="fx"></canvas>\n<main>\n{body}</main>\n{foot}\n{scripts}</body></html>\n')
