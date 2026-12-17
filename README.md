<h1 align="center">Das große Weihnachtsquiz – IGS West</h1>

<p align="center">
  <strong>Live-Multiplayer-Weihnachtsquiz für die Weihnachtsfeier der IGS West</strong><br>
  15 Fragen, ein Ziel: Wer holt sich die Weihnachtskrone der IGS West?
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/TanStack_Start-SSR-FF4154?logo=reactquery&logoColor=white" alt="TanStack Start">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/Supabase-Realtime-3ECF8E?logo=supabase&logoColor=white" alt="Supabase">
</p>

---

## Features

* **Eigene Moderatoren-Ansicht:** Die Spielleitung erstellt mit einem Klick einen neuen Raum (4-stelliger Spielcode), spielt selbst **nicht** mit und steuert den gesamten Ablauf souverän über **„Quiz starten“**, **„Jetzt auflösen“** und **„Nächste Frage“**.
* **Live-Multiplayer in Echtzeit:** Alle Gäste treten über den 4-stelligen Spielcode oder den Einladungslink bei und spielen gleichzeitig auf dem eigenen Smartphone.
* **Manuelle Antwort-Korrektur:** Nach dem Auflösen sieht die Spielleitung alle abgegebenen Antworten der Runde und kann Freitext-Antworten bei Tippfehlern oder Synonymen per Klick manuell als **Richtig** oder **Falsch** werten.
* **Automatische Live-Rangliste:** Punkte werden nach jeder aufgelösten Frage live berechnet; Gleichstände teilen sich den Rang.
* **Live-Reaktionen:** Über eine dezente Leiste in der Karte können während des Quiz kleine festliche Reaktionen (`🎄`, `🦌`, `❄️`, `⭐`) in Echtzeit an alle im Raum gesendet werden.
* **Festliches Design:** Ruhiger, weihnachtlicher Hintergrund mit sanft animiertem Schneefall (inkl. Unterstützung für `prefers-reduced-motion`).

---

## Kategorien & Umfang

Das Quiz umfasst **15 abwechslungsreiche Fragen** (Multiple-Choice & Freitext-Eingabe) aus vier Kategorien:

| Kategorie | Beschreibung |
|---|---|
| **Film** | Weihnachtsklassiker & Kultszenen |
| **Musik** | Beliebte Weihnachtshits & Musikfakten |
| **Weihnachtstraditionen** | Bräuche, Getränke & Festliches |
| **Zahlen und Fakten** | Schätz- und Wissensfragen rund ums Fest |

*(Fragen und Lösungen liegen ausschließlich auf dem Server und werden erst nach dem Auflösen angezeigt.)*

---

## Spielablauf

1. **Spiel erstellen:** Die Spielleitung klickt auf der Startseite unter **„Neues Spiel“** auf **„Spiel erstellen“** und erhält einen 4-stelligen Raumcode.
2. **Beitreten:** Mitspieler öffnen die Seite, geben den Code ein (oder nutzen den kopierten Link) und tragen ihren Namen ein.
3. **Spielen & Moderieren:**
   * Fragen erscheinen zeitgleich auf allen Geräten.
   * Sobald alle geantwortet haben – oder jederzeit manuell über **„Jetzt auflösen“** – wird die Lösung gezeigt.
   * Die Spielleitung kann Antworten bei Bedarf nachkorrigieren und mit **„Nächste Frage“** fortfahren.
4. **Endstand & Reset:** Nach Frage 15 wird die finale Rangliste angezeigt. Für eine neue Runde wird einfach ein neues Spiel mit frischem Code erstellt.

---

## Lokale Entwicklung

### Voraussetzungen

* **Node.js 20+** (oder **Bun**)
* Ein verbundenes **Supabase / Lovable Cloud**-Projekt

### Setup & Start

```bash
# Repository klonen
git clone https://github.com/sajiko5821/igswest-xmas.git
cd igswest-xmas

# Abhängigkeiten installieren
npm install

# Entwicklungsserver starten
npm run dev
```

> **Hinweis zu Umgebungsvariablen:** Für das lokale Erstellen und Spielen von Runden wird neben den öffentlichen `VITE_SUPABASE_*`-Variablen in der `.env` der Server-Key `SUPABASE_SERVICE_ROLE_KEY` benötigt.

### Tests & Build

```bash
# TypeScript-Check
npx tsc --noEmit

# Unit-Tests (Vitest)
npm test

# Produktions-Build
npm run build
```
