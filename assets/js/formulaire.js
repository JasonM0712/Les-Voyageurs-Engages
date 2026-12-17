/* =========================================================
   FORMULAIRES (contact, newsletter, mon espace)
   Fonctionne sur tous les <form data-formulaire>.
   1. Vérifie chaque champ « required ».
   2. Affiche un message d'erreur sous le champ si besoin
      (dans l'élément qui a l'id « erreur-<id du champ> »).
   3. Si tout est bon : cache le formulaire et affiche le
      message de succès (l'élément dont l'id est dans data-succes).
   Prototype : aucune donnée n'est envoyée à un serveur.
   Avec data-enregistrer, l'envoi est aussi gardé dans le navigateur
   (localStorage) pour être affiché dans l'espace admin.
   Version réelle : brancher les formulaires sur Brevo (CRM de l'agence).
   ========================================================= */

(function () {
  const formulaires = document.querySelectorAll("[data-formulaire]");

  formulaires.forEach(function (formulaire) {
    formulaire.addEventListener("submit", function (evenement) {
      evenement.preventDefault(); // on bloque l'envoi réel

      const champs = formulaire.querySelectorAll("[required]");
      let premierChampFaux = null;

      champs.forEach(function (champ) {
        const message = trouverErreur(champ);
        const zoneErreur = document.getElementById("erreur-" + champ.id);

        if (zoneErreur) zoneErreur.textContent = message;
        champ.classList.toggle("formulaire__saisie--erreur", message !== "");
        champ.setAttribute("aria-invalid", message !== "" ? "true" : "false");

        if (message && !premierChampFaux) premierChampFaux = champ;
      });

      // S'il y a une erreur, on place le curseur sur le premier champ faux
      if (premierChampFaux) {
        premierChampFaux.focus();
        return;
      }

      // Tout est bon : on garde l'envoi dans le navigateur (lu par l'admin)
      if (formulaire.dataset.enregistrer) enregistrer(formulaire);

      // … puis on affiche le message de succès
      const succes = document.getElementById(formulaire.dataset.succes);
      if (succes) {
        formulaire.hidden = true;
        succes.hidden = false;
        succes.focus();
      }
    });
  });

  /* Enregistre le formulaire dans le localStorage pour l'espace admin.
     data-enregistrer="newsletter" → clé « newsletter-inscrits »
     data-enregistrer="contact"    → clé « messages-contact »
     data-source="…" indique d'où vient l'envoi (ex. « Pied de page »). */
  function enregistrer(formulaire) {
    const cles = { newsletter: "newsletter-inscrits", contact: "messages-contact" };
    const cle = cles[formulaire.dataset.enregistrer];
    if (!cle) return;

    const donnees = new FormData(formulaire);
    const envoi = { source: formulaire.dataset.source || "", date: new Date().toISOString() };
    new Set(donnees.keys()).forEach(function (nom) {
      if (nom === "consentement") return;           // inutile à garder
      const valeurs = donnees.getAll(nom);
      envoi[nom] = valeurs.length > 1 ? valeurs : valeurs[0];
    });

    try {
      const tous = JSON.parse(localStorage.getItem(cle)) || [];
      tous.push(envoi);
      localStorage.setItem(cle, JSON.stringify(tous));
    } catch (erreur) { /* stockage bloqué : on ignore */ }
  }

  /* Renvoie le message d'erreur d'un champ ("" si tout va bien) */
  function trouverErreur(champ) {
    if (champ.type === "checkbox") {
      return champ.checked ? "" : "Merci de cocher cette case.";
    }
    if (champ.value.trim() === "") {
      return "Ce champ est obligatoire.";
    }
    if (champ.type === "email" && !champ.checkValidity()) {
      return "Cette adresse e-mail ne semble pas valide.";
    }
    return "";
  }
})();
