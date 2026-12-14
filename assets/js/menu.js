/* =========================================================
   MENU MOBILE
   Ouvre / ferme le menu quand on clique sur le bouton « burger ».
   ========================================================= */

(function () {
  const bouton = document.querySelector(".entete__bouton-menu");
  const menu = document.querySelector(".entete__menu");
  if (!bouton || !menu) return;

  function fermerMenu() {
    menu.classList.remove("entete__menu--ouvert");
    bouton.setAttribute("aria-expanded", "false");
    bouton.setAttribute("aria-label", "Ouvrir le menu");
  }

  bouton.addEventListener("click", function () {
    const estOuvert = menu.classList.toggle("entete__menu--ouvert");
    bouton.setAttribute("aria-expanded", String(estOuvert));
    bouton.setAttribute("aria-label", estOuvert ? "Fermer le menu" : "Ouvrir le menu");
  });

  // On ferme le menu quand on clique sur un lien
  menu.querySelectorAll("a").forEach(function (lien) {
    lien.addEventListener("click", fermerMenu);
  });
})();
