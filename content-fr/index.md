---
description: aardvark est un générateur de site statique pour la documentation — rédigez
  en Markdown, compilez en HTML statique rapide avec des îlots React interactifs.
heading: Prise en main
menu: docs
title: Introduction
weight: 10
---

# aardvark

**aardvark** est un générateur de site statique axé sur la documentation. Vous
rédigez en Markdown et compilez en HTML statique. L'interface interactive est
livrée sous forme d'**îlots** : aardvark émet le HTML, et les composants de votre
thème — la bibliothèque open source du thème par défaut est bâtie sur Mantine —
ainsi que vos propres composants React sont rendus dans le navigateur depuis un
unique runtime regroupé.

Ce site même est construit avec aardvark.

## Pourquoi aardvark

- **Markdown en entrée, HTML en sortie** — des URL propres, une table des
  matières et un thème par défaut soigné.
- **Vrai templating Python** — la logique vit dans des balises
  `{% raw %}{% %}{% endraw %}` et c'est du véritable Python, avec vos données
  structurées exposées via `data.<fichier>.<propriété>`.
- **Des composants open source** — la bibliothèque du thème par défaut transforme
  en balises Markdown les composants d'interface de Mantine et des classiques de
  la documentation (onglets, cartes, cartes géographiques, journaux des
  modifications) ; vos propres extraits React s'y ajoutent. Ils sont rendus en
  îlots.
- **Tout inclus** — recherche intégrée ⌘K, assistant « Ask AI » intégré, Google Analytics avec
  événements de notation de page, pages de référence OpenAPI « essayez
  maintenant », et génération automatique de `sitemap.xml` + `llms.txt`.
- **IA optionnelle à la compilation** — une fois activée, générez le
  frontmatter, des exemples de réponses d'API et un plan de création de
  compétences à partir de votre documentation.
- **Livré en un seul binaire** — compilez l'outil en un exécutable unique avec
  Nuitka. Node n'est requis qu'au moment de la compilation pour regrouper les
  îlots.

## Comment tout s'assemble

1. Vous écrivez du Markdown dans `content/`, des données structurées dans
   `data/`, et éventuellement des composants React personnalisés dans
   `snippets/`.
2. `vark build` exécute le templating Python `{% raw %}{% %}{% endraw %}`, rend le
   Markdown en HTML, rassemble chaque appel `{% raw %}{% component(...) %}{% endraw %}`
   en points de montage d'îlots, et regroupe les composants Mantine/extraits
   référencés avec esbuild.
3. La sortie dans `build/` est du HTML statique simple + un seul paquet JS/CSS,
   prêt à être hébergé n'importe où.

## Étapes suivantes

- [Installation](/fr/getting-started/installation/) — procurez-vous l'outil.
- [Démarrage rapide](/fr/#demarrage-rapide) — construisez votre premier site en une minute.
- [Galerie de composants](/components/) — des exemples en direct de chaque composant intégré, appelables directement depuis Markdown.

## Démarrage rapide {#demarrage-rapide}

Une fois [aardvark installé](/fr/getting-started/installation/), vous pouvez créer,
prévisualiser et compiler votre premier site en quelques commandes.

### 1. Créer un site

```bash
vark new my-docs
cd my-docs
```

Cette commande crée un projet avec deux pages de démarrage (`content/index.md` et
`content/quickstart.md`), un fichier de données d'exemple (`data/products.yaml`),
le thème par défaut modifiable dans `themes/vark/`, un exemple de composant
(`snippets/Counter.jsx`), un `custom.css` à la racine, un `package.json` pour les
îlots et un `.gitignore` qui exclut déjà `build/`, `node_modules/`,
`.aardvark-cache/` et `.env`.

### 2. Dépendances des îlots — incluses avec aardvark

Rien à installer et rien à télécharger : aardvark embarque la chaîne d'outils des
îlots — React, Mantine et esbuild, qu'il utilise pour regrouper les composants que
vous intégrez — et votre premier `vark dev` ou `vark build` la met en place
automatiquement dans le `.aardvark-cache/` du projet (Node.js est le seul
prérequis). Un dossier que vous n'avez pas créé avec `vark new`, et qui ne contient
que `content/`, reçoit la même chaîne d'outils et le même thème. Avant d'y installer
un paquet, copiez-y le `package.json` qu'écrit `vark new` : sans lui, l'installation
laisse de côté les paquets du thème.
Ne lancez `npm install` vous-même que si vous ajoutez des paquets
qu'aardvark n'embarque pas — un `node_modules` à vous prend toujours le pas — et
définissez `AARDVARK_NO_AUTO_NPM` si vous ne voulez jamais qu'aardvark lance npm
à votre place.

### 3. Développer avec le rechargement automatique

```bash
vark dev --port 8000
```

`vark dev` compile le site, le sert sur `http://127.0.0.1:8000`, ouvre cette URL
dans votre navigateur, surveille vos fichiers sources et recharge le navigateur
à chaque modification. Ajoutez `--no-open` si vous préférez ouvrir vous-même
l'onglet.

Dans un terminal, `vark dev` affiche un tableau de bord en direct sur l'écran
alternatif : son journal disparaît quand vous quittez. Ajoutez `--log-file dev.log`
pour en conserver une copie en texte brut, ou `--plain` pour une sortie classique
ligne par ligne.

### 4. Compiler pour la production

```bash
vark build      # génère le HTML statique dans ./build
```

Un lien vers une page ou une image locale qui n'existe pas — dans n'importe quelle
langue — fait échouer la compilation ; un lien vers une `#ancre` manquante sur une
page qui existe ne produit qu'un avertissement (définissez
`links: {strictAnchors: true}` dans `aardvark.config.yaml` pour échouer aussi dans
ce cas). Un nom de composant inconnu ne fait jamais échouer la compilation : il est
rendu sous forme de commentaire HTML et signalé par un avertissement.

### Créer votre première page

Une page aardvark est un fichier Markdown avec un frontmatter YAML facultatif.
La logique est du véritable Python placé dans des balises
`{% raw %}{% %}{% endraw %}` :

{% raw %}
```aardvark
---
title: Bonjour
---

# Bonjour

Ce site propose {% len(components) %} composants Mantine.

{% component('Button', children='Cliquez ici', color='blue') %}
```
{% endraw %}

Voilà ! Poursuivez avec la documentation sur la
[structure du projet](/getting-started/project-structure/) ou passez directement
aux [templates et données](/authoring/templating/).
