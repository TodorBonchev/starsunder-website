# Starsunder website

Static game website. Preview locally with:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765`. No build step or package install is required.

- `index.html`, `style.css`, and `script.js`: homepage, fleet/skin and difficulty previews. The Scoria Daily briefing follows `ScoriaDailyChallenge.cs` and `DelveRng.Hash3` in 1.70. Its six loaners are independent of the ten-ship roster. Keep the UTC epoch, gold times and weapon, effect and upgrade order synchronized.
- `menu-theme.css`: button faces, bevels and interaction states adapted from the game menu.
- `reel.js` and `reel.css`: gameplay player with mobile clips, keyboard navigation, reduced-motion/Data Saver fallbacks, and offscreen pause.
- The two sites publish the same self-contained cinema.css and cinema.js for the header, premiere, story chapters and film player. Keep them synchronized when changing the shared presentation.
- The release trailer and story film are in `assets/films/` with matching English WebVTT captions. The player selects a portrait cut of Breakaway on portrait screens. The story film keeps its original wide framing. Videos load only on request.
- `assets/SOURCES.txt`: original game-art and screenshot sources. Preserve sprite transparency and aspect ratio when replacing exports.
- Ship and pilot descriptions follow the game's `ShipSkillGuideText`, `ShipSkinCatalog`, `ShipPilotCatalog` and `PilotRules`. Campaign content follows `CampaignMissions`, `EmberHeist` and `Starfall`. Arena names and scoring follow `ArenaSelectionState`, `StarsunderArenas` and `TeamObjectiveRules`.
- `email-verified.html` and `email-verification-failed.html`: the Callback URL and Error Callback URL of the PlayFab Email Verification template (`https://starsunder.net/email-verified` and `/email-verification-failed`). PlayFab appends `?token=…` on redirect; the pages strip it from the address bar.
- `version.json` controls the Android minimum game version; it is separate from the visible website version.

Site version: **55**. Keep the footer and CSS/JavaScript cache versions synchronized when changing the site.
