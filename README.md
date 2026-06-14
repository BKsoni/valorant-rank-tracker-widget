# 🎯 Valorant Dynamic Stream Widget

A sleek, interactive StreamElements custom widget for Valorant streamers. It tracks your live competitive Rank, RR, and calculates your session Win/Loss ratio in real-time. Every few minutes, the widget automatically slides up to reveal an analysis overlay showing your Session K/D, Headshot Precision, and Top Agent with their official portrait.

## ✨ Features

- **Live Rank Tracking:** Automatically updates your current Tier, Rank Name, and RR.
- **Last Match Status:** Shows exactly how much RR you won or lost in your previous game.
- **Session Win/Loss:** Calculates your W/L/D ratio based on a customizable timeframe (e.g., the last 12 hours).
- **Dynamic Analysis Overlay:** Smoothly slides in on a customizable timer to cycle through:
  - **Top Agent:** Displays your most played agent this session, your win rate with them, and their official game portrait.
  - **Session K/D:** Calculates your overall Kill/Death ratio for the stream.
  - **Headshot Accuracy:** Calculates your precise Headshot percentage.
- **No Code Configuration:** All API keys, regions, and display timers are controlled directly through StreamElements custom UI sliders.

## 🛠 Prerequisites

To use this widget, you will need:

1. A **StreamElements** account.
2. A free API key from the **HenrikDev Unofficial Valorant API**.
   - _Get your key here: [HenrikDev API Dashboard](https://api.henrikdev.xyz/dashboard/)_

## 🚀 Installation (StreamElements)

1. Go to your [StreamElements Dashboard](https://streamelements.com/dashboard) and open **Streaming Tools -> Overlays**.
2. Create a **New Overlay** (or edit an existing one).
3. Click the `+` icon (Add Widget) -> **Static/Custom** -> **Custom Widget**.
4. Click **Open Editor** in the left-hand menu.
5. You will see tabs for HTML, CSS, JS, DATA, and FIELDS. Paste the corresponding code from this repository into each tab:
   - Paste the contents of `widget.html` into the **HTML** tab.
   - Paste the contents of `widget.css` into the **CSS** tab.
   - Paste the contents of `widget.js` into the **JS** tab.
   - Paste the contents of `fields.json` into the **DATA** tab.
6. Click **Done**.
7. In the left-hand menu, under **Custom Fields**, enter your **Riot ID**, **Tagline**, select your **Region**, and paste your **HenrikDev API Key**.
8. Click **Save** and copy the Overlay URL into OBS as a Browser Source (Recommended size: 310x85).

## ⚙️ Customization

You can control how the widget behaves directly from the StreamElements menu without touching any code:

- **Session Tracker (Hours):** Defines how far back the widget looks to calculate your Daily W/L and K/D (e.g., set to `12` for a standard stream day).
- **Refresh Rate:** How often the widget calls the API for new data (Recommended: 3 Minutes to avoid rate limits).
- **Display Timers:** Adjust the sliders to change exactly how many seconds the Main Stats and the Analysis Overlay stay on screen before swapping.

## 💻 Local Development

If you want to edit the CSS or test JavaScript animations without constantly refreshing StreamElements, a local development environment is included.

1. Clone this repository to your PC.
2. Open `index.html` in your code editor.
3. Scroll down to the `<script>` block at the bottom and locate the `mockData` object.
4. Replace `"PASTE_YOUR_API_KEY_HERE"` with your actual HenrikDev API key.
5. Double-click `index.html` to open it in Chrome, Edge, or Firefox. The mock event will simulate StreamElements and load your live data locally!

## 🙏 Credits

Massive thanks to [HenrikDev](https://github.com/Henrik-3) for creating and maintaining the Unofficial Valorant API that powers this widget.
