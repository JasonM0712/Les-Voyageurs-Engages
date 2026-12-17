/* =========================================================
   DONNÉES DU QUIZ « PROCHAINE ENVIE » (page Après voyage)
   Ce fichier est partagé :
   - par le quiz de la page Après voyage (questions et profils),
   - par le tableau de bord admin (noms des réponses et des profils).
   Modifier une question ici la modifie aux deux endroits.

   - Les réponses avec un « profil » servent à calculer le profil final.
   - La question de type "destination" ne compte pas pour le profil
     (profil: null) : elle sert au camembert de l'admin.
   - Une réponse avec « libre: true » affiche un champ texte
     pour que le voyageur écrive sa propre destination.
   ========================================================= */

const QUIZ_QUESTIONS = [
  {
    question: "Pendant ce voyage, quel moment vous a le plus marqué ?",
    reponses: [
      { texte: "Un repas chez l'habitant", profil: "racines" },
      { texte: "Une randonnée loin de tout", profil: "nature" },
      { texte: "Un atelier avec un artisan", profil: "savoirfaire" }
    ]
  },
  {
    question: "Pour votre prochain voyage, vous rêvez plutôt de…",
    reponses: [
      { texte: "Prendre le temps, au même endroit", profil: "racines" },
      { texte: "Bouger, marcher, respirer", profil: "nature" },
      { texte: "Apprendre un savoir-faire", profil: "savoirfaire" }
    ]
  },
  {
    question: "Comment aimeriez-vous partir ?",
    reponses: [
      { texte: "Un séjour long et tranquille", profil: "racines" },
      { texte: "En petit groupe, avec un guide", profil: "nature" },
      { texte: "Avec des ateliers dans un village", profil: "savoirfaire" }
    ]
  },
  {
    type: "destination",
    question: "Avez-vous déjà une idée pour votre prochaine destination ?",
    reponses: [
      { texte: "L'Europe, en train", profil: null },
      { texte: "L'Amérique latine", profil: null },
      { texte: "L'Asie", profil: null },
      { texte: "L'Afrique", profil: null },
      { texte: "Pas encore d'idée", profil: null },
      { texte: "Une autre destination (à écrire)", profil: null, libre: true }
    ]
  }
];

const QUIZ_PROFILS = {
  nature: {
    nom: "L'explorateur doux",
    description: "Vous cherchez les grands espaces, à votre rythme et sans laisser de trace.",
    idee: "Une semaine de randonnée en petit groupe dans les Pyrénées aragonaises, accès en train."
  },
  racines: {
    nom: "Le voyageur racines",
    description: "Vous aimez vous poser et vivre au rythme des gens d'ici.",
    idee: "10 jours chez l'habitant dans les Pouilles (Italie), accès en train de nuit."
  },
  savoirfaire: {
    nom: "Le curieux des savoir-faire",
    description: "Vous voyagez pour apprendre : poterie, cuisine, tissage…",
    idee: "Séjour ateliers chez des artisans de l'Alentejo (Portugal), en train via Madrid."
  }
};

/* Clé utilisée pour garder les résultats du quiz dans le navigateur
   (le quiz les enregistre, le tableau de bord admin les lit). */
const QUIZ_CLE_STOCKAGE = "quiz-resultats";
