# Vidéo « Les obligations » (motion design)

Décisions validées :
- Style : moderne et fluide (particules, liquides, typographie animée, transitions), sans personnages ni dessins. Changer de style, de thème et de couleurs à chaque chapitre.
- Voix : ElevenLabs « Eric » (`cjVigY5qzO86Huf0OWal`), `eleven_multilingual_v2`, stabilité 0,7, sans modifier la hauteur. Ton calme, posé, documentaire. Voix refusées : George, Brian, Bill, Roger, Eric abaissé.
- Durée visée : 5 à 6 minutes sur l'essentiel, environ 5 000 crédits. Script de départ : `PZ` dans `js/ponce.js`. Demander l'accord avant chaque génération.
- La clé est un secret réseau de l'environnement (api.elevenlabs.io), jamais dans le dépôt.

Fabrication (dans un dossier de travail, pas ici) :
1. `node rendu.js <début> <fin> <pas> fn` : images JPEG à 60 i/s (extrait = 0 à 2040), en 3 ou 4 processus décalés.
2. `python3 musique.py` : `n.wav` ; `python3 voix.py` : `voix3.mp3` + `al3.json` (payant en crédits).
3. `ffmpeg -i voix3.mp3 -ac 1 -ar 44100 voix3.wav`, puis `python3 mixage.py` : `mix3.wav`.
4. `ffmpeg -framerate 60 -i fn/%05d.jpg -i mix3.wav -c:v libx264 -preset faster -crf 24 -pix_fmt yuv420p -af loudnorm=I=-16:TP=-1.5 -ar 44100 -c:a aac -b:a 192k -movflags +faststart -shortest video.mp4`

## Film complet (4 min 48, 8 chapitres) : fait

- Texte : `texte-voix.txt`. Voix : `film-voix.py` (crée `vx/`, payant, environ 4 000 crédits). Son : `film-son.py` (`film.wav`).
- Image : `film.html` (un chapitre = une fonction C0 à C7, calée sur les phrases). `node film.js planche <dossier> t1 t2 ...` pour contrôler des images, `node film.js film <début> <fin> <sortie.mp4>` pour rendre un morceau (17 275 images, 24 morceaux, 4 processus, environ 9 min), puis assembler avec ffmpeg concat.
- Les durées de la voix sont écrites dans `film.html` (DUR) et `film-son.py` (S) : les mettre à jour si la voix change.
- La version 720p est dans `video/obligations-v1.mp4` (page `js/film.js`, hors ligne dans le cache `rs1-video`). Nouvelle vidéo = nouveau nom de fichier. La version Full HD et la voix seule ne sont pas dans le dépôt.
