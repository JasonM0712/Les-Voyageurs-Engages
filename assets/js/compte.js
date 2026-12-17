/* =========================================================
   COMPTE.JS : comptes voyageurs, profil et connexion admin.
   - Chaque voyageur a un compte enregistré dans le navigateur
     (localStorage, clé « comptes-voyageurs ») avec son profil :
     informations, envies, réservations et favoris.
   - L'espace client affiche le profil du voyageur connecté.
   - Admin : un seul compte, écrit ci-dessous.
   ⚠ Maquette d'école : rien n'est sécurisé (mots de passe en clair,
   tout est côté navigateur). Un vrai site passerait par un serveur.

   Ce fichier est chargé SANS defer dans le <head> : la vérification
   d'accès se fait avant l'affichage de la page.
   ========================================================= */

const COMPTES_CLE = "comptes-voyageurs";
const SESSION_VOYAGEUR = "session-voyageur";
const SESSION_ADMIN = "session-admin";

/* Compte admin (un seul) */
const COMPTE_ADMIN = {
  email: "admin@voyageurs-engages.fr",
  motDePasse: "Admin2026",
};

/* Catalogue des voyages (mêmes infos que la page Nos voyages).
   co2 = tonnes de CO₂ évitées sur place, local = € dépensés auprès
   d'acteurs locaux (chiffres d'exemple). */
const VOYAGES = {
  "trek-perou":      { titre: "Trek au Pérou", photo: "perou", infos: "15 jours · Groupe", prix: "2 490 €", prixNombre: 2490, jours: 15, departs: ["4 mai 2027", "14 septembre 2027"], co2: 0.9, local: 1200 },
  "trek-nepal":      { titre: "Trek au Népal", photo: "nepal", infos: "15 jours · Groupe", prix: "2 490 €", prixNombre: 2490, jours: 15, departs: ["12 avril 2027", "4 octobre 2027"], co2: 0.8, local: 1100 },
  "immersion-maroc": { titre: "Immersion au Maroc", photo: "maroc", infos: "8 jours · Rencontres", prix: "1 190 €", prixNombre: 1190, jours: 8, departs: ["20 mars 2027", "16 octobre 2027"], co2: 0.9, local: 950 },
  "safari-tanzanie": { titre: "Safari en Tanzanie", photo: "tanzanie", infos: "12 jours · Nature", prix: "3 390 €", prixNombre: 3390, jours: 12, departs: ["3 juillet 2027", "28 août 2027"], co2: 0.6, local: 1500 },
  "vietnam":         { titre: "Le Vietnam au fil de l'eau", photo: "vietnam", infos: "14 jours · Sur mesure", prix: "2 890 €", prixNombre: 2890, jours: 14, departs: ["Date libre (sur mesure)"], co2: 0.7, local: 1300 },
  "lacs-slovenes":   { titre: "Randonnée des lacs slovènes", photo: "slovenie", infos: "8 jours · Trek, en train", prix: "1 290 €", prixNombre: 1290, jours: 8, departs: ["5 juin 2027", "11 septembre 2027"], co2: 1.1, local: 800 },
  "costa-rica":      { titre: "Costa Rica chez l'habitant", photo: "costa-rica", infos: "12 jours · Rencontres", prix: "2 690 €", prixNombre: 2690, jours: 12, departs: ["15 janvier 2027", "6 novembre 2027"], co2: 0.7, local: 1250 },
  "villages-laos":   { titre: "Villages du Laos", photo: "laos", infos: "10 jours · Rencontres", prix: "1 990 €", prixNombre: 1990, jours: 10, departs: ["8 février 2027", "13 novembre 2027"], co2: 0.6, local: 900 },
};

/* Compte voyageur de démonstration (toujours disponible) */
const COMPTE_DEMO = {
  prenom: "Camille",
  nom: "Martin",
  email: "camille@exemple.fr",
  motDePasse: "Voyage2026",
  date: "2025-09-12T10:00:00.000Z",
  envies: ["trek", "immersion"],
  ideesEmail: true,
  favoris: ["trek-nepal", "vietnam", "lacs-slovenes"],
  reservations: [
    { voyage: "trek-perou", statut: "a-venir", quand: "Départ le 4 mai 2027", duree: "15 jours", voyageurs: 2 },
    { voyage: "immersion-maroc", statut: "termine", quand: "Octobre 2025", duree: "8 jours", voyageurs: 2 },
  ],
};

