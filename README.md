# A Little Birthday Wonderland 🎀
## Run in VS Code
1. Install Node.js 18 or newer (nodejs.org).
2. Unzip, then File > Open Folder > birthday-wonderland.
3. Terminal > New Terminal, then: `npm install` and `npm run dev`
## Make it yours
- Messages, captions, timeline, quiz, letter, 10 reasons: `src/config.js`
- Photos (put in `public/photos/`): `1.jpg`-`4.jpg` gallery, `t1.jpg`-`t4.jpg` timeline, `us.jpg` finale.
- On-page text edits and "change photo" uploads save ONLY in that browser. She will not see them.
  Put final content in config.js and public/photos before sharing.
- Edited config text not showing? You have an older on-page edit saved; clear the site's browser data.
## Send it to her
Run `npm run build`, then upload the `dist` folder to Netlify Drop (app.netlify.com/drop) and send her the link.
The microphone needs https or localhost. Keep photos under about 500 KB each.
Anyone with the link can see the photos.
