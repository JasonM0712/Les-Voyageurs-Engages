/* =========================================================
   FILTRES ET RECHERCHE (pages Destinations, Nos voyages, Blog)

   Dans le HTML :
   - la liste à filtrer :     <ul id="liste-voyages" data-liste-filtrable>
   - chaque élément :         <li data-categories="groupe trek">
   - les boutons de filtre :  <div data-filtres="liste-voyages">
                                <button data-filtre="tous">…
                                <button data-filtre="groupe">…
   - (option) la recherche :  <input data-recherche="liste-voyages">
   - (option) le compteur :   <span data-compteur="liste-voyages">
   - (option) message vide :  <p data-aucun-resultat="liste-voyages">
   ========================================================= */

(function () {
  const listes = document.querySelectorAll("[data-liste-filtrable]");

  listes.forEach(function (liste) {
    const id = liste.id;
    const elements = liste.querySelectorAll("[data-categories]");
    const boutons = document.querySelectorAll(`[data-filtres="${id}"] [data-filtre]`);
    const recherche = document.querySelector(`[data-recherche="${id}"]`);
    const compteur = document.querySelector(`[data-compteur="${id}"]`);
    const messageVide = document.querySelector(`[data-aucun-resultat="${id}"]`);

    let filtreActif = "tous";

    /* Affiche ou cache chaque élément selon le filtre et la recherche */
    function mettreAJour() {
      const texteCherche = recherche ? normaliser(recherche.value) : "";
      let nombreVisibles = 0;

      elements.forEach(function (element) {
        const categories = element.dataset.categories.split(" ");
        const bonFiltre = filtreActif === "tous" || categories.includes(filtreActif);
        const bonTexte = normaliser(element.textContent).includes(texteCherche);
        const visible = bonFiltre && bonTexte;

        element.hidden = !visible;
        if (visible) nombreVisibles++;
      });

      if (compteur) compteur.textContent = nombreVisibles;
      if (messageVide) messageVide.hidden = nombreVisibles > 0;
    }

    /* Clic sur un bouton de filtre */
    boutons.forEach(function (bouton) {
      bouton.addEventListener("click", function () {
        const valeur = bouton.dataset.filtre;

        // Recliquer sur le filtre déjà choisi = revenir à « tous »
        filtreActif = (valeur === filtreActif) ? "tous" : valeur;

        boutons.forEach(function (autre) {
          autre.setAttribute("aria-pressed", String(autre.dataset.filtre === filtreActif));
        });
        mettreAJour();
      });
    });

    /* Saisie dans la recherche */
    if (recherche) {
      recherche.addEventListener("input", mettreAJour);
    }

    mettreAJour();
  });

  /* Met en minuscules et enlève les accents (« Pérou » → « perou ») */
  function normaliser(texte) {
    return texte.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }
})();