/* ---------- Lecture / écriture ---------- */

function lireJSON(cle, valeurParDefaut) {
  try {
    const texte = localStorage.getItem(cle);
    return texte ? JSON.parse(texte) : valeurParDefaut;
  } catch (erreur) {
    return valeurParDefaut;
  }
}

function ecrireJSON(cle, valeur) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch (erreur) {
    /* stockage plein ou bloqué : on ignore */
  }
}

/* Tous les comptes (le compte démo est ajouté s'il n'a jamais été modifié) */
function lireComptes() {
  const comptes = lireJSON(COMPTES_CLE, []);
  const demoPresent = comptes.some((compte) => compte.email === COMPTE_DEMO.email);
  return demoPresent ? comptes : [COMPTE_DEMO, ...comptes];
}

/* Remplace un compte (retrouvé par son ancien e-mail) et enregistre la liste */
function enregistrerCompte(compte, ancienEmail) {
  const comptes = lireComptes();
  const index = comptes.findIndex((c) => c.email === (ancienEmail || compte.email));
  if (index >= 0) comptes[index] = compte;
  else comptes.push(compte);
  ecrireJSON(COMPTES_CLE, comptes);
}

function voyageurConnecte() {
  return lireJSON(SESSION_VOYAGEUR, null);
}

/* Le compte complet du voyageur connecté (ou null) */
function compteConnecte() {
  const session = voyageurConnecte();
  if (!session) return null;
  return lireComptes().find((c) => c.email === session.email) || null;
}

function ouvrirSession(compte) {
  ecrireJSON(SESSION_VOYAGEUR, { prenom: compte.prenom, nom: compte.nom, email: compte.email });
}

function adminConnecte() {
  return lireJSON(SESSION_ADMIN, null);
}

/* ---------- Protection des pages (avant affichage) ---------- */

(function verifierAcces() {
  const page = location.pathname.split("/").pop();
  const estPageAdmin = page.startsWith("admin") && page !== "admin-connexion.html";

  if (estPageAdmin && !adminConnecte()) {
    location.replace("admin-connexion.html");
  }
  if (page === "espace-client.html" && !compteConnecte()) {
    localStorage.removeItem(SESSION_VOYAGEUR);
    location.replace("connexion.html");
  }
  /* Réserver demande d'être connecté : on revient ici après la connexion */
  if (page === "reservation.html" && !compteConnecte()) {
    location.replace("connexion.html?retour=" + encodeURIComponent(page + location.search));
  }
  /* Déjà connecté : pas besoin de revoir le formulaire */
  if ((page === "connexion.html" || page === "inscription.html") && compteConnecte()) {
    location.replace(pageApresConnexion());
  }
  if (page === "admin-connexion.html" && adminConnecte()) {
    location.replace("admin-accueil.html");
  }
})();

/* Page où aller après la connexion : ?retour=… (une page du site) ou l'espace client */
function pageApresConnexion() {
  const retour = new URLSearchParams(location.search).get("retour") || "";
  return /^[a-z0-9-]+\.html(\?[a-z0-9=&%-]*)?$/i.test(retour) ? retour : "espace-client.html";
}

/* ---------- Petits outils ---------- */

function afficherErreur(champ, message) {
  const zone = document.getElementById("erreur-" + champ.id);
  if (zone) zone.textContent = message;
  champ.classList.toggle("formulaire__saisie--erreur", message !== "");
  champ.setAttribute("aria-invalid", message !== "" ? "true" : "false");
}

function afficherMessageGlobal(formulaire, message) {
  const zone = formulaire.querySelector("[data-message-compte]");
  if (!zone) return;
  zone.textContent = message;
  zone.hidden = message === "";
}

