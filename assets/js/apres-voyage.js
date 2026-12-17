/* =========================================================
   PAGE APRÈS VOYAGE
   1. Prénom dans le titre (lu dans l'adresse : ?prenom=Camille)
   2. Quiz « Prochaine envie » (questions dans quiz-donnees.js)
      → le résultat est enregistré pour le tableau de bord admin
   3. Bouton « Copier » du code de parrainage
   ========================================================= */

(function () {

  /* =========================================================
     1. PRÉNOM
     Dans la vraie version, l'e-mail Brevo envoyé après le voyage
     contient un lien du type apres-voyage.html?prenom=Camille
     ========================================================= */
  const parametres = new URLSearchParams(window.location.search);
  const prenom = parametres.get("prenom");

  if (prenom) {
    const zonePrenom = document.querySelector("[data-prenom]");
    if (zonePrenom) zonePrenom.textContent = prenom; // textContent : pas d'injection de code

    // Le code de parrainage reprend le prénom (sans accents ni espaces)
    const champCode = document.querySelector("[data-code-parrainage]");
    if (champCode) {
      const propre = prenom.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z]/g, "").toUpperCase();
      if (propre) champCode.value = propre + "-ENGAGE";
    }
  }

  /* =========================================================
     2. QUIZ
     ========================================================= */
  const quiz = document.querySelector("[data-quiz]");

  if (quiz && typeof QUIZ_QUESTIONS !== "undefined") {
    const zoneEtape = quiz.querySelector("[data-quiz-etape]");
    const compteur = quiz.querySelector("[data-quiz-compteur]");
    const barre = quiz.querySelector("[data-quiz-progression]");
    const zoneQuestion = quiz.querySelector("[data-quiz-question]");
    const zoneOptions = quiz.querySelector("[data-quiz-options]");
    const boutonPrecedent = quiz.querySelector("[data-quiz-precedent]");
    const boutonSuivant = quiz.querySelector("[data-quiz-suivant]");
    const zoneResultat = quiz.querySelector("[data-quiz-resultat]");
    const boutonRecommencer = quiz.querySelector("[data-quiz-recommencer]");

    const total = QUIZ_QUESTIONS.length;
    let etape = 0;        // 0 = première question
    let reponses = [];    // indice de la réponse choisie à chaque question, ex. [1, 1, 0, 2]
    let destinationLibre = "";  // destination écrite par le voyageur (réponse « à écrire »)

    /* ---------- Afficher la question en cours ---------- */
    function afficherQuestion() {
      const question = QUIZ_QUESTIONS[etape];

      // Compteur + barre de progression
      compteur.textContent = `Question ${etape + 1} sur ${total}`;
      barre.style.width = ((etape + 1) / total * 100) + "%";

      // La question et ses réponses (un bouton radio par réponse)
      zoneQuestion.textContent = question.question;
      zoneOptions.innerHTML = "";
      question.reponses.forEach(function (reponse, index) {
        const option = document.createElement("label");
        option.className = "quiz__option";

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "reponse";
        radio.value = index;
        radio.className = "quiz__radio";
        radio.checked = reponses[etape] === index;
        radio.addEventListener("change", function () {
          reponses[etape] = index;
          afficherChampLibre();
          mettreAJourBoutonSuivant();
          // Réponse « à écrire » : on place le curseur dans le champ
          if (reponse.libre) zoneQuestion.parentElement.querySelector("[data-quiz-libre-champ]").focus();
        });

        const texte = document.createElement("span");
        texte.className = "quiz__option-texte";
        texte.textContent = reponse.texte;

        option.append(radio, texte);
        zoneOptions.append(option);
      });

      // Champ texte pour écrire sa destination (si la question en a un)
      if (question.reponses.some(function (r) { return r.libre; })) {
        zoneOptions.after(creerChampLibre());
      }
      afficherChampLibre();

      // Boutons
      boutonPrecedent.hidden = etape === 0;
      boutonSuivant.textContent = etape === total - 1 ? "Voir mon résultat →" : "Question suivante →";
      mettreAJourBoutonSuivant();
    }

    /* ---------- Champ « écrivez votre destination » ---------- */
    function creerChampLibre() {
      const ancien = quiz.querySelector("[data-quiz-libre]");
      if (ancien) ancien.remove();

      const bloc = document.createElement("div");
      bloc.className = "quiz__libre";
      bloc.dataset.quizLibre = "";

      const label = document.createElement("label");
      label.className = "quiz__libre-label";
      label.htmlFor = "destination-libre";
      label.textContent = "Quelle destination vous fait envie ?";

      const champ = document.createElement("input");
      champ.className = "quiz__libre-champ formulaire__saisie";
      champ.type = "text";
      champ.id = "destination-libre";
      champ.maxLength = 40;
      champ.placeholder = "Ex. : Japon, Islande, Écosse…";
      champ.value = destinationLibre;
      champ.dataset.quizLibreChamp = "";
      champ.addEventListener("input", function () {
        destinationLibre = champ.value;
        mettreAJourBoutonSuivant();
      });

      bloc.append(label, champ);
      return bloc;
    }

    /* Le champ ne s'affiche que si la réponse « à écrire » est choisie */
    function afficherChampLibre() {
      const bloc = quiz.querySelector("[data-quiz-libre]");
      if (!bloc) return;
      const question = QUIZ_QUESTIONS[etape];
      const choisie = question.reponses[reponses[etape]];
      bloc.hidden = !(choisie && choisie.libre);
      // Sur une question sans réponse libre, on retire le champ
      if (!question.reponses.some(function (r) { return r.libre; })) bloc.remove();
    }

    /* Une réponse est valable si elle est choisie (et écrite si besoin) */
    function reponseValide() {
      const choisie = QUIZ_QUESTIONS[etape].reponses[reponses[etape]];
      if (!choisie) return false;
      if (choisie.libre) return destinationLibre.trim().length > 0;
      return true;
    }

    function mettreAJourBoutonSuivant() {
      boutonSuivant.disabled = !reponseValide();
    }

    /* ---------- Suivant / Précédent ---------- */
    boutonSuivant.addEventListener("click", function () {
      if (!reponseValide()) return;
      if (etape < total - 1) {
        etape++;
        afficherQuestion();
        zoneQuestion.focus();
      } else {
        afficherResultat();
      }
    });

    boutonPrecedent.addEventListener("click", function () {
      etape--;
      afficherQuestion();
      zoneQuestion.focus();
    });

    /* ---------- Résultat ---------- */
    function calculerProfil() {
      const scores = {};
      reponses.forEach(function (indexReponse, indexQuestion) {
        const profil = QUIZ_QUESTIONS[indexQuestion].reponses[indexReponse].profil;
        if (!profil) return;   // question « destination » : ne compte pas pour le profil
        scores[profil] = (scores[profil] || 0) + 1;
      });
      // En cas d'égalité, c'est la réponse à la 1re question qui l'emporte
      let gagnant = QUIZ_QUESTIONS[0].reponses[reponses[0]].profil;
      Object.keys(scores).forEach(function (profil) {
        if (scores[profil] > scores[gagnant]) gagnant = profil;
      });
      return gagnant;
    }

    function afficherResultat() {
      const cle = calculerProfil();
      const profil = QUIZ_PROFILS[cle];

      quiz.querySelector("[data-quiz-profil]").textContent = profil.nom;
      quiz.querySelector("[data-quiz-description]").textContent = profil.description;
      quiz.querySelector("[data-quiz-idee]").textContent = profil.idee;

      enregistrerResultat(cle, reponses, destinationChoisieLibre());

      zoneEtape.hidden = true;
      zoneResultat.hidden = false;
      quiz.querySelector("[data-quiz-profil]").focus();
    }

    /* La destination écrite, seulement si la réponse « à écrire » a été choisie */
    function destinationChoisieLibre() {
      let texte = "";
      reponses.forEach(function (indexReponse, indexQuestion) {
        const reponse = QUIZ_QUESTIONS[indexQuestion].reponses[indexReponse];
        if (reponse && reponse.libre) texte = destinationLibre.trim();
      });
      return texte;
    }

    /* Enregistre le résultat dans le navigateur : l'admin (admin.html) le lit */
    function enregistrerResultat(profil, listeReponses, libre) {
      try {
        const tous = JSON.parse(localStorage.getItem(QUIZ_CLE_STOCKAGE)) || [];
        const resultat = { profil: profil, reponses: listeReponses.slice(), date: new Date().toISOString() };
        if (libre) resultat.destinationLibre = libre;
        tous.push(resultat);
        localStorage.setItem(QUIZ_CLE_STOCKAGE, JSON.stringify(tous));
      } catch (erreur) { /* stockage bloqué : on ignore */ }
    }

    /* ---------- Recommencer ---------- */
    boutonRecommencer.addEventListener("click", function () {
      etape = 0;
      reponses = [];
      destinationLibre = "";
      zoneResultat.hidden = true;
      zoneEtape.hidden = false;
      afficherQuestion();
      zoneQuestion.focus();
    });

    // Démarrage
    afficherQuestion();
  }

  /* =========================================================
     3. COPIER LE CODE DE PARRAINAGE
     ========================================================= */
  const formParrainage = document.querySelector("[data-parrainage]");

  if (formParrainage) {
    const champCode = formParrainage.querySelector("[data-code-parrainage]");
    const message = formParrainage.querySelector("[data-message-copie]");

    formParrainage.addEventListener("submit", function (evenement) {
      evenement.preventDefault();

      // Méthode moderne (navigateur récent, page en https ou en local)
      if (navigator.clipboard) {
        navigator.clipboard.writeText(champCode.value)
          .then(function () { message.textContent = "Code copié !"; })
          .catch(copierAncienneMethode);
      } else {
        copierAncienneMethode();
      }
    });

    // Solution de secours : on sélectionne le texte du champ
    function copierAncienneMethode() {
      champCode.select();
      message.textContent = "Code sélectionné : faites Ctrl + C pour le copier.";
    }
  }
})();
