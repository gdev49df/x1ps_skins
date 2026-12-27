# Сборка сайта: python3 build.py -> *.html (только стандартный Python).
# Тексты страниц лежат в pages/, общая шапка и подвал — здесь.
import os
H = os.path.dirname(os.path.abspath(__file__)) + '/'
read = lambda p: open(H + p, encoding='utf-8').read()
logo = read('logo.svg').strip().replace('<svg ', '<svg class="logo" aria-hidden="true" ')

PAGES = ['index', 'pricing', 'install', 'help', 'profile']
# Пункты шапки: страница, ссылка, название.
NAV = [('index', 'index.html', 'Главная'), ('', 'index.html#in', 'Возможности'), ('install', 'install.html', 'Скачать'),
       ('pricing', 'pricing.html', 'Цены'), ('help', 'help.html', 'Помощь'), ('profile', 'profile.html', 'Профиль')]
TITLES = {'index': 'X1ps skins', 'pricing': 'Цены · X1ps skins', 'install': 'Установка · X1ps skins', 'help': 'Помощь · X1ps skins', 'profile': 'Профиль · X1ps skins'}
SCRIPTS = {'index': ['demo-data', 'demo', 'features'], 'pricing': ['shop'], 'profile': ['shop']}

# Тарифы: дни, название, цена, подпись, для кого. Цены должны совпадать с PLANS в воркере.
PLANS = [(7, 'Неделя', 39, '≈ 6 ₽ в день', 'Попробовать'), (30, 'Месяц', 129, '≈ 129 ₽ в месяц', 'В своём ритме'),
         (90, '3 месяца', 299, '≈ 100 ₽ в месяц', 'Остаться подольше'), (180, 'Полгода', 499, '≈ 83 ₽ в месяц', 'На весь вайп и дальше'),
         (365, 'Год', 799, '≈ 67 ₽ в месяц', 'Для больших планов')]

def plans():
    out = []
    for days, name, price, per, about in PLANS:
        best = days == 30
        badge = {30: 'Выбор игроков', 365: 'Выгоднее всего'}.get(days)
        out.append(f'<div class="k{" best" if best else ""}">' + (f'<i>{badge}</i>' if badge else '') +
            f'<span class="tag">{days} дней</span><h3>{name}</h3><strong>{price} ₽</strong><p class="per">{per}</p><p class="about">{about}</p>'
            '<ul><li>Все скины</li><li>Звуки и боссбары</li><li>Облачные конфиги</li><li>Друзья и чат <span class="soon">скоро</span></li></ul>'
            f'<button class="b{" p" if best else ""}" data-days="{days}" data-price="{price}" disabled>Оплата — скоро</button></div>')
    return '<div class="plans">' + ''.join(out) + '</div>'

for page in PAGES:
    nav = ''.join(f'<a{" class=\"on\"" if p == page else ""} href="{url}">{t}</a>' for p, url, t in NAV)
    scripts = ''.join(f'<script src="js/{s}.js"></script>' for s in ['background'] + SCRIPTS.get(page, []) + ['auth'] + (['profile'] if page == 'profile' else []) + ['anim'])
    body = read(f'pages/{page}.html').replace('@LOGO@', logo).replace('@PLANS@', plans())
    col = lambda title, *rows: f'<div><h4>{title}</h4>' + ''.join(rows) + '</div>'
    to = lambda url, text, more='': f'<a href="{url}"{more}>{text}</a>'
    soon = lambda text: f'<span>{text} <i class="soon">скоро</i></span>'
    foot = (f'<footer><div class="foot"><div class="about"><a class="brand" href="index.html">{logo}<b>X1ps skins</b></a>'
            '<p>X1ps skins — визуальный мод для Minecraft Java 1.21.4 и 1.21.11. Скины, звуки, прицел и интерфейс в одном меню.</p></div>'
            + col('Продукт', to('index.html#in', 'Возможности'), to('install.html', 'Скачать'), to('pricing.html', 'Цены'), to('help.html', 'Помощь'))
            + col('Аккаунт', to('profile.html', 'Профиль'), to('profile.html', 'Войти', ' data-auth="login"'), to('profile.html', 'Регистрация', ' data-auth="register"'))
            + col('Сообщество', soon('Discord'), soon('Telegram'))
            + '</div><div class="low"><span>© 2026 X1ps skins · Разработано gDev</span><span>Minecraft Java · Fabric · 1.21.4 и 1.21.11</span>'
            '<span>Не связан с Mojang и Microsoft.</span></div></footer>')
    open(H + page + '.html', 'w', encoding='utf-8').write(
        f'<!DOCTYPE html>\n<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'
        f'<title>{TITLES[page]}</title><link rel="stylesheet" href="css/site.css"></head>\n'
        f'<body class="{"home" if page == "index" else "inner"}"><canvas></canvas>\n'
        f'<div class="bar"><div><a class="brand" aria-label="X1ps skins" href="index.html">{logo}</a><nav>{nav}</nav>'
        f'<div class="acts"><a class="in" href="profile.html" data-auth="login">Войти</a><a class="b p" href="profile.html" data-auth="register">Регистрация →</a></div></div></div>\n<canvas id="fx"></canvas>\n<main>\n{body}</main>\n{foot}\n{scripts}</body></html>\n')
