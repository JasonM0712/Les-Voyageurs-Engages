/* =========================================================
   DONNÉES DU TABLEAU DE BORD ADMIN (fictives, hypothèses)
   Une entrée par période : "7", "30" et "365" jours.
   Dans la vraie version, ces chiffres viendraient du serveur
   (chaque quiz terminé y serait enregistré).

   Règles de cohérence (à garder si tu changes les chiffres) :
   - nature + racines + savoirfaire = quizTermines
   - chaque ligne de "questions" a pour total quizTermines
     (la 4e ligne = question « prochaine destination », utilisée par le camembert)
   - le total de "libres" = la dernière valeur de la 4e ligne
     (« Une autre destination » : ce que les voyageurs ont écrit)
   - les colonnes de "segments" ont pour totaux les profils
   ========================================================= */

const ADMIN_DONNEES = {
  "7": {
    libelle: "7 derniers jours",
    quizTermines: 96,
    evolution: "+9 % vs semaine précédente",
    completion: 76,
    inscrits: 35,
    clics: 29,
    profils: { nature: 45, racines: 30, savoirfaire: 21 },
    // Une ligne par question, dans l'ordre des réponses de quiz-donnees.js
    questions: [[31, 41, 24], [28, 45, 23], [32, 42, 22], [33, 18, 16, 9, 13, 7]],
    libres: { "Japon": 2, "Islande": 2, "Écosse": 1, "Norvège": 1, "Canada": 1 },
    types: { "Trek & Randonnée": 37, "Immersion & Rencontres": 28, "En groupe": 18, "Sur mesure": 13 },
    destinations: { "Europe en train": 43, "Amérique latine": 22, "Asie": 21, "Afrique": 14 },
    segments: [
      { nom: "Couples 30-45 ans", nature: 17, racines: 9, savoirfaire: 6 },
      { nom: "Familles avec enfants", nature: 7, racines: 10, savoirfaire: 5 },
      { nom: "Seniors actifs 60 ans et +", nature: 8, racines: 7, savoirfaire: 5 },
      { nom: "Jeunes actifs 25-35 ans", nature: 10, racines: 2, savoirfaire: 3 },
      { nom: "Voyageurs solo", nature: 3, racines: 2, savoirfaire: 2 }
    ]
  },
  "30": {
    libelle: "30 derniers jours",
    quizTermines: 412,
    evolution: "+18 % vs mois précédent",
    completion: 78,
    inscrits: 156,
    clics: 129,
    profils: { nature: 190, racines: 128, savoirfaire: 94 },
    questions: [[131, 176, 105], [122, 193, 97], [134, 181, 97], [140, 78, 70, 39, 58, 27]],
    libres: { "Japon": 7, "Islande": 6, "Écosse": 5, "Norvège": 4, "Canada": 3, "Géorgie": 2 },
    types: { "Trek & Randonnée": 156, "Immersion & Rencontres": 121, "En groupe": 79, "Sur mesure": 56 },
    destinations: { "Europe en train": 41, "Amérique latine": 24, "Asie": 21, "Afrique": 14 },
    segments: [
      { nom: "Couples 30-45 ans", nature: 71, racines: 38, savoirfaire: 25 },
      { nom: "Familles avec enfants", nature: 29, racines: 41, savoirfaire: 23 },
      { nom: "Seniors actifs 60 ans et +", nature: 33, racines: 31, savoirfaire: 22 },
      { nom: "Jeunes actifs 25-35 ans", nature: 42, racines: 9, savoirfaire: 16 },
      { nom: "Voyageurs solo", nature: 15, racines: 9, savoirfaire: 8 }
    ]
  },
  "365": {
    libelle: "12 derniers mois",
    quizTermines: 3874,
    evolution: "+41 % vs année précédente",
    completion: 74,
    inscrits: 1395,
    clics: 1162,
    profils: { nature: 1705, racines: 1240, savoirfaire: 929 },
    questions: [[1201, 1665, 1008], [1162, 1782, 930], [1240, 1704, 930], [1290, 775, 740, 440, 400, 229]],
    libres: { "Japon": 58, "Islande": 47, "Écosse": 39, "Norvège": 33, "Canada": 29, "Géorgie": 23 },
    types: { "Trek & Randonnée": 1420, "Immersion & Rencontres": 1130, "En groupe": 760, "Sur mesure": 540 },
    destinations: { "Europe en train": 38, "Amérique latine": 26, "Asie": 22, "Afrique": 14 },
    segments: [
      { nom: "Couples 30-45 ans", nature: 640, racines: 375, savoirfaire: 245 },
      { nom: "Familles avec enfants", nature: 265, racines: 390, savoirfaire: 220 },
      { nom: "Seniors actifs 60 ans et +", nature: 300, racines: 300, savoirfaire: 210 },
      { nom: "Jeunes actifs 25-35 ans", nature: 360, racines: 95, savoirfaire: 160 },
      { nom: "Voyageurs solo", nature: 140, racines: 80, savoirfaire: 94 }
    ]
  }
};

