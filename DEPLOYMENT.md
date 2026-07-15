# Публикация Pet Life

## 1. GitHub

1. Установите GitHub CLI и войдите в аккаунт: `gh auth login`.
2. Откройте терминал в папке Pet Life.
3. Создайте закрытый репозиторий и отправьте проект:

```bash
git init
git add .
git commit -m "Release Pet Life"
git branch -M main
gh repo create pet-life --private --source=. --remote=origin --push
```

Если приложение должно быть с открытым исходным кодом, замените `--private` на `--public`.

## 2. Render Blueprint

1. Войдите на [Render](https://dashboard.render.com/).
2. Нажмите **New → Blueprint**.
3. Подключите созданный репозиторий GitHub.
4. Render найдёт `render.yaml`; подтвердите создание сервиса `pet-life`.
5. Дождитесь статуса **Live** и откройте выданный HTTPS-адрес `*.onrender.com`.

Blueprint уже задаёт:

- Node.js 24 и pnpm 11.7.0;
- сборку `pnpm run build`;
- публикацию каталога `dist`;
- перенаправление маршрутов PWA в `index.html`;
- автоматическую публикацию после push;
- заголовки кэширования и разрешение камеры для самого приложения.

## 3. Установка на iPhone

1. Откройте HTTPS-ссылку Render в Safari.
2. Нажмите **Поделиться**.
3. Выберите **На экран «Домой»**.
4. Запускайте Pet Life с новой иконки. Для входа используйте код `2014`.

После публикации компьютер можно выключить: сайт обслуживает Render. Данные пользователя по-прежнему остаются только в браузере/PWA на его устройстве.

