/* =========================================================
   BOUTON FAVORI (page d'un voyage)
   <button data-favori="trek-perou" aria-pressed="false">
   Un clic ajoute ou retire le voyage des favoris.
   Le choix est gardé dans le navigateur (localStorage).
   ========================================================= */

(function () {
  const boutons = document.querySelectorAll("[data-favori]");

  boutons.forEach(function (bouton) {
    const cle = "favori-" + bouton.dataset.favori;
    const texte = bouton.querySelector(".favori__texte");

    function afficher(estFavori) {
      bouton.setAttribute("aria-pressed", String(estFavori));
      texte.textContent = estFavori ? "Dans vos favoris" : "Ajouter aux favoris";
    }

    // État au chargement de la page
    afficher(lire(cle) === "oui");

    bouton.addEventListener("click", function () {
      const estFavori = bouton.getAttribute("aria-pressed") !== "true";
      afficher(estFavori);
      ecrire(cle, estFavori ? "oui" : "non");
    });
  });

  /* localStorage peut être bloqué : on protège avec try / catch */
  function lire(cle) {
    try { return localStorage.getItem(cle); } catch (erreur) { return null; }
  }
  function ecrire(cle, valeur) {
    try { localStorage.setItem(cle, valeur); } catch (erreur) { /* on ignore */ }
  }
})();
