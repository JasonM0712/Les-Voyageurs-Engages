/* =========================================================
   ESPACE ADMIN : pages Vue d'ensemble, Avis, Newsletter, Clients
   (la page Quiz a son propre fichier : admin.js)

   Chaque page a un attribut data-admin-page="…" sur .admin :
   ce script lance la fonction de la bonne page.

   Les données viennent de :
   - admin-donnees.js → chiffres d'exemple et données du sujet
   - localStorage     → ce que le site a enregistré sur ce navigateur :
       « avis-voyageurs »      (avis.js, accueil)
       « quiz-resultats »      (quiz de la page Après voyage)
       « newsletter-inscrits » (formulaire.js, accueil + pied de page)
       « messages-contact »    (formulaire.js, page Contact)
       « favori-… »            (favoris.js, pages voyage)
   ========================================================= */

(function () {
  const page = document.querySelector("[data-admin-page]");
  if (!page) return;


  /* =========================================================
     VUE D'ENSEMBLE
     ========================================================= */
  function pageAccueil() {
    const avis = tousLesAvis();
    const quizLocaux = lire("quiz-resultats");
    const inscrits = lire("newsletter-inscrits");

    // Objectif de réachat : 25 % aujourd'hui → 35 % (la barre va de 0 à 40 %)
    const echelle = 40;
    texte("[data-kpi='reachat']", ADMIN_CLIENTS.reachat + " %");
    texte("[data-kpi='objectifReachat']", ADMIN_CLIENTS.objectifReachat + " %");
    page.querySelector("[data-objectif-barre]").style.width = (ADMIN_CLIENTS.reachat / echelle * 100) + "%";
    page.querySelector("[data-objectif-repere]").style.left = (ADMIN_CLIENTS.objectifReachat / echelle * 100) + "%";
    page.querySelector("[data-objectif-aria]").setAttribute("aria-label",
      `Taux de réachat actuel ${ADMIN_CLIENTS.reachat} %, objectif ${ADMIN_CLIENTS.objectifReachat} %`);

    // Raccourcis
    texte("[data-kpi='quiz']", nombre(ADMIN_DONNEES["30"].quizTermines + quizLocaux.length));
    texte("[data-kpi='noteAvis']", moyenneAvis(avis) + " / 5");
    texte("[data-kpi='nombreAvis']", avis.length);
    texte("[data-kpi='inscrits']", nombre(ADMIN_NEWSLETTER.nouveaux30j + inscrits.length));
    texte("[data-kpi='clients']", nombre(ADMIN_CLIENTS.actifs));

    // Activités du navigateur (les plus récentes en haut)
    const activites = [];
    lire("avis-voyageurs").forEach(function (a) {
      activites.push({ type: "Avis", texte: `${a.prenom} a noté « ${a.voyage} » ${a.note}/5`, date: a.date });
    });
    quizLocaux.forEach(function (q) {
      const profil = (typeof QUIZ_PROFILS !== "undefined" && QUIZ_PROFILS[q.profil]) ? QUIZ_PROFILS[q.profil].nom : q.profil;
      activites.push({ type: "Quiz", texte: `Quiz terminé : ${profil}`, date: dateCourte(q.date), tri: q.date });
    });
    inscrits.forEach(function (i) {
      activites.push({ type: "Newsletter", texte: `${i.prenom || "Quelqu'un"} s'est inscrit · ${i.source || "site"}`, date: dateCourte(i.date), tri: i.date });
    });
    lire("messages-contact").forEach(function (m) {
      activites.push({ type: "Contact", texte: `Message de ${m.prenom || ""} ${m.nom || ""} : ${m.sujet || ""}`, date: dateCourte(m.date), tri: m.date });
    });
    activites.sort(function (a, b) { return (b.tri || "").localeCompare(a.tri || ""); });

    remplirActivites("[data-activites]", "[data-activites-vide]", activites.slice(0, 10));
  }

  /* =========================================================
     AVIS VOYAGEURS
     ========================================================= */
  function pageAvis() {
    const avis = tousLesAvis();
    const locaux = avis.filter(function (a) { return a.local; }).length;

    texte("[data-kpi='nombre']", avis.length);
    texte("[data-kpi='dontLocaux']", `dont ${locaux} publié${locaux > 1 ? "s" : ""} sur ce navigateur`);
    texte("[data-kpi='moyenne']", moyenneAvis(avis));
    texte("[data-kpi='avecPhotos']", pourcent(avis.filter(function (a) { return a.photos > 0; }).length, avis.length) + " %");
    texte("[data-kpi='satisfaits']", pourcent(avis.filter(function (a) { return a.note >= 4; }).length, avis.length) + " %");

    // Répartition des notes, de 5 à 1 étoile
    const zone = page.querySelector("[data-notes]");
    zone.innerHTML = "";
    [5, 4, 3, 2, 1].forEach(function (note) {
      const n = avis.filter(function (a) { return a.note === note; }).length;
      zone.append(creerBarre("★".repeat(note) + "☆".repeat(5 - note), `${n} avis`, pourcent(n, avis.length), "var(--orange)"));
    });

    // Tableau de tous les avis
    const corps = page.querySelector("[data-liste-avis]");
    corps.innerHTML = "";
    avis.forEach(function (a) {
      const ligne = document.createElement("tr");
      ligne.append(
        cellule(a.prenom, "th"),
        cellule(a.voyage),
        cellule("★".repeat(a.note) + "☆".repeat(5 - a.note), "td", "tableau__etoiles"),
        cellule(a.commentaire),
        cellule(a.photos, "td", "tableau__nombre")
      );

      const action = document.createElement("td");
      if (a.local) {
        // Seuls les avis du navigateur peuvent être supprimés
        const bouton = document.createElement("button");
        bouton.type = "button";
        bouton.className = "bouton-supprimer";
        bouton.textContent = "Supprimer";
        bouton.addEventListener("click", function () {
          if (!window.confirm(`Supprimer l'avis de ${a.prenom} ? Il disparaîtra aussi de la page d'accueil.`)) return;
          const tous = lire("avis-voyageurs");
          tous.splice(a.indexLocal, 1);
          ecrire("avis-voyageurs", tous);
          pageAvis();
        });
        action.append(bouton);
      } else {
        const etiquette = document.createElement("span");
        etiquette.className = "pastille pastille--nature";
        etiquette.textContent = "Exemple";
        action.append(etiquette);
      }
      ligne.append(action);
      corps.append(ligne);
    });
  }

  /* =========================================================
     NEWSLETTER
     ========================================================= */
  function pageNewsletter() {
    const inscrits = lire("newsletter-inscrits");
    const n = ADMIN_NEWSLETTER;

    texte("[data-kpi='contacts']", nombre(n.contacts + inscrits.length));
    texte("[data-kpi='contactsDetail']", inscrits.length ? `dont ${inscrits.length} sur ce navigateur` : "annexe E");
    texte("[data-kpi='ouverture']", n.ouverture + " %");
    texte("[data-kpi='ouvertureDetail']", `objectif : ${n.objectifOuverture} % avec des envois personnalisés`);
    texte("[data-kpi='clic']", String(n.clic).replace(".", ",") + " %");
    texte("[data-kpi='nouveaux']", nombre(n.nouveaux30j + inscrits.length));
    texte("[data-kpi='nouveauxDetail']", "via les formulaires du site");

    // Sources : chiffres d'exemple + inscriptions du navigateur
    const sources = Object.assign({}, n.sources);
    const envies = Object.assign({}, n.envies);
    inscrits.forEach(function (i) {
      const source = i.source || "Autre";
      sources[source] = (sources[source] || 0) + 1;
      listeEnvies(i).forEach(function (e) {
        const nom = NOMS_ENVIES[e] || e;
        envies[nom] = (envies[nom] || 0) + 1;
      });
    });

    const total = Object.values(sources).reduce(function (a, b) { return a + b; }, 0);
    const zoneSources = page.querySelector("[data-sources]");
    zoneSources.innerHTML = "";
    Object.keys(sources).forEach(function (s) {
      zoneSources.append(creerBarre(s, `${nombre(sources[s])} · ${pourcent(sources[s], total)} %`, pourcent(sources[s], total), "var(--vert)"));
    });

    remplirColonnes("[data-envies]", envies);

    // Tableau des inscriptions du navigateur
    const corps = page.querySelector("[data-inscrits]");
    corps.innerHTML = "";
    inscrits.slice().reverse().forEach(function (i) {
      const ligne = document.createElement("tr");
      ligne.append(
        cellule(i.prenom || "—", "th"),
        cellule(i.email || "—"),
        cellule(listeEnvies(i).map(function (e) { return NOMS_ENVIES[e] || e; }).join(", ") || "—"),
        cellule(i.source || "—"),
        cellule(dateCourte(i.date))
      );
      corps.append(ligne);
    });
    page.querySelector("[data-inscrits-vide]").hidden = inscrits.length > 0;
  }

  /* =========================================================
     CLIENTS
     ========================================================= */
  function pageClients() {
    const c = ADMIN_CLIENTS;
    texte("[data-kpi='actifs']", nombre(c.actifs));
    texte("[data-kpi='panier']", nombre(c.panierMoyen) + " €");
    texte("[data-kpi='existants']", c.partExistants + " %");
    texte("[data-kpi='reachat']", c.reachat + " %");
    texte("[data-kpi='reachatDetail']", `objectif : ${c.objectifReachat} % fin 2029`);

    // Tableau des segments, avec le meilleur et le plus faible de chaque colonne
    const colonnes = ["part", "panier", "reachat", "nps"];
    const unites = { part: " %", panier: " €", reachat: " %", nps: "" };
    const max = {}, min = {};
    colonnes.forEach(function (col) {
      const valeurs = c.segments.map(function (s) { return s[col]; });
      max[col] = Math.max.apply(null, valeurs);
      min[col] = Math.min.apply(null, valeurs);
    });

    const corps = page.querySelector("[data-segments-clients]");
    corps.innerHTML = "";
    c.segments.forEach(function (s) {
      const ligne = document.createElement("tr");
      ligne.append(cellule(s.nom, "th"));
      colonnes.forEach(function (col) {
        let classe = "tableau__nombre";
        if (s[col] === max[col]) classe += " tableau__meilleur";
        if (s[col] === min[col]) classe += " tableau__faible";
        ligne.append(cellule(nombre(s[col]) + unites[col], "td", classe));
      });
      corps.append(ligne);
    });

    // Messages de contact
    const messages = lire("messages-contact").slice().reverse().map(function (m) {
      return { type: m.sujet || "Message", texte: `${m.prenom || ""} ${m.nom || ""} (${m.email || ""}) : « ${m.message || ""} »`, date: dateCourte(m.date) };
    });
    remplirActivites("[data-messages]", "[data-messages-vide]", messages);

    // Favoris : ceux de chaque compte voyageur (voir compte.js)
    const favoris = [];
    lireComptes().forEach(function (compte) {
      (compte.favoris || []).forEach(function (id) {
        const titre = VOYAGES[id] ? VOYAGES[id].titre : nomVoyage(id);
        favoris.push({ type: "Favori", texte: titre + " · " + compte.prenom + " " + compte.nom, date: "" });
      });
    });
    remplirActivites("[data-favoris]", "[data-favoris-vide]", favoris);
  }

  /* =========================================================
     DONNÉES PARTAGÉES
     ========================================================= */

  const NOMS_ENVIES = { trek: "Trek & Randonnée", groupe: "En groupe", "sur-mesure": "Sur mesure", immersion: "Immersion & Rencontres" };

  /* Avis d'exemple + avis publiés sur ce navigateur (les plus récents en haut) */
  function tousLesAvis() {
    const locaux = lire("avis-voyageurs").map(function (a, index) {
      const photos = a.photos ? a.photos.length : (a.photo ? 1 : 0);
      return { prenom: a.prenom, voyage: a.voyage, date: a.date, note: a.note, commentaire: a.commentaire, photos: photos, local: true, indexLocal: index };
    }).reverse();
    return locaux.concat(ADMIN_AVIS_EXEMPLES);
  }

  function moyenneAvis(avis) {
    if (!avis.length) return "—";
    const somme = avis.reduce(function (t, a) { return t + a.note; }, 0);
    return (somme / avis.length).toFixed(1).replace(".", ",");
  }

  /* Les envies d'un inscrit : toujours un tableau */
  function listeEnvies(inscrit) {
    if (!inscrit.envies) return [];
    return Array.isArray(inscrit.envies) ? inscrit.envies : [inscrit.envies];
  }

  function nomVoyage(cle) {
    const connus = { "trek-perou": "Trek au Pérou" };
    if (connus[cle]) return connus[cle];
    return cle.split("-").map(function (mot, i) { return i === 0 ? mot.charAt(0).toUpperCase() + mot.slice(1) : mot; }).join(" ");
  }

  /* =========================================================
     AFFICHAGE : petites fonctions réutilisées
     ========================================================= */

  function remplirActivites(selecteurListe, selecteurVide, elements) {
    const liste = page.querySelector(selecteurListe);
    liste.innerHTML = "";
    elements.forEach(function (el) {
      const ligne = document.createElement("li");
      ligne.className = "activite";
      const type = document.createElement("span");
      type.className = "activite__type";
      type.textContent = el.type;
      const contenu = document.createElement("span");
      contenu.className = "activite__texte";
      contenu.textContent = el.texte;
      const date = document.createElement("span");
      date.className = "activite__date";
      date.textContent = el.date || "";
      ligne.append(type, contenu, date);
      liste.append(ligne);
    });
    page.querySelector(selecteurVide).hidden = elements.length > 0;
  }

  function remplirColonnes(selecteur, valeurs) {
    const zone = page.querySelector(selecteur);
    const couleurs = ["var(--jaune)", "var(--bleu)", "var(--beige)", "var(--orange)"];
    const max = Math.max.apply(null, Object.values(valeurs));
    zone.innerHTML = "";
    Object.keys(valeurs).forEach(function (nom, index) {
      const colonne = document.createElement("li");
      colonne.className = "colonne";
      const valeur = document.createElement("span");
      valeur.className = "colonne__valeur";
      valeur.textContent = nombre(valeurs[nom]);
      const barre = document.createElement("span");
      barre.className = "colonne__barre";
      barre.style.height = Math.round(valeurs[nom] / max * 100) + "%";
      barre.style.backgroundColor = couleurs[index % couleurs.length];
      const label = document.createElement("span");
      label.className = "colonne__label";
      label.textContent = nom;
      colonne.append(valeur, barre, label);
      zone.append(colonne);
    });
  }

  function creerBarre(libelle, valeur, largeur, couleur) {
    const bloc = document.createElement("div");
    bloc.className = "barre";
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

  function cellule(contenu, balise, classe) {
    const el = document.createElement(balise || "td");
    if (balise === "th") el.scope = "row";
    if (classe) el.className = classe;
    el.textContent = contenu;
    return el;
  }

  function texte(selecteur, valeur) {
    const el = page.querySelector(selecteur);
    if (el) el.textContent = valeur;
  }

  function pourcent(partie, total) {
    return total ? Math.round(partie / total * 100) : 0;
  }

  function nombre(n) {
    return Number(n).toLocaleString("fr-FR");
  }

  function dateCourte(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    return isNaN(d) ? iso : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }

  /* localStorage peut être bloqué : on protège avec try / catch */
  function lire(cle) {
    try { return JSON.parse(localStorage.getItem(cle)) || []; }
    catch (erreur) { return []; }
  }

  function ecrire(cle, valeur) {
    try { localStorage.setItem(cle, JSON.stringify(valeur)); }
    catch (erreur) { /* on ignore */ }
  }
  /* =========================================================
     DÉMARRAGE : on lance la fonction de la page ouverte
     ========================================================= */
  const PAGES = { accueil: pageAccueil, avis: pageAvis, newsletter: pageNewsletter, clients: pageClients };
  PAGES[page.dataset.adminPage]();
})();
