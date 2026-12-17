/* =========================================================
   TABLEAU DE BORD ADMIN : résultats du quiz « Prochaine envie »

   Le HTML (pages/admin.html) contient des zones vides repérées
   par des attributs data-… ; ce script les remplit à partir de :
   - admin-donnees.js  → chiffres fictifs par période
   - quiz-donnees.js   → textes des questions, réponses et profils
   - localStorage      → les quiz faits sur ce navigateur (s'il y en a),
                         ajoutés aux chiffres pour montrer le lien avec le quiz.

   Fonctions : choix de la période (7 j / 30 j / 12 mois)
   et export CSV (ouvrable dans Excel).
   ========================================================= */

(function () {
  const page = document.querySelector("[data-admin]");
  if (!page) return;

  const ORDRE_PROFILS = ["nature", "racines", "savoirfaire"];
  const COULEURS = { nature: "var(--vert-fonce)", racines: "var(--vert)", savoirfaire: "var(--orange)" };
  const COULEURS_COLONNES = ["var(--jaune)", "var(--bleu)", "var(--beige)", "var(--orange)"];
  // Couleurs des parts du camembert (une par réponse)
  const COULEURS_CAMEMBERT = ["#214417", "#4F7B52", "#D6D85A", "#EB6C2D", "#CFE6F6", "#C9A27E"];

  let periode = "30";

  /* ---------- Choix de la période ---------- */
  const boutonsPeriode = page.querySelectorAll("[data-periode]");
  boutonsPeriode.forEach(function (bouton) {
    bouton.addEventListener("click", function () {
      periode = bouton.dataset.periode;
      boutonsPeriode.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === bouton));
      });
      afficher();
    });
  });

  /* ---------- Export CSV ---------- */
  page.querySelector("[data-export]").addEventListener("click", exporterCSV);

  afficher();

  /* =========================================================
     AFFICHAGE
     ========================================================= */
  function afficher() {
    const d = donneesAvecQuizLocaux(periode);

    // Chiffres clés
    texte("[data-kpi='quizTermines']", nombre(d.quizTermines));
    texte("[data-kpi='evolution']", d.evolution);
    texte("[data-kpi='completion']", d.completion + " %");
    texte("[data-kpi='inscrits']", nombre(d.inscrits));
    texte("[data-kpi='inscritsPart']", pourcent(d.inscrits, d.quizTermines) + " % des répondants");
    texte("[data-kpi='clics']", nombre(d.clics));
    texte("[data-kpi='clicsPart']", pourcent(d.clics, d.quizTermines) + " % des répondants");
    texte("[data-nombre-reponses]", nombre(d.quizTermines) + " réponses · " + d.libelle);

    // Note sur les quiz faits dans ce navigateur
    const note = page.querySelector("[data-quiz-locaux]");
    note.hidden = d.locaux === 0;
    note.textContent = `Dont ${d.locaux} quiz fait${d.locaux > 1 ? "s" : ""} sur ce navigateur (page Après voyage).`;

    afficherProfils(d);
    afficherColonnes(d.types);
    afficherDestinations(d.destinations);
    afficherAction(d);
    afficherCamembert(d);
    afficherQuestions(d);
    afficherSegments(d.segments);
  }

  /* Barres horizontales des profils */
  function afficherProfils(d) {
    const zone = page.querySelector("[data-profils]");
    zone.innerHTML = "";
    ORDRE_PROFILS.forEach(function (cle) {
      const valeur = d.profils[cle];
      zone.append(creerBarre(
        QUIZ_PROFILS[cle].nom,
        `${nombre(valeur)} · ${pourcent(valeur, d.quizTermines)} %`,
        pourcent(valeur, d.quizTermines),
        COULEURS[cle],
        "barre--epaisse"
      ));
    });
  }

  /* Colonnes verticales des types de voyage */
  function afficherColonnes(types) {
    const zone = page.querySelector("[data-types]");
    zone.innerHTML = "";
    const max = Math.max.apply(null, Object.values(types));
    Object.keys(types).forEach(function (nom, index) {
      const colonne = document.createElement("li");
      colonne.className = "colonne";

      const valeur = document.createElement("span");
      valeur.className = "colonne__valeur";
      valeur.textContent = nombre(types[nom]);

      const barre = document.createElement("span");
      barre.className = "colonne__barre";
      barre.style.height = Math.round((types[nom] / max) * 100) + "%";
      barre.style.backgroundColor = COULEURS_COLONNES[index % COULEURS_COLONNES.length];

      const label = document.createElement("span");
      label.className = "colonne__label";
      label.textContent = nom;

      colonne.append(valeur, barre, label);
      zone.append(colonne);
    });
  }

  /* Barres des destinations (déjà en %) */
  function afficherDestinations(destinations) {
    const zone = page.querySelector("[data-destinations]");
    zone.innerHTML = "";
    const max = Math.max.apply(null, Object.values(destinations));
    Object.keys(destinations).forEach(function (nom) {
      zone.append(creerBarre(nom, destinations[nom] + " %", Math.round(destinations[nom] / max * 100), "var(--vert)", ""));
    });
  }

  /* Encadré « Action suggérée » : profil le plus fréquent */
  function afficherAction(d) {
    const premier = ORDRE_PROFILS.slice().sort(function (a, b) { return d.profils[b] - d.profils[a]; })[0];
    const destination = Object.keys(d.destinations).sort(function (a, b) { return d.destinations[b] - d.destinations[a]; })[0];
    texte("[data-action-titre]", `${nombre(d.profils[premier])} « ${QUIZ_PROFILS[premier].nom.replace(/^L[e']\s?/, "")} » attendent une idée de voyage`);
    texte("[data-action-texte]", `C'est le profil le plus fréquent (${d.libelle.toLowerCase()}) et « ${destination} » est la destination la plus demandée. Envoyez-leur une campagne Brevo ciblée.`);
  }

  /* Une carte par question du quiz */
  function afficherQuestions(d) {
    const zone = page.querySelector("[data-questions]");
    zone.innerHTML = "";
    QUIZ_QUESTIONS.forEach(function (q, i) {
      const carte = document.createElement("li");
      carte.className = "question-carte";

      const numero = document.createElement("p");
      numero.className = "question-carte__numero";
      numero.textContent = "Question " + (i + 1);

      const titre = document.createElement("p");
      titre.className = "question-carte__titre";
      titre.textContent = q.question;

      carte.append(numero, titre);
      q.reponses.forEach(function (reponse, j) {
        const valeur = d.questions[i][j];
        const part = pourcent(valeur, d.quizTermines);
        const couleur = COULEURS[reponse.profil] || COULEURS_CAMEMBERT[j % COULEURS_CAMEMBERT.length];
        carte.append(creerBarre(reponse.texte, part + " %", part, couleur, ""));
      });
      zone.append(carte);
    });
  }

  /* Camembert : réponses à la question « prochaine destination »
     On dessine les parts avec un conic-gradient CSS :
     conic-gradient(couleur1 0% 36%, couleur2 36% 56%, …) */
  function afficherCamembert(d) {
    const indexQuestion = QUIZ_QUESTIONS.findIndex(function (q) { return q.type === "destination"; });
    if (indexQuestion === -1) return;

    const question = QUIZ_QUESTIONS[indexQuestion];
    const valeurs = d.questions[indexQuestion];
    const total = valeurs.reduce(function (a, b) { return a + b; }, 0);

    let debut = 0;
    const parts = [];
    const legende = page.querySelector("[data-camembert-legende]");
    legende.innerHTML = "";

    question.reponses.forEach(function (reponse, j) {
      const couleur = COULEURS_CAMEMBERT[j % COULEURS_CAMEMBERT.length];
      const pourcentage = total ? valeurs[j] / total * 100 : 0;
      parts.push(`${couleur} ${debut}% ${debut + pourcentage}%`);
      debut += pourcentage;

      // Ligne de légende : pastille de couleur + réponse + chiffres
      const ligne = document.createElement("li");
      ligne.className = "camembert__ligne";
      const pastille = document.createElement("span");
      pastille.className = "camembert__pastille";
      pastille.style.backgroundColor = couleur;
      const nom = document.createElement("span");
      nom.textContent = reponse.texte;
      const chiffre = document.createElement("strong");
      chiffre.textContent = `${Math.round(pourcentage)} % · ${nombre(valeurs[j])}`;
      ligne.append(pastille, nom, chiffre);
      legende.append(ligne);
    });

    const disque = page.querySelector("[data-camembert]");
    disque.style.background = `conic-gradient(${parts.join(", ")})`;
    // Texte lu par les lecteurs d'écran (le dessin seul ne se lit pas)
    disque.setAttribute("aria-label", question.reponses.map(function (r, j) {
      return `${r.texte} : ${total ? Math.round(valeurs[j] / total * 100) : 0} %`;
    }).join(", "));
    texte("[data-camembert-total]", nombre(total) + " réponses");

    afficherLibres(d.libres || {});
  }

  /* Destinations écrites par les voyageurs (réponse « Une autre destination »),
     de la plus citée à la moins citée */
  function afficherLibres(libres) {
    const liste = page.querySelector("[data-libres]");
    liste.innerHTML = "";
    const noms = Object.keys(libres).sort(function (a, b) { return libres[b] - libres[a]; });
    const max = noms.length ? libres[noms[0]] : 0;

    noms.forEach(function (nom) {
      liste.append(creerBarre(nom, nombre(libres[nom]) + " fois", Math.round(libres[nom] / max * 100), "#C9A27E", ""));
    });
    page.querySelector("[data-libres-vide]").hidden = noms.length > 0;
  }

  /* Tableau des profils par segment */
  function afficherSegments(segments) {
    const corps = page.querySelector("[data-segments]");
    corps.innerHTML = "";
    const totaux = { nature: 0, racines: 0, savoirfaire: 0 };

    segments.forEach(function (segment) {
      const ligne = document.createElement("tr");

      const nom = document.createElement("th");
      nom.scope = "row";
      nom.textContent = segment.nom;
      ligne.append(nom);

      ORDRE_PROFILS.forEach(function (cle) {
        totaux[cle] += segment[cle];
        const cellule = document.createElement("td");
        cellule.className = "tableau__nombre";
        cellule.textContent = nombre(segment[cle]);
        ligne.append(cellule);
      });

      const dominant = ORDRE_PROFILS.slice().sort(function (a, b) { return segment[b] - segment[a]; })[0];
      const cellule = document.createElement("td");
      const pastille = document.createElement("span");
      pastille.className = "pastille pastille--" + dominant;
      pastille.textContent = QUIZ_PROFILS[dominant].nom;
      cellule.append(pastille);
      ligne.append(cellule);

      corps.append(ligne);
    });

    ORDRE_PROFILS.forEach(function (cle) {
      texte(`[data-total='${cle}']`, nombre(totaux[cle]));
    });
  }

  /* =========================================================
     DONNÉES
     ========================================================= */

  /* Copie les données de la période et y ajoute les quiz faits
     sur ce navigateur (enregistrés par le quiz dans localStorage) */
  function donneesAvecQuizLocaux(cle) {
    const d = JSON.parse(JSON.stringify(ADMIN_DONNEES[cle]));
    const locaux = lireQuizLocaux();

    locaux.forEach(function (resultat) {
      if (!d.profils.hasOwnProperty(resultat.profil)) return;
      d.quizTermines++;
      d.profils[resultat.profil]++;
      (resultat.reponses || []).forEach(function (indexReponse, indexQuestion) {
        if (d.questions[indexQuestion] && d.questions[indexQuestion][indexReponse] !== undefined) {
          d.questions[indexQuestion][indexReponse]++;
        }
      });

      // Destination écrite : on la range avec les autres (même orthographe = même ligne)
      if (resultat.destinationLibre) {
        d.libres = d.libres || {};
        const nom = nomPropre(resultat.destinationLibre);
        const existant = Object.keys(d.libres).find(function (n) { return simplifier(n) === simplifier(nom); });
        d.libres[existant || nom] = (d.libres[existant || nom] || 0) + 1;
      }
    });

    d.locaux = locaux.length;
    return d;
  }

  function lireQuizLocaux() {
    try { return JSON.parse(localStorage.getItem(QUIZ_CLE_STOCKAGE)) || []; }
    catch (erreur) { return []; }
  }

  /* =========================================================
     EXPORT CSV (séparateur « ; » pour Excel en français)
     ========================================================= */
  function exporterCSV() {
    const d = donneesAvecQuizLocaux(periode);
    const lignes = [["Quiz « Prochaine envie »", d.libelle], []];

    lignes.push(["Profil", "Nombre", "Part (%)"]);
    ORDRE_PROFILS.forEach(function (cle) {
      lignes.push([QUIZ_PROFILS[cle].nom, d.profils[cle], pourcent(d.profils[cle], d.quizTermines)]);
    });

    lignes.push([], ["Question", "Réponse", "Nombre"]);
    QUIZ_QUESTIONS.forEach(function (q, i) {
      q.reponses.forEach(function (reponse, j) {
        lignes.push([q.question, reponse.texte, d.questions[i][j]]);
      });
    });

    lignes.push([], ["Destination écrite", "Nombre"]);
    Object.keys(d.libres || {}).forEach(function (nom) {
      lignes.push([nom, d.libres[nom]]);
    });

    lignes.push([], ["Segment"].concat(ORDRE_PROFILS.map(function (cle) { return QUIZ_PROFILS[cle].nom; })));
    d.segments.forEach(function (s) {
      lignes.push([s.nom, s.nature, s.racines, s.savoirfaire]);
    });

    const csv = lignes.map(function (ligne) {
      return ligne.map(function (cellule) {
        return '"' + String(cellule).replace(/"/g, '""') + '"';
      }).join(";");
    }).join("\r\n");

    // ﻿ : indique à Excel que le fichier est en UTF-8 (accents)
    const fichier = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const lien = document.createElement("a");
    lien.href = URL.createObjectURL(fichier);
    lien.download = `quiz-prochaine-envie-${periode}-jours.csv`;
    document.body.append(lien);
    lien.click();
    lien.remove();
    URL.revokeObjectURL(lien.href);
  }

  /* =========================================================
     PETITES FONCTIONS UTILES
     ========================================================= */

  /* Crée une barre horizontale : libellé + valeur, puis la barre */
  function creerBarre(libelle, valeur, largeur, couleur, variante) {
    const bloc = document.createElement("div");
    bloc.className = "barre " + variante;

    const haut = document.createElement("div");
    haut.className = "barre__haut";
    const nom = document.createElement("span");
    nom.textContent = libelle;
    const chiffre = document.createElement("strong");
    chiffre.textContent = valeur;
    haut.append(nom, chiffre);

    const piste = document.createElement("div");
    piste.className = "barre__piste";
    const remplie = document.createElement("div");
    remplie.className = "barre__remplie";
    remplie.style.width = largeur + "%";
    remplie.style.backgroundColor = couleur;
    piste.append(remplie);

    bloc.append(haut, piste);
    return bloc;
  }

  /* « japon » → « Japon » */
  function nomPropre(mot) {
    const propre = mot.trim();
    return propre.charAt(0).toUpperCase() + propre.slice(1);
  }

  /* Pour comparer sans tenir compte des majuscules ni des accents */
  function simplifier(mot) {
    return mot.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  }

  function texte(selecteur, valeur) {
    const element = page.querySelector(selecteur);
    if (element) element.textContent = valeur;
  }

  function pourcent(partie, total) {
    return total ? Math.round((partie / total) * 100) : 0;
  }

  /* 3874 → « 3 874 » */
  function nombre(n) {
    return Number(n).toLocaleString("fr-FR");
  }
})();
