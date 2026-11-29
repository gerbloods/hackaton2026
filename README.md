# Рассвет

Дневник сна на LeCodes. Исходники приложения находятся в `my-app/`.

## Загрузка в редактор LeCodes

Подготовьте ZIP из корня репозитория:

```sh
git archive --format=zip -o rassvet-lecodes-upload.zip HEAD:my-app main.ts img
```

Распакуйте ZIP в пустую папку и выберите её через «Загрузить папку». `main.ts` и `img/` должны появиться на одном уровне в дереве редактора.

Если в редактор раньше загружалась целая папка разработки, удалите оттуда загруженную `.lecodes/`, затем обновите `main.ts` и `img/`. Можно загрузить чистую папку в новый проект. `.lecodes/types/` содержит объявления для локальной IDE. В редакторе LeCodes типы SDK предоставляет сама площадка. При ручной загрузке этих файлов компилятор может принять объявление `assetIcon(id: string, ...)` за вызов, что приводит к ошибке `needs a string-literal id`.

## Локальная проверка

Запустите команды из `my-app/`:

```sh
npx --yes --package lecodes-cli@2.14.0 lecodes compile -o ../app.js
npx --yes --package lecodes-cli@2.14.0 lecodes test
```

При работе с проектом платформы `lecodes clone` и `lecodes link` заполняют локальные типы SDK, а `lecodes push` синхронизирует файлы проекта. [Руководство LeCodes CLI](https://le.codes/ru/docs/guide/cli/)
