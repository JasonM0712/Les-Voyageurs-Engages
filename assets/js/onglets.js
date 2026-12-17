/* =========================================================
   ONGLETS (page Mon espace voyageur)
   - Les boutons du menu ont role="tab" et aria-controls="<id du panneau>".
   - Les panneaux ont role="tabpanel".
   - Un lien avec data-ouvrir-onglet="<id du panneau>" ouvre aussi l'onglet
     (ex. la tuile « 3 voyages favoris » ouvre « Mes favoris »).
   - Une adresse comme espace-client.html#favoris ouvre directement l'onglet.
   ========================================================= */

(function () {
  const onglets = document.querySelectorAll('[role="tab"]');
  if (onglets.length === 0) return;

  function ouvrirOnglet(idPanneau) {
    onglets.forEach(function (onglet) {
      const estChoisi = onglet.getAttribute("aria-controls") === idPanneau;
      onglet.setAttribute("aria-selected", String(estChoisi));
      onglet.tabIndex = estChoisi ? 0 : -1;
      document.getElementById(onglet.getAttribute("aria-controls")).hidden = !estChoisi;
    });
  }

  // Clic sur un onglet
  onglets.forEach(function (onglet) {
    onglet.addEventListener("click", function () {
      ouvrirOnglet(onglet.getAttribute("aria-controls"));
    });
  });

  // Flèches haut/bas/gauche/droite pour passer d'un onglet à l'autre (clavier)
  onglets.forEach(function (onglet, index) {
    onglet.addEventListener("keydown", function (evenement) {
      let suivant = null;
      if (evenement.key === "ArrowDown" || evenement.key === "ArrowRight") suivant = onglets[(index + 1) % onglets.length];
      if (evenement.key === "ArrowUp" || evenement.key === "ArrowLeft") suivant = onglets[(index - 1 + onglets.length) % onglets.length];
      if (suivant) {
        evenement.preventDefault();
        suivant.focus();
        suivant.click();
      }
    });
  });

  // Liens qui ouvrent un onglet
  document.querySelectorAll("[data-ouvrir-onglet]").forEach(function (lien) {
    lien.addEventListener("click", function (evenement) {
      evenement.preventDefault();
      ouvrirOnglet(lien.dataset.ouvrirOnglet);
      window.scrollTo({ top: 0 });
    });
  });

  // Ouvrir l'onglet indiqué dans l'adresse (#favoris…)
  const idDansAdresse = window.location.hash.replace("#", "");
  if (idDansAdresse && document.getElementById(idDansAdresse)) {
    ouvrirOnglet(idDansAdresse);
  }
})();