function emailValide(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function motDePasseValide(motDePasse) {
  return motDePasse.length >= 8 && /\d/.test(motDePasse);
}

/* Crée un élément HTML : creer("p", "classe", "texte") */
function creer(balise, classe, texte) {
  const element = document.createElement(balise);
  if (classe) element.className = classe;
  if (texte !== undefined) element.textContent = texte;
  return element;
}

function formaterNombre(nombre, decimales) {
  return nombre.toLocaleString("fr-FR", { maximumFractionDigits: decimales || 0 });
}

/* ---------- Inscription ---------- */

function brancherInscription(formulaire) {
  formulaire.addEventListener("submit", (evenement) => {
    evenement.preventDefault();

    const prenom = formulaire.querySelector("#inscription-prenom");
    const nom = formulaire.querySelector("#inscription-nom");
    const email = formulaire.querySelector("#inscription-email");
    const motDePasse = formulaire.querySelector("#inscription-mdp");
    const confirmation = formulaire.querySelector("#inscription-confirmation");
    const conditions = formulaire.querySelector("#inscription-conditions");

    let premierChampFaux = null;
    function verifier(champ, message) {
      afficherErreur(champ, message);
      if (message && !premierChampFaux) premierChampFaux = champ;
    }

    verifier(prenom, prenom.value.trim() ? "" : "Indiquez votre prénom.");
    verifier(nom, nom.value.trim() ? "" : "Indiquez votre nom.");
    verifier(email, emailValide(email.value.trim()) ? "" : "Indiquez une adresse e-mail valide.");
    verifier(motDePasse, motDePasseValide(motDePasse.value) ? "" : "Mot de passe trop court ou sans chiffre.");
    verifier(
      confirmation,
      confirmation.value === motDePasse.value && confirmation.value !== ""
        ? ""
        : "Les deux mots de passe ne sont pas identiques."
    );
    verifier(conditions, conditions.checked ? "" : "Vous devez accepter la politique de confidentialité.");

    const adresse = email.value.trim().toLowerCase();
    if (!premierChampFaux && lireComptes().some((compte) => compte.email === adresse)) {
      verifier(email, "Un compte existe déjà avec cette adresse. Connectez-vous.");
    }

    if (premierChampFaux) {
      premierChampFaux.focus();
      return;
    }

    /* Un nouveau compte part avec un profil vide */
    const nouveauCompte = {
      prenom: prenom.value.trim(),
      nom: nom.value.trim(),
      email: adresse,
      motDePasse: motDePasse.value,
      date: new Date().toISOString(),
      envies: [],
      ideesEmail: false,
      favoris: [],
      reservations: [],
    };
    enregistrerCompte(nouveauCompte);
    ouvrirSession(nouveauCompte);
    location.href = pageApresConnexion();
  });
}

/* ---------- Connexion voyageur ---------- */

function brancherConnexion(formulaire) {
  formulaire.addEventListener("submit", (evenement) => {
    evenement.preventDefault();

    const email = formulaire.querySelector("#connexion-email");
    const motDePasse = formulaire.querySelector("#connexion-mdp");
    afficherErreur(email, emailValide(email.value.trim()) ? "" : "Indiquez une adresse e-mail valide.");
    afficherErreur(motDePasse, motDePasse.value ? "" : "Indiquez votre mot de passe.");
    if (!emailValide(email.value.trim()) || !motDePasse.value) return;

    const adresse = email.value.trim().toLowerCase();
    const compte = lireComptes().find(
      (c) => c.email === adresse && c.motDePasse === motDePasse.value
    );

    if (!compte) {
      afficherMessageGlobal(formulaire, "E-mail ou mot de passe incorrect.");
      motDePasse.value = "";
      motDePasse.focus();
      return;
    }

    ouvrirSession(compte);
    location.href = pageApresConnexion();
  });
}

/* ---------- Connexion admin ---------- */

function brancherConnexionAdmin(formulaire) {
  formulaire.addEventListener("submit", (evenement) => {
    evenement.preventDefault();

    const email = formulaire.querySelector("#admin-email");
    const motDePasse = formulaire.querySelector("#admin-mdp");
    const bon =
      email.value.trim().toLowerCase() === COMPTE_ADMIN.email &&
      motDePasse.value === COMPTE_ADMIN.motDePasse;

    if (!bon) {
      afficherMessageGlobal(formulaire, "Identifiants administrateur incorrects.");
      motDePasse.value = "";
      motDePasse.focus();
      return;
    }

    ecrireJSON(SESSION_ADMIN, { email: COMPTE_ADMIN.email, date: new Date().toISOString() });
    location.href = "admin-accueil.html";
  });
}

/* =========================================================
   ESPACE CLIENT : tout est construit à partir du compte connecté
   ========================================================= */

function afficherEspaceClient(compte) {
  const reservations = compte.reservations || [];
  const aVenir = reservations.filter((r) => r.statut === "a-venir");
  const passees = reservations.filter((r) => r.statut === "termine");
  const favoris = (compte.favoris || []).filter((id) => VOYAGES[id]);

  /* Nom affiché */
  document.querySelectorAll("[data-voyageur-nom]").forEach((zone) => {
    zone.textContent = compte.prenom + " " + compte.nom;
  });

  /* Tuiles du tableau de bord */
  remplirTuile("reservations", aVenir.length, aVenir.length > 1 ? "Réservations en cours" : "Réservation en cours");
  remplirTuile("favoris", favoris.length, favoris.length > 1 ? "Voyages favoris" : "Voyage favori");

  /* Prochain voyage */
  const prochain = document.querySelector("[data-prochain-voyage]");
  if (prochain) {
    prochain.replaceChildren();
    if (aVenir.length) prochain.append(carteReservation(aVenir[0]));
    else prochain.append(messageVide("Pas encore de voyage prévu. Et si c'était le moment ?", "voyages.html", "Découvrir nos voyages"));
  }

  /* Impact cumulé (voyages réservés ou terminés) */
  let co2 = 0;
  let local = 0;
  reservations.forEach((r) => {
    const voyage = VOYAGES[r.voyage];
    if (!voyage) return;
    co2 += voyage.co2;
    local += voyage.local;
  });
  texteDans("[data-impact='voyages']", String(reservations.length));
  texteDans("[data-impact='co2']", formaterNombre(co2, 1) + " t");
  texteDans("[data-impact='local']", formaterNombre(local) + " €");

  /* Onglet Mes réservations */
  remplirListeReservations("[data-reservations-a-venir]", aVenir, "Aucune réservation en cours.");
  remplirListeReservations("[data-reservations-passees]", passees, "Aucun voyage terminé pour l'instant.");

  /* Onglet Mes favoris */
  const listeFavoris = document.querySelector("[data-favoris-liste]");
  const videFavoris = document.querySelector("[data-favoris-vide]");
  if (listeFavoris) {
    listeFavoris.replaceChildren(...favoris.map((id) => carteFavori(id)));
    videFavoris.hidden = favoris.length > 0;
  }

  /* Onglet Mes informations */
  remplirProfil(compte);
}

function remplirTuile(nom, nombre, libelle) {
  texteDans(`[data-stat='${nom}']`, String(nombre));
  texteDans(`[data-stat-label='${nom}']`, libelle);
}

function texteDans(selecteur, texte) {
  document.querySelectorAll(selecteur).forEach((zone) => { zone.textContent = texte; });
}

function remplirListeReservations(selecteur, reservations, texteVide) {
  const zone = document.querySelector(selecteur);
  if (!zone) return;
  zone.replaceChildren();
  if (!reservations.length) {
    zone.append(messageVide(texteVide, "voyages.html", "Voir nos voyages"));
    return;
  }
  reservations.forEach((r) => zone.append(carteReservation(r)));
}

/* Même HTML que la maquette : <article class="reservation"> */
function carteReservation(reservation) {
  const voyage = VOYAGES[reservation.voyage];
  const termine = reservation.statut === "termine";

  const carte = creer("article", "reservation");
  const image = creer("img", "reservation__image");
  image.src = `../assets/img/photos/${voyage.photo}.jpg`;
  image.alt = "";
  image.loading = "lazy";

  const contenu = creer("div", "reservation__contenu");
  contenu.append(
    creer("span", termine ? "etiquette" : "etiquette etiquette--vert", termine ? "Terminé" : "Confirmé"),
    creer("h3", "", voyage.titre),
    creer("p", "carte__infos", `${reservation.quand} · ${reservation.duree} · ${reservation.voyageurs} voyageur${reservation.voyageurs > 1 ? "s" : ""}`)
  );

  const lien = creer("a", termine ? "bouton bouton--petit bouton--vert" : "bouton bouton--petit");
  lien.href = termine ? "../index.html#partager" : "voyage-trek-perou.html";
  lien.textContent = termine ? "Partager mon avis et mes photos" : "Voir mon voyage";
  contenu.append(lien);

  carte.append(image, contenu);
  return carte;
}

/* Même HTML que les cartes de la page Nos voyages */
function carteFavori(id) {
  const voyage = VOYAGES[id];
  const element = creer("li");
  const carte = creer("article", "carte");
  const image = creer("img", "carte__image");
  image.src = `../assets/img/photos/${voyage.photo}.jpg`;
  image.alt = "";
  image.loading = "lazy";

  const contenu = creer("div", "carte__contenu");
  const titre = creer("h3", "carte__titre");
  const lien = creer("a", "carte__lien", voyage.titre);
  lien.href = "voyage-trek-perou.html";
  titre.append(lien);

  const bas = creer("div", "carte__bas");
  const prix = creer("p");
  prix.append(creer("span", "carte__infos", "à partir de"), " ", creer("strong", "", voyage.prix));
  const retirer = creer("button", "favori-retirer", "Retirer");
  retirer.type = "button";
  retirer.setAttribute("aria-label", `Retirer ${voyage.titre} des favoris`);
  retirer.addEventListener("click", () => {
    basculerFavori(id, false);
    afficherEspaceClient(compteConnecte());
  });
  bas.append(prix, retirer);

  contenu.append(titre, creer("p", "carte__infos", voyage.infos), bas);
  carte.append(image, contenu);
  element.append(carte);
  return element;
}

function messageVide(texte, lien, libelleLien) {
  const bloc = creer("div", "espace__vide");
  bloc.append(creer("p", "", texte));
  const a = creer("a", "lien-fleche", libelleLien + " →");
  a.href = lien;
  bloc.append(a);
  return bloc;
}

/* ---------- Formulaire « Mes informations » ---------- */

function remplirProfil(compte) {
  const formulaire = document.querySelector("[data-profil]");
  if (!formulaire) return;
  formulaire.querySelector("#infos-prenom").value = compte.prenom;
  formulaire.querySelector("#infos-nom").value = compte.nom;
  formulaire.querySelector("#infos-email").value = compte.email;
  formulaire.querySelectorAll("[name='envies']").forEach((caseACocher) => {
    caseACocher.checked = (compte.envies || []).includes(caseACocher.value);
  });
  formulaire.querySelector("#infos-idees").checked = Boolean(compte.ideesEmail);
  texteDans("[data-membre-depuis]", new Date(compte.date || Date.now()).toLocaleDateString("fr-FR", { month: "long", year: "numeric" }));
}

function brancherProfil(formulaire) {
  formulaire.addEventListener("submit", (evenement) => {
    evenement.preventDefault();
    const compte = compteConnecte();
    if (!compte) return;

    const prenom = formulaire.querySelector("#infos-prenom");
    const nom = formulaire.querySelector("#infos-nom");
    const email = formulaire.querySelector("#infos-email");
    const actuel = formulaire.querySelector("#infos-mdp-actuel");
    const nouveau = formulaire.querySelector("#infos-mdp-nouveau");
    const succes = document.getElementById("infos-merci");

    let premierChampFaux = null;
    function verifier(champ, message) {
      afficherErreur(champ, message);
      if (message && !premierChampFaux) premierChampFaux = champ;
    }

    const adresse = email.value.trim().toLowerCase();
    verifier(prenom, prenom.value.trim() ? "" : "Indiquez votre prénom.");
    verifier(nom, nom.value.trim() ? "" : "Indiquez votre nom.");
    let erreurEmail = emailValide(adresse) ? "" : "Indiquez une adresse e-mail valide.";
    if (!erreurEmail && adresse !== compte.email && lireComptes().some((c) => c.email === adresse)) {
      erreurEmail = "Cette adresse est déjà utilisée par un autre compte.";
    }
    verifier(email, erreurEmail);

    /* Changement de mot de passe : seulement si un des deux champs est rempli */
    const changeMotDePasse = actuel.value !== "" || nouveau.value !== "";
    verifier(actuel, changeMotDePasse && actuel.value !== compte.motDePasse ? "Mot de passe actuel incorrect." : "");
    verifier(nouveau, changeMotDePasse && !motDePasseValide(nouveau.value) ? "8 caractères minimum, dont un chiffre." : "");

    if (premierChampFaux) {
      succes.hidden = true;
      premierChampFaux.focus();
      return;
    }

    const ancienEmail = compte.email;
    compte.prenom = prenom.value.trim();
    compte.nom = nom.value.trim();
    compte.email = adresse;
    compte.envies = [...formulaire.querySelectorAll("[name='envies']:checked")].map((c) => c.value);
    compte.ideesEmail = formulaire.querySelector("#infos-idees").checked;
    if (changeMotDePasse) compte.motDePasse = nouveau.value;

    enregistrerCompte(compte, ancienEmail);
    ouvrirSession(compte);
    if (compte.ideesEmail) inscrireNewsletter(compte);

    actuel.value = "";
    nouveau.value = "";
    afficherEspaceClient(compte);
    succes.hidden = false;
    succes.focus();
  });
}

/* Le voyageur accepte les idées par e-mail → il apparaît dans l'admin Newsletter */
function inscrireNewsletter(compte) {
  const inscrits = lireJSON("newsletter-inscrits", []);
  const existant = inscrits.find((i) => i.email === compte.email);
  if (existant) {
    existant.prenom = compte.prenom;
    existant.envies = compte.envies;
  } else {
    inscrits.push({ source: "Espace voyageur", date: new Date().toISOString(), prenom: compte.prenom, email: compte.email, envies: compte.envies });
  }
  ecrireJSON("newsletter-inscrits", inscrits);
}

/* ---------- Favoris (bouton des pages voyage) ---------- */

function basculerFavori(id, ajouter) {
  const compte = compteConnecte();
  if (!compte) return;
  const favoris = new Set(compte.favoris || []);
  if (ajouter) favoris.add(id);
  else favoris.delete(id);
  compte.favoris = [...favoris];
  enregistrerCompte(compte);
}

/* =========================================================
   ADMIN : liste des comptes créés (page Clients)
   ========================================================= */

function afficherComptesAdmin(corps) {
  const comptes = lireComptes();
  texteDans("[data-comptes-total]", String(comptes.length));
  corps.replaceChildren(
    ...comptes.map((c) => {
      const ligne = creer("tr");
      const favoris = (c.favoris || []).map((id) => (VOYAGES[id] ? VOYAGES[id].titre : id)).join(", ") || "—";
      [
        `${c.prenom} ${c.nom}`,
        c.email,
        new Date(c.date || Date.now()).toLocaleDateString("fr-FR"),
        String((c.reservations || []).length),
        favoris,
        c.ideesEmail ? "Oui" : "Non",
      ].forEach((valeur) => ligne.append(creer("td", "", valeur)));
      return ligne;
    })
  );
}

/* ---------- Une fois la page chargée ---------- */

document.addEventListener("DOMContentLoaded", () => {
  const inscription = document.querySelector("[data-inscription]");
  const connexion = document.querySelector("[data-connexion]");
  const connexionAdmin = document.querySelector("[data-connexion-admin]");
  const profil = document.querySelector("[data-profil]");
  const comptesAdmin = document.querySelector("[data-comptes]");
  if (inscription) brancherInscription(inscription);
  if (connexion) brancherConnexion(connexion);
  if (connexionAdmin) brancherConnexionAdmin(connexionAdmin);
  if (profil) brancherProfil(profil);
  if (comptesAdmin) afficherComptesAdmin(comptesAdmin);

  /* Espace client */
  const compte = compteConnecte();
  if (compte && document.querySelector("[data-espace-client]")) afficherEspaceClient(compte);

  /* Les liens Connexion ↔ Inscription gardent la page de retour */
  document.querySelectorAll("[data-garder-retour]").forEach((lien) => {
    lien.href = lien.getAttribute("href").split("?")[0] + location.search;
  });

  /* Message quand on arrive depuis « Réserver » */
  const retour = new URLSearchParams(location.search).get("retour") || "";
  const aviseReservation = document.querySelector("[data-avis-reservation]");
  if (aviseReservation && retour.startsWith("reservation.html")) aviseReservation.hidden = false;

  /* Afficher / masquer le mot de passe */
  document.querySelectorAll("[data-voir-mdp]").forEach((bouton) => {
    bouton.addEventListener("click", () => {
      const champ = document.getElementById(bouton.dataset.voirMdp);
      const visible = champ.type === "text";
      champ.type = visible ? "password" : "text";
      bouton.textContent = visible ? "Afficher" : "Masquer";
      bouton.setAttribute("aria-pressed", String(!visible));
    });
  });

  /* Déconnexion */
  document.querySelectorAll("[data-deconnexion]").forEach((lien) => {
    lien.addEventListener("click", () => localStorage.removeItem(SESSION_VOYAGEUR));
  });
  document.querySelectorAll("[data-deconnexion-admin]").forEach((lien) => {
    lien.addEventListener("click", () => localStorage.removeItem(SESSION_ADMIN));
  });
});
