/* =========================================================
   FORMULAIRES (contact, newsletter, mon espace)
   Fonctionne sur tous les <form data-formulaire>.
   1. Vérifie chaque champ « required ».
   2. Affiche un message d'erreur sous le champ si besoin
      (dans l'élément qui a l'id « erreur-<id du champ> »).
   3. Si tout est bon : cache le formulaire et affiche le
      message de succès (l'élément dont l'id est dans data-succes).
   Prototype : aucune donnée n'est envoyée ni stockée.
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

      // Tout est bon : on affiche le message de succès
      const succes = document.getElementById(formulaire.dataset.succes);
      if (succes) {
        formulaire.hidden = true;
        succes.hidden = false;
        succes.focus();
      }
    });
  });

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