/* =========================================================
   AVIS D'EXEMPLE (les mêmes que sur la page d'accueil)
   Les avis publiés par les visiteurs s'y ajoutent (localStorage).
   ========================================================= */
const ADMIN_AVIS_EXEMPLES = [
  { prenom: "Camille", voyage: "Trek au Pérou", date: "octobre 2026", note: 5, photos: 3, commentaire: "Les nuits chez l'habitant dans la Vallée sacrée resteront notre plus beau souvenir." },
  { prenom: "Thomas", voyage: "Immersion au Maroc", date: "septembre 2026", note: 4, photos: 2, commentaire: "Trois jours dans un village du Haut Atlas et des repas partagés incroyables." },
  { prenom: "Nadia", voyage: "Randonnée des lacs slovènes", date: "août 2026", note: 5, photos: 2, commentaire: "Tout en train depuis Lyon : facile, et tellement plus agréable que l'avion." },
  { prenom: "Marc et Julie", voyage: "Le Vietnam au fil de l'eau", date: "juillet 2026", note: 4, photos: 1, commentaire: "Itinéraire très bien pensé. La préparation avant le départ pourrait être plus détaillée." },
  { prenom: "Élise", voyage: "Safari en Tanzanie", date: "juin 2026", note: 5, photos: 2, commentaire: "Un safari loin des foules, avec un guide masaï passionné." },
  { prenom: "Hugo", voyage: "Villages du Laos", date: "mai 2026", note: 4, photos: 0, commentaire: "Un rythme lent qui fait du bien. Les ateliers avec les artisans étaient le meilleur moment." }
];

/* =========================================================
   NEWSLETTER (annexe E du sujet + hypothèses)
   Les inscriptions faites sur ce navigateur s'y ajoutent.
   ========================================================= */
const ADMIN_NEWSLETTER = {
  contacts: 48000,            // annexe E : contacts dans la base e-mail
  ouverture: 19,              // annexe E : taux d'ouverture actuel (%)
  clic: 1.4,                  // annexe E : taux de clic actuel (%)
  desabonnement: 0.6,         // annexe E : taux de désabonnement (%)
  objectifOuverture: 30,      // hypothèse : objectif avec des envois personnalisés
  nouveaux30j: 312,           // hypothèse : inscriptions via le site sur 30 jours
  sources: { "Accueil (bloc newsletter)": 168, "Pied de page": 97, "Quiz Après voyage": 47 },
  envies: { "Trek & Randonnée": 141, "Immersion & Rencontres": 112, "En groupe": 64, "Sur mesure": 49 }
};

/* =========================================================
   CLIENTS (annexes A et B du sujet : données fournies)
   ========================================================= */
const ADMIN_CLIENTS = {
  actifs: 11800,              // annexe A : clients ayant voyagé depuis 2023
  dossiers2025: 4500,         // annexe A
  panierMoyen: 3490,          // annexe A (€ par dossier)
  partExistants: 19,          // annexe A : part des dossiers vendus à des clients existants (%)
  reachat: 25,                // annexe A : taux de réachat à 3 ans (%)
  objectifReachat: 35,        // objectif fin 2029
  segments: [
    { nom: "Couples 30-45 ans", part: 32, panier: 3400, reachat: 27, nps: 52 },
    { nom: "Familles avec enfants", part: 24, panier: 4600, reachat: 22, nps: 41 },
    { nom: "Seniors actifs 60 ans et +", part: 20, panier: 3900, reachat: 34, nps: 61 },
    { nom: "Jeunes actifs 25-35 ans", part: 16, panier: 2100, reachat: 15, nps: 38 },
    { nom: "Voyageurs solo", part: 8, panier: 2300, reachat: 20, nps: 47 }
  ]
};
