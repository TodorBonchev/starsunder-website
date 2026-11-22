# Starsunder website

Static game website. Preview locally with:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765`. No build step or package install is required.

- `index.html`, `style.css`, and `script.js`: homepage, fleet/skin previews, navigation, and difficulty previews.
- `menu-theme.css`: button faces, bevels and interaction states adapted from the game menu.
- `reel.js` and `reel.css`: gameplay player with mobile clips, keyboard navigation, reduced-motion/Data Saver fallbacks, and offscreen pause.
- `assets/SOURCES.txt`: original game-art and screenshot sources. Preserve sprite transparency and aspect ratio when replacing exports.
- Ship and pilot descriptions follow the game's `ShipSkillGuideText`, `ShipSkinCatalog`, and `ShipPilotCatalog`. Campaign content follows `CampaignMissions`.
- `version.json` controls the Android minimum game version; it is separate from the visible website version.

Site version: **46**. Keep the footer and CSS/JavaScript cache versions synchronized when changing the site.
