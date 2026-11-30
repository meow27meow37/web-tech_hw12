# Shabdanova Video Chat

Приложение для видеозвонков один на один на WebRTC. Работает в браузере и как desktop-приложение на Electron (установщик NSIS для Windows).

**Автор:** Aisha Shabdanova

## Возможности

- видеозвонок 1 на 1 через WebRTC
- статус подключения и время звонка
- включение и выключение микрофона и камеры
- запись звонка в файл `.webm` (оба участника рядом + звук)

## Технологии

React + Vite + TypeScript, WebRTC, WebSocket signaling (`wss://inai-col3.fishrungames.com/signaling/`), Electron, electron-builder (NSIS).

## Запуск

```
npm install
npm run dev              # в браузере
npm run electron:dev     # desktop-версия
npm run electron:build   # установщик в папке release/
```
