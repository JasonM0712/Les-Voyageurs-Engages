/* =========================================================
   AVIS DES VOYAGEURS (page d'accueil)

   1. Le bouton « Partager mon voyage » ouvre / ferme le formulaire.
   2. Le visiteur ajoute jusqu'à 5 photos (réduites à 800 px).
   3. À l'envoi : vérification, puis l'avis s'ajoute en haut de la liste
      et la note moyenne est recalculée.
   4. Les photos de chaque avis défilent dans un carrousel
      (glisser au doigt ou cliquer sur les flèches).
   5. Les avis publiés sont gardés dans le navigateur (localStorage).

   Prototype : un avis n'est visible que sur l'ordinateur qui l'a publié.
   Version réelle : envoi au serveur de l'agence, avec modération.
   ========================================================= */

(function () {
  const section = document.querySelector("[data-avis]");
  if (!section) return;

  const CLE_STOCKAGE = "avis-voyageurs";
  const NOMBRE_MAX_PHOTOS = 5;
  const TAILLE_MAX_PHOTO = 800;          // largeur ou hauteur max, en pixels
  const POIDS_MAX = 10 * 1024 * 1024;    // 10 Mo par photo

  const liste = section.querySelector("[data-liste-avis]");
  const boutonOuvrir = section.querySelector("[data-ouvrir-publier]");
  const panneau = section.querySelector("[data-publier]");
  const formulaire = section.querySelector("[data-formulaire-avis]");
  const champPhotos = formulaire.querySelector("#avis-photos");
  const miniatures = formulaire.querySelector("[data-miniatures]");
  const champCommentaire = formulaire.querySelector("#avis-commentaire");
  const compteur = formulaire.querySelector("[data-compteur-caracteres]");
  const message = section.querySelector("[data-avis-merci]");

  let photos = []; // photos choisies, déjà réduites (texte « data:image/jpeg… »)

  /* ---------- Démarrage ---------- */
  lireAvis().forEach(function (avis) {
    liste.prepend(creerCarte(avis, false));
  });
  liste.querySelectorAll("[data-carrousel]").forEach(activerCarrousel);
  mettreAJourMoyenne();

  // Lien « …index.html#partager » (depuis Mon espace) : on ouvre le formulaire
  if (window.location.hash === "#partager") ouvrirFormulaire(true);

  /* ---------- Ouvrir / fermer le formulaire ---------- */
  boutonOuvrir.addEventListener("click", function () {
    ouvrirFormulaire(panneau.hidden);
  });

  function ouvrirFormulaire(ouvrir) {
    panneau.hidden = !ouvrir;
    boutonOuvrir.setAttribute("aria-expanded", String(ouvrir));
    boutonOuvrir.textContent = ouvrir ? "Fermer" : "Partager mon voyage";
    if (ouvrir) {
      message.hidden = true;
      formulaire.querySelector("#avis-prenom").focus();
    }
  }

  /* ---------- Compteur de caractères ---------- */
  champCommentaire.addEventListener("input", function () {
    compteur.textContent = `${champCommentaire.value.length} / ${champCommentaire.maxLength}`;
  });

  /* ---------- Ajout de photos ---------- */
  champPhotos.addEventListener("change", function () {
    afficherErreur("avis-photos", "");
    const fichiers = Array.from(champPhotos.files);
    champPhotos.value = ""; // permet de rechoisir la même photo plus tard

    fichiers.forEach(function (fichier) {
      if (photos.length >= NOMBRE_MAX_PHOTOS) {
        afficherErreur("avis-photos", `${NOMBRE_MAX_PHOTOS} photos maximum.`);
        return;
      }
      if (!fichier.type.startsWith("image/")) {
        afficherErreur("avis-photos", `« ${fichier.name} » n'est pas une image.`);
        return;
      }
      if (fichier.size > POIDS_MAX) {
        afficherErreur("avis-photos", `« ${fichier.name} » dépasse 10 Mo.`);
        return;
      }
      photos.push(""); // on réserve la place tout de suite (garde l'ordre choisi)
      const position = photos.length - 1;
      reduirePhoto(fichier, function (resultat) {
        photos[position] = resultat;
        afficherMiniatures();
      });
    });
  });

  /* Affiche les miniatures avec un bouton × pour retirer une photo */
  function afficherMiniatures() {
    miniatures.innerHTML = "";
    photos.forEach(function (photo, index) {
      if (!photo) return; // photo encore en cours de réduction
      const bloc = document.createElement("div");
      bloc.className = "miniature";

      const image = document.createElement("img");
      image.className = "miniature__image";
      image.src = photo;
      image.alt = `Photo ${index + 1}`;

      const retirer = document.createElement("button");
      retirer.type = "button";
      retirer.className = "miniature__retirer";
      retirer.textContent = "×";
      retirer.setAttribute("aria-label", `Retirer la photo ${index + 1}`);
      retirer.addEventListener("click", function () {
        photos.splice(index, 1);
        afficherErreur("avis-photos", "");
        afficherMiniatures();
      });

      bloc.append(image, retirer);
      miniatures.append(bloc);
    });
  }

  /* ---------- Envoi du formulaire ---------- */
  formulaire.addEventListener("submit", function (evenement) {
    evenement.preventDefault();

    const prenom = formulaire.querySelector("#avis-prenom");
    const voyage = formulaire.querySelector("#avis-voyage");
    const note = formulaire.querySelector('input[name="note"]:checked');
    const accord = formulaire.querySelector("#avis-accord");

    const erreurs = {
      "avis-prenom": prenom.value.trim() ? "" : "Merci d'indiquer votre prénom.",
      "avis-voyage": voyage.value ? "" : "Merci de choisir votre voyage.",
      "avis-note": note ? "" : "Merci de donner une note.",
      "avis-commentaire": champCommentaire.value.trim().length >= 20 ? "" : "Votre commentaire doit faire au moins 20 caractères.",
      "avis-accord": accord.checked ? "" : "Merci de cocher cette case pour publier."
    };

    let premiereErreur = null;
    Object.keys(erreurs).forEach(function (id) {
      afficherErreur(id, erreurs[id]);
      if (erreurs[id] && !premiereErreur) premiereErreur = id;
    });
    if (premiereErreur) {
      const cible = premiereErreur === "avis-note"
        ? formulaire.querySelector('input[name="note"]')
        : document.getElementById(premiereErreur);
      cible.focus();
      return;
    }

    const avis = {
      prenom: prenom.value.trim(),
      voyage: voyage.value,
      note: Number(note.value),
      commentaire: champCommentaire.value.trim(),
      photos: photos.filter(Boolean),
      date: new Date().toLocaleDateString("fr-FR", { month: "long", year: "numeric" })
    };

    const carte = creerCarte(avis, true);
    liste.prepend(carte);
    const carrousel = carte.querySelector("[data-carrousel]");
    if (carrousel) activerCarrousel(carrousel);
    mettreAJourMoyenne();
    const enregistre = enregistrerAvis(avis);

    // On vide et on ferme le formulaire
    formulaire.reset();
    photos = [];
    afficherMiniatures();
    compteur.textContent = `0 / ${champCommentaire.maxLength}`;
    ouvrirFormulaire(false);

    message.hidden = false;
    message.textContent = enregistre
      ? "Merci ! Votre avis est publié, vous le retrouvez en haut de la liste."
      : "Merci ! Votre avis est affiché, mais il n'a pas pu être gardé dans ce navigateur (photos trop lourdes ou stockage bloqué).";
    message.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  /* =========================================================
     CARROUSEL : flèches + compteur « 1 / 3 »
     Le glissement au doigt est géré par le CSS (scroll-snap).
     ========================================================= */
  function activerCarrousel(carrousel) {
    const piste = carrousel.querySelector(".carrousel__piste");
    const precedent = carrousel.querySelector(".carrousel__bouton--precedent");
    const suivant = carrousel.querySelector(".carrousel__bouton--suivant");
    const compteurPhotos = carrousel.querySelector(".carrousel__compteur");
    const total = piste.children.length;

    function photoActuelle() {
      return Math.round(piste.scrollLeft / piste.clientWidth);
    }

    function mettreAJour() {
      const index = photoActuelle();
      compteurPhotos.textContent = `${index + 1} / ${total}`;
      precedent.disabled = index === 0;
      suivant.disabled = index === total - 1;
    }

    precedent.addEventListener("click", function () {
      piste.scrollTo({ left: (photoActuelle() - 1) * piste.clientWidth });
    });
    suivant.addEventListener("click", function () {
      piste.scrollTo({ left: (photoActuelle() + 1) * piste.clientWidth });
    });
    piste.addEventListener("scroll", mettreAJour);

    // Une seule photo : pas besoin du compteur
    compteurPhotos.hidden = total === 1;

    mettreAJour();
  }

  /* =========================================================
     FONCTIONS UTILES
     ========================================================= */

  /* Crée la carte HTML d'un avis (textContent = pas d'injection de code) */
  function creerCarte(avis, estNouveau) {
    const element = document.createElement("li");
    element.dataset.note = avis.note;

    // Compatibilité : anciens avis enregistrés avec une seule photo
    const listePhotos = avis.photos || (avis.photo ? [avis.photo] : []);

    const carte = document.createElement("article");
    carte.className = "avis"
      + (listePhotos.length === 0 ? " avis--sans-photo" : "")
      + (estNouveau ? " avis--nouveau" : "");

    if (listePhotos.length > 0) {
      carte.append(creerCarrousel(listePhotos, avis));
    }

    const contenu = document.createElement("div");
    contenu.className = "avis__contenu";

    const etoiles = document.createElement("p");
    etoiles.className = "etoiles";
    etoiles.textContent = "★".repeat(avis.note) + "☆".repeat(5 - avis.note);
    etoiles.setAttribute("aria-label", `Note : ${avis.note} sur 5`);

    const commentaire = document.createElement("blockquote");
    commentaire.className = "avis__commentaire";
    commentaire.textContent = `« ${avis.commentaire} »`;

    const auteur = document.createElement("p");
    auteur.className = "avis__auteur";
    const nom = document.createElement("strong");
    nom.textContent = avis.prenom;
    const details = document.createElement("span");
    details.textContent = `${avis.voyage} · ${avis.date}`;
    auteur.append(nom, details);

    contenu.append(etoiles, commentaire, auteur);
    carte.append(contenu);
    element.append(carte);
    return element;
  }

  /* Crée le carrousel de photos d'un avis (même HTML que dans index.html) */
  function creerCarrousel(listePhotos, avis) {
    const carrousel = document.createElement("div");
    carrousel.className = "carrousel";
    carrousel.dataset.carrousel = "";

    const piste = document.createElement("div");
    piste.className = "carrousel__piste";
    listePhotos.forEach(function (photo, index) {
      const image = document.createElement("img");
      image.className = "carrousel__photo";
      image.src = photo;
      image.alt = `Photo ${index + 1} du voyage de ${avis.prenom} : ${avis.voyage}`;
      piste.append(image);
    });

    const precedent = document.createElement("button");
    precedent.type = "button";
    precedent.className = "carrousel__bouton carrousel__bouton--precedent";
    precedent.setAttribute("aria-label", "Photo précédente");
    precedent.textContent = "‹";

    const suivant = document.createElement("button");
    suivant.type = "button";
    suivant.className = "carrousel__bouton carrousel__bouton--suivant";
    suivant.setAttribute("aria-label", "Photo suivante");
    suivant.textContent = "›";

    const compteurPhotos = document.createElement("p");
    compteurPhotos.className = "carrousel__compteur";

    carrousel.append(piste, precedent, suivant, compteurPhotos);
    return carrousel;
  }

  /* Recalcule la note moyenne à partir de tous les avis de la liste */
  function mettreAJourMoyenne() {
    const notes = Array.from(liste.querySelectorAll("[data-note]")).map(function (el) {
      return Number(el.dataset.note);
    });
    const moyenne = notes.reduce(function (a, b) { return a + b; }, 0) / notes.length;
    const arrondi = Math.round(moyenne);

    section.querySelector("[data-moyenne]").textContent = moyenne.toFixed(1).replace(".", ",");
    section.querySelector("[data-nombre-avis]").textContent = notes.length;
    section.querySelector("[data-etoiles-moyenne]").textContent = "★".repeat(arrondi) + "☆".repeat(5 - arrondi);
  }

  /* Affiche (ou efface) le message d'erreur sous un champ */
  function afficherErreur(id, texte) {
    const zone = document.getElementById("erreur-" + id);
    if (zone) zone.textContent = texte;
    const champ = document.getElementById(id);
    if (champ && champ.classList.contains("formulaire__saisie")) {
      champ.classList.toggle("formulaire__saisie--erreur", texte !== "");
    }
  }

  /* Réduit une photo avec un <canvas> et la renvoie en JPEG */
  function reduirePhoto(fichier, quandCestPret) {
    const lecteur = new FileReader();
    lecteur.onload = function () {
      const image = new Image();
      image.onload = function () {
        const ratio = Math.min(1, TAILLE_MAX_PHOTO / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * ratio);
        canvas.height = Math.round(image.height * ratio);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        quandCestPret(canvas.toDataURL("image/jpeg", 0.7));
      };
      image.src = lecteur.result;
    };
    lecteur.readAsDataURL(fichier);
  }

  /* localStorage peut être bloqué ou plein : on protège avec try / catch */
  function lireAvis() {
    try { return JSON.parse(localStorage.getItem(CLE_STOCKAGE)) || []; }
    catch (erreur) { return []; }
  }

  function enregistrerAvis(avis) {
    try {
      const tous = lireAvis();
      tous.push(avis);
      localStorage.setItem(CLE_STOCKAGE, JSON.stringify(tous));
      return true;
    } catch (erreur) {
      return false;
    }
  }
})();
