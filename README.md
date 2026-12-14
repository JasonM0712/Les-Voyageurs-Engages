# Les Voyageurs Engagés : site vitrine (projet de partiels B2)

Site statique en **HTML / CSS / JavaScript**, sans framework, fidèle à la maquette Figma du groupe.
Entreprise fictive, projet étudiant MyDigitalSchool 2026.

## Lancer le site

- **En local** : ouvrir `index.html` dans le navigateur (ou l'extension *Live Server* de VS Code).
- **En ligne** : GitHub → *Settings* → *Pages* → *Deploy from a branch* → branche `master`, dossier `/ (root)`.

## Architecture

```
Les-Voyageurs-Engages/
├── index.html                  Page d'accueil
├── pages/
│   ├── destinations.html       Destinations (filtre par continent + recherche)
│   ├── voyages.html            Nos voyages (filtres par type)
│   ├── voyage-trek-perou.html  Page exemple d'un voyage (à dupliquer pour les autres)
│   ├── engagements.html        Nos engagements (blocs dépliants)
│   ├── a-propos.html           Histoire, chiffres, équipe, partenaires
│   ├── blog.html               Articles (filtres par catégorie)
│   ├── contact.html            Formulaire de contact + coordonnées
│   ├── espace-client.html      Mon espace voyageur (onglets)
│   └── confidentialite.html    RGPD, mentions légales, conditions de vente
└── assets/
    ├── css/
    │   ├── main.css            Seul fichier lié dans le HTML : importe tous les autres
    │   ├── base/               variables (charte), reset, typographie, mise en page
    │   ├── composants/         boutons, bandeau, cartes, filtres, formulaires
    │   ├── layout/             en-tête et pied de page
    │   └── pages/              un fichier par page
    ├── js/
    │   ├── menu.js             Menu burger (mobile)
    │   ├── formulaire.js       Vérification des formulaires (contact, newsletter, espace)
    │   ├── filtres.js          Filtres et recherche (destinations, voyages, blog)
    │   ├── onglets.js          Onglets de Mon espace
    │   └── favoris.js          Bouton « Ajouter aux favoris »
    └── img/
        ├── logo.svg            Logo blanc (sur fond vert) / logo-vert.svg (sur fond clair)
        ├── favicon.svg
        ├── icones/             Icônes SVG (traits vert foncé)
        └── photos/             Photos provisoires à remplacer
```

## Charte graphique

Tout est dans `assets/css/base/variables.css` : changer une couleur là-bas la change sur tout le site.

| Variable       | Couleur   |
|----------------|-----------|
| `--vert-fonce` | `#214417` |
| `--vert`       | `#4F7B52` |
| `--jaune`      | `#D6D85A` |
| `--orange`     | `#EB6C2D` |
| `--bleu`       | `#CFE6F6` |
| `--beige`      | `#F7E7DB` |

Polices : **Bowlby One** (titres H1–H2), **Roboto** (textes), chargées depuis Google Fonts.

## Comment sont nommées les classes CSS

Les classes sont en français et suivent la méthode **BEM** :

- `.bloc` : un composant (ex. `.carte`, `.entete`, `.bandeau`)
- `.bloc__element` : une partie du composant (ex. `.carte__titre`, `.carte__image`)
- `.bloc--variante` : une version différente (ex. `.bouton--vert`, `.bouton--contour`)

Exemple : `<a class="bouton bouton--vert">` = un bouton, dans sa version verte.

Les comportements JavaScript passent par des attributs `data-…` (ex. `data-filtre`, `data-formulaire`), pas par les classes : on peut renommer une classe CSS sans casser le JavaScript.

## Remplacer les photos

Chaque photo provisoire affiche son nom de fichier (ex. « Photo à remplacer : perou.jpg »).
Il suffit de mettre une vraie photo **avec le même nom** dans `assets/img/photos/` : aucun HTML à modifier.
Conseil : photos libres de droits (Unsplash, Pexels), au format paysage, moins de 300 Ko.

## Limites du prototype

- Les formulaires ne s'envoient pas : ils vérifient les champs puis affichent un message. Dans la vraie version, ils seraient reliés à **Brevo**, le CRM de l'agence.
- Toutes les fiches voyage mènent à la page exemple « Trek au Pérou ».
- Les chiffres marqués « hypothèse » sont inventés (consigne du sujet).
