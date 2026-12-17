/* =========================================================
   RÉSERVATION D'UN VOYAGE (pages/reservation.html?voyage=…)
   - Le voyage vient de l'adresse : ?voyage=trek-perou
   - Il faut être connecté (vérifié par compte.js avant l'affichage)
   - Le récapitulatif se met à jour à chaque choix
   - À la confirmation, la réservation est ajoutée au compte du
     voyageur : elle apparaît dans « Mon espace » et dans l'admin.
   Prototype : pas de paiement en ligne.
   ========================================================= */

(function () {
  const formulaire = document.querySelector("[data-reservation]");
  if (!formulaire) return;

  const TAUX_ASSURANCE = 0.04;
  const TAUX_ACOMPTE = 0.3;

  /* Voyage demandé (Trek au Pérou si l'adresse est fausse) */
  const id = new URLSearchParams(location.search).get("voyage");
  const idVoyage = VOYAGES[id] ? id : "trek-perou";
  const voyage = VOYAGES[idVoyage];
  const compte = compteConnecte();

  const champVoyageurs = formulaire.querySelector("#resa-voyageurs");
  const champAssurance = formulaire.querySelector("#resa-assurance");

  /* ---------- 1. Infos du voyage dans la page ---------- */
  document.title = `Réserver : ${voyage.titre} | Les Voyageurs Engagés`;
  texteDans("[data-resa-titre]", voyage.titre);
  texteDans("[data-resa-nom]", voyage.titre);
  texteDans("[data-resa-infos]", voyage.infos + " · " + voyage.prix + " / pers.");
  document.querySelector("[data-resa-photo]").src = `../assets/img/photos/${voyage.photo}.jpg`;
  if (idVoyage !== "trek-perou") {
    document.querySelector("[data-resa-bandeau]").src = `../assets/img/photos/${voyage.photo}.jpg`;
  }

  /* ---------- 2. Dates de départ (boutons radio) ---------- */
  const zoneDeparts = document.querySelector("[data-resa-departs]");
  voyage.departs.forEach(function (date, index) {
    const choix = creer("label", "resa__depart");
    const radio = creer("input");
    radio.type = "radio";
    radio.name = "depart";
    radio.value = date;
    radio.id = "resa-depart-" + index;
    if (index === 0) radio.setAttribute("aria-describedby", "erreur-resa-depart");
    const texte = creer("span", "resa__depart-texte");
    texte.append(creer("strong", "", date), creer("span", "", voyage.jours + " jours · places disponibles"));
    choix.append(radio, texte);
    zoneDeparts.append(choix);
  });

  /* ---------- 3. Coordonnées du compte connecté ---------- */
  if (compte) {
    formulaire.querySelector("#resa-prenom").value = compte.prenom;
    formulaire.querySelector("#resa-nom").value = compte.nom;
    formulaire.querySelector("#resa-email").value = compte.email;
    if (compte.telephone) formulaire.querySelector("#resa-telephone").value = compte.telephone;
  }

  /* ---------- 4. Récapitulatif et prix ---------- */
  function calculer() {
    const voyageurs = Number(champVoyageurs.value);
    const prixVoyage = voyage.prixNombre * voyageurs;
    const assurance = champAssurance.checked ? Math.round(prixVoyage * TAUX_ASSURANCE) : 0;
    const total = prixVoyage + assurance;
    return { voyageurs, prixVoyage, assurance, total, acompte: Math.round(total * TAUX_ACOMPTE) };
  }

  function euros(montant) {
    return formaterNombre(montant) + " €";
  }

  function departChoisi() {
    const radio = formulaire.querySelector("[name='depart']:checked");
    return radio ? radio.value : "";
  }

  function mettreAJourRecap() {
    const prix = calculer();
    texteDans("[data-recap='depart']", departChoisi() || "À choisir");
    texteDans("[data-recap='calcul']", `${prix.voyageurs} × ${voyage.prix}`);
    texteDans("[data-recap='voyage']", euros(prix.prixVoyage));
    texteDans("[data-recap='assurance']", euros(prix.assurance));
    texteDans("[data-recap='total']", euros(prix.total));
    texteDans("[data-recap='acompte']", euros(prix.acompte));
    document.querySelector("[data-recap-ligne-assurance]").hidden = prix.assurance === 0;
  }

  formulaire.addEventListener("change", mettreAJourRecap);
  mettreAJourRecap();

  /* ---------- 5. Confirmation ---------- */
  formulaire.addEventListener("submit", function (evenement) {
    evenement.preventDefault();

    const prenom = formulaire.querySelector("#resa-prenom");
    const nom = formulaire.querySelector("#resa-nom");
    const email = formulaire.querySelector("#resa-email");
    const telephone = formulaire.querySelector("#resa-telephone");
    const conditions = formulaire.querySelector("#resa-conditions");
    const premierDepart = formulaire.querySelector("[name='depart']");

    let premierChampFaux = null;
    function verifier(champ, message) {
      afficherErreur(champ, message);
      if (message && !premierChampFaux) premierChampFaux = champ;
    }

    /* La date : message sous la liste des départs */
    const erreurDepart = departChoisi() ? "" : "Choisissez une date de départ.";
    document.getElementById("erreur-resa-depart").textContent = erreurDepart;
    if (erreurDepart) premierChampFaux = premierDepart;

    verifier(prenom, prenom.value.trim() ? "" : "Indiquez votre prénom.");
    verifier(nom, nom.value.trim() ? "" : "Indiquez votre nom.");
    verifier(email, emailValide(email.value.trim()) ? "" : "Indiquez une adresse e-mail valide.");
    verifier(
      telephone,
      telephone.value.replace(/[\s.+-]/g, "").length >= 10 ? "" : "Indiquez un numéro de téléphone valide."
    );
    verifier(conditions, conditions.checked ? "" : "Vous devez accepter les conditions de vente.");

    if (premierChampFaux) {
      premierChampFaux.focus();
      return;
    }

    /* On ajoute la réservation au compte connecté */
    const prix = calculer();
    const numero = "LVE-" + new Date().getFullYear() + "-" + String(Math.floor(1000 + Math.random() * 9000));
    const compteAJour = compteConnecte();
    compteAJour.telephone = telephone.value.trim();
    compteAJour.reservations = compteAJour.reservations || [];
    compteAJour.reservations.push({
      voyage: idVoyage,
      statut: "a-venir",
      quand: "Départ le " + departChoisi(),
      duree: voyage.jours + " jours",
      voyageurs: prix.voyageurs,
      numero: numero,
      total: prix.total,
      assurance: champAssurance.checked,
      train: formulaire.querySelector("#resa-train").checked,
      message: formulaire.querySelector("#resa-message").value.trim(),
      date: new Date().toISOString(),
    });
    enregistrerCompte(compteAJour);

    /* Message de confirmation à la place du formulaire */
    texteDans("[data-confirm='prenom']", prenom.value.trim());
    texteDans("[data-confirm='voyage']", voyage.titre);
    texteDans("[data-confirm='depart']", departChoisi());
    texteDans("[data-confirm='numero']", numero);
    formulaire.hidden = true;
    document.querySelector(".resa__recap").hidden = true;
    const confirmation = document.querySelector("[data-resa-confirmation]");
    confirmation.hidden = false;
    confirmation.focus();
    confirmation.scrollIntoView({ behavior: "smooth", block: "start" });
  });
})();
