<div align="center">

# mc_sounds

**Tous les sons Minecraft. Cherche, écoute, copie la commande.**

Un lecteur web statique et rapide pour explorer, chercher et écouter chaque son de Minecraft Java Edition dans le navigateur. En ligne sur [mcsounds.djeel.org](https://mcsounds.djeel.org). Aucun backend, aucun fichier audio dans le repo.

![React 18](https://img.shields.io/badge/React-18-000000?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-7C3AED?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-7C3AED?style=flat-square)
![Licence](https://img.shields.io/badge/Licence-GPL%20v3-7C3AED?style=flat-square)

[Pourquoi mc_sounds](#pourquoi-mc_sounds) · [Ce que ça fait](#ce-que-ça-fait) · [Installation](#installation) · [Comment ça marche](#comment-ça-marche) · [Configuration](#configuration) · [Limites connues](#limites-connues) · [Licence](#licence)

[English](README.md) · **Français**

</div>

---

## Pourquoi mc_sounds

Trouver un son dans Minecraft, c'est fouiller les index d'assets à la main. MC Sounds met toute la bibliothèque derrière une recherche instantanée, avec la commande `/playsound` exacte prête à copier, et streame l'audio directement depuis les serveurs Mojang : rien de protégé n'est redistribué.

## Ce que ça fait

- **Recherche instantanée** par nom de son, chemin d'asset, catégorie ou event ID Java de la bonne version. Filtre par catégorie ou favoris, `/` focus la recherche.
- **Lecteur flottant** avec file : play/pause, suivant/précédent, boucle, seek, minimiser, erreurs de lecture claires. Ajouter n'importe quel son, jouer les résultats visibles.
- **Favoris persistants** en `localStorage`, thème clair/sombre.
- **Copier le chemin d'asset brut** pour les workflows resource-pack (pas un identifiant d'événement `/playsound`).
- **Copier une vraie commande** : pour les assets mappés, choisir un event ID Java réel et copier `/playsound minecraft:<event> master @s`. Pas de mapping vérifié, pas de commande proposée.
- **Ouvrir sur le CDN Mojang** dans un nouvel onglet.
- Grille virtualisée (`react-window`), typographie monospace, palette noir/blanc avec accent vert `#1BD96A`, coins nets, aucune ombre.

## Installation

```bash
npm install
npm run dev        # http://localhost:8080
```

Le `public/sounds.json` committé suffit pour lancer l'app. Le régénérer pour la dernière version Minecraft ou une version précise :

```bash
npm run sounds:update            # dernière release
npm run sounds:update -- 1.21.4  # un id de version précis
```

| Script | Description |
|---|---|
| `npm run dev` | Serveur de dev Vite |
| `npm run build` | Type-check et build vers `dist/` |
| `npm run preview` | Prévisualiser le build production |
| `npm run lint` / `npm run typecheck` | ESLint / type-check |
| `npm test` | Tests unitaires (Vitest) |
| `npm run sounds:update` | Régénérer `public/sounds.json` depuis Mojang |

## Comment ça marche

L'audio Minecraft est protégé par Mojang et ne doit pas être redistribué : ce repo ne contient aucun fichier `.ogg`. À la place :

```
scripts/update-sounds.mjs > manifeste de versions Mojang > index d'assets
  > public/sounds.json (noms d'assets, hash SHA-1, event IDs Java optionnels)
navigateur > resources.download.minecraft.net (hash résolu en URL) > stream <audio>
```

Les event IDs restent séparés des chemins d'assets et ne sont jamais déduits des noms de fichiers. Un asset avec plusieurs événements mappés demande lequel la commande utilise. Structure : `src/features/` (sounds, player, favorites, theme), `src/components/`, `src/pages/`, config dans `src/app/config.ts`.

## Configuration

Rien à configurer pour le lancer. Direction produit dans `PRODUCT.md`, tokens visuels dans `DESIGN.md`, contribution dans `CONTRIBUTING.md`. La production est servie depuis le VPS sous Nginx : GitHub Actions vérifie le code mais ne déploie pas, les releases VPS sont déployées séparément.

## Limites connues

- Le manifeste est lié à une version Minecraft Java à la fois : régénérer `sounds.json` pour changer de version.
- Le comportement de téléchargement des fichiers CDN dépend du CDN et du navigateur.
- Outil fan-made non officiel, sans affiliation ni approbation de Mojang. Minecraft et tous les sons associés sont copyright Mojang Studios / Microsoft.

## Licence

GNU GPL v3.0, voir [`LICENSE`](LICENSE).
