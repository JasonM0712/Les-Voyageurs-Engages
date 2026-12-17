# Les Voyageurs Engagés : site vitrine (projet de partiels B2)

Site statique en **HTML / CSS / JavaScript**, sans framework, fidèle à la maquette Figma du groupe.
Entreprise fictive, projet étudiant MyDigitalSchool 2026.

## Lancer le site

- **En local** : ouvrir `index.html` dans le navigateur (ou l'extension *Live Server* de VS Code).
- **En ligne** : GitHub → *Settings* → *Pages* → *Deploy from a branch* → branche `master`, dossier `/ (root)`.

## Identifiants de connexion

> ⚠ Site de démonstration (projet d'école, jamais mis en ligne) : ces identifiants sont volontairement publics.

| Accès | Page | E-mail | Mot de passe |
|---|---|---|---|
| **Voyageur (démo)** | `pages/connexion.html` | `camille@exemple.fr` | `Voyage2026` |
| **Admin** | `pages/admin-connexion.html` | `admin@voyageurs-engages.fr` | `Admin2026` |

- **Camille Martin** (compte démo) a déjà un voyage à venir (Trek au Pérou), un voyage passé (Immersion au Maroc) et 3 favoris.
- **Créer un autre compte** : `pages/inscription.html` (mot de passe : 8 caractères minimum, dont un chiffre). Un nouveau compte commence vide.
- **Pages protégées** : `espace-client.html` renvoie vers la connexion voyageur, les 5 pages `admin-…` renvoient vers la connexion admin.
- **Réserver** : bouton « Réserver ce voyage » de la page Trek au Pérou (ou `pages/reservation.html?voyage=…` pour un autre voyage : `trek-nepal`, `immersion-maroc`, `safari-tanzanie`, `vietnam`, `lacs-slovenes`, `costa-rica`, `villages-laos`). Il faut être connecté ; la réservation apparaît ensuite dans *Mon espace* et dans *Admin → Clients*.
- **Accès rapides** : icône « utilisateur » de l'en-tête → connexion voyageur ; admin : `pages/admin-connexion.html`.
- **Remettre à zéro** (comptes, mot de passe changé, avis, quiz…) : `F12` → onglet *Application* → *Local Storage* → clic droit → *Clear*.

Les comptes sont gardés dans le navigateur (`localStorage`) : un compte créé sur un ordinateur n'existe pas sur un autre. Les mots de passe sont en clair : c'est une maquette. Sur un vrai site, la connexion passerait par un serveur, avec des mots de passe chiffrés.

## Architecture

```
Les-Voyageurs-Engages/
├── index.html                  Page d'accueil (avis des voyageurs + newsletter)
├── pages/
│   ├── destinations.html       Destinations (filtre par continent + recherche)
│   ├── voyages.html            Nos voyages (filtres par type)
│   ├── voyage-trek-perou.html  Page exemple d'un voyage (à dupliquer pour les autres)
│   ├── engagements.html        Nos engagements (blocs dépliants)
│   ├── a-propos.html           Histoire, chiffres, équipe, partenaires
│   ├── blog.html               Articles (filtres par catégorie)
│   ├── contact.html            Formulaire de contact + coordonnées
│   ├── connexion.html          Connexion voyageur
│   ├── inscription.html        Création de compte voyageur
│   ├── espace-client.html      Mon espace voyageur (onglets, profil du compte connecté)
│   ├── admin-connexion.html    Connexion admin
│   ├── reservation.html        Réservation d'un voyage (?voyage=trek-perou)
│   ├── apres-voyage.html       Après voyage (impact, quiz « Prochaine envie », parrainage)
│   ├── admin-accueil.html      Admin : vue d'ensemble (objectif de réachat, raccourcis, activités)
│   ├── admin.html              Admin : tableau de bord du quiz « Prochaine envie »
│   ├── admin-avis.html         Admin : avis voyageurs (notes, modération)
│   ├── admin-newsletter.html   Admin : newsletter (inscriptions, envies, sources)
│   ├── admin-clients.html      Admin : clients (annexes A et B, messages, favoris, comptes)
│   └── confidentialite.html    RGPD, mentions légales, conditions de vente
└── assets/
    ├── css/
    │   ├── main.css            Seul fichier lié dans le HTML : importe tous les autres
    │   ├── base/               variables (charte), reset, typographie, mise en page
    │   ├── composants/         boutons, bandeau, cartes, filtres, formulaires, avis
    │   ├── layout/             en-tête et pied de page
    │   └── pages/              un fichier par page
    ├── js/
    │   ├── menu.js             Menu burger (mobile)
    │   ├── formulaire.js       Vérification des formulaires (contact, newsletter)
    │   ├── filtres.js          Filtres et recherche (destinations, voyages, blog)
    │   ├── onglets.js          Onglets de Mon espace
    │   ├── compte.js           Inscription, connexion, profil, pages protégées (chargé sans defer)
│   ├── favoris.js          Bouton « Ajouter aux favoris » (lié au compte connecté)
│   ├── reservation.js      Réservation : départ, voyageurs, prix, ajout au compte
    │   ├── avis.js             Avis de l'accueil : photos (carrousel), note, commentaire
    │   ├── quiz-donnees.js     Questions et profils du quiz (partagés quiz / admin)
    │   ├── admin-donnees.js    Chiffres fictifs du tableau de bord
    │   ├── admin.js            Admin quiz : période, graphiques, export CSV
    │   └── admin-pages.js      Admin : vue d'ensemble, avis, newsletter, clients
    └── img/
        ├── logo.svg            Logo blanc (sur fond vert) / logo-vert.svg (sur fond clair)
        ├── favicon.svg
        ├── icones/             Icônes SVG (traits vert foncé)
        └── photos/             Photos du site (choisies par le groupe)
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

## Changer une photo

Il suffit de mettre une nouvelle photo **avec le même nom** dans `assets/img/photos/` : aucun HTML à modifier.
Conseil : format paysage, 1 200 px de large pour les cartes, 1 920 px pour les bandeaux.

## Limites du prototype

- Comptes, avis, quiz et inscriptions sont gardés dans le navigateur (`localStorage`), pas sur un serveur.
- Les formulaires ne s'envoient pas : ils vérifient les champs puis affichent un message. Dans la vraie version, ils seraient reliés à **Brevo**, le CRM de l'agence.
- Toutes les fiches voyage mènent à la page exemple « Trek au Pérou ».
- Les chiffres marqués « hypothèse » sont inventés (consigne du sujet).
