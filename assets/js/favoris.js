/* =========================================================
   BOUTON FAVORI (page d'un voyage)
   <button data-favori="trek-perou" aria-pressed="false">
   Les favoris sont liés au compte du voyageur connecté
   (voir compte.js). Sans compte : on l'envoie se connecter.
   ========================================================= */

(function () {
  const boutons = document.querySelectorAll("[data-favori]");

  boutons.forEach(function (bouton) {
    const id = bouton.dataset.favori;
    const texte = bouton.querySelector(".favori__texte");

    function afficher(estFavori) {
      bouton.setAttribute("aria-pressed", String(estFavori));
      texte.textContent = estFavori ? "Dans vos favoris" : "Ajouter aux favoris";
    }

    // État au chargement : d'après le compte connecté
    const compte = compteConnecte();
    afficher(Boolean(compte && (compte.favoris || []).includes(id)));

    bouton.addEventListener("click", function () {
      if (!compteConnecte()) {
        location.href = "connexion.html";
        return;
      }
      const estFavori = bouton.getAttribute("aria-pressed") !== "true";
      afficher(estFavori);
      basculerFavori(id, estFavori);
    });
  });
})();
