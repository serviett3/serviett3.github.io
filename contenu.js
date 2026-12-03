// Tout le texte du site est ici. Modifie, enregistre, recharge la page.
//
// Une page contient soit "lignes" (libellé / valeur / lien facultatif), soit "liste" (éléments à ouvrir).
// "fenetres" : les 4 petites fenêtres de côté (2 à gauche, puis 2 à droite).
//   Un nom sans extension est une vidéo de media/, un .jpg vient de img/.
// "fort: true" dans un élément de liste : étoile devant le nom.
// "fenetre" dans un élément de liste : remplace la 3e fenêtre quand il est ouvert.
const CONTENU = [
  {
    menu: "Profil",
    titre: "Informations",
    fenetres: ["i-v3comp", "empreinte.jpg", "oeil.jpg", "i-comp2"],
    lignes: [
      ["Nom", "Nohe Benac"],
      ["Métier", "Monteur vidéo"],
      ["Poste actuel", "Monteur vidéo, Velmore"],
      ["Formation", "BTS Audiovisuel, post-production"],
      ["Secteur", "Toulouse et sa région"],
      ["Permis", "B, véhiculé"],
      ["Instagram", "@5erviette", "https://www.instagram.com/5erviette/"],
      null,
      ["Logiciels", "DaVinci Resolve, Avid, Suite Adobe"],
      ["Langues", "Français, anglais C1, espagnol B2"],
    ],
    texte: "Monteur vidéo formé en post-production (BTS Audiovisuel), j'ai travaillé en alternance chez Truth Agence sur des contenus UGC pour les réseaux sociaux. Passé par un tournage Prime Video, je monte aujourd'hui les vidéos de la marque Velmore.",
  },
  {
    menu: "Expérience",
    titre: "Expérience",
    fenetres: ["i-blur-velmore", "silhouette.jpg", "i-tmns1", "i-oxy-denim"],
    liste: [
      {
        nom: "Velmore", date: "2026", fenetre: "i-regence",
        lignes: [["Poste", "Monteur vidéo"], ["Période", "2026, en cours"], ["Secteur", "Mode underground"], ["Format", "Séries de vidéos"], ["Diffusion", "Réseaux sociaux"], ["Compte", "@velmore.paris"]],
        texte: "Montage de séries de vidéos pour la collection de vêtements Velmore, diffusées sur les réseaux sociaux, dont les Artefacts Oxy Denim, Régence et Perfecto. Beaucoup d'autres vidéos sont à voir sur le compte Instagram de la marque.",
        actions: [{ nom: "Voir le compte Instagram", lien: "https://www.instagram.com/velmore.paris/" }],
      },
      {
        nom: "Truth Agence", date: "2025-26", fenetre: "truth.jpg",
        lignes: [["Poste", "Vidéaste, monteur"], ["Contrat", "Alternance, télétravail"], ["Période", "Nov. 2025 - juin 2026"], ["Fondateur", "Mohammed Dinuri"]],
        texte: "Création de contenus UGC pour les clients de l'agence marketing.",
        actions: [
          { nom: "Vidéo TikTok", lien: "https://www.tiktok.com/@boumchickentoulouse/video/7607185766178966806" },
          { nom: "Reel Instagram", lien: "https://www.instagram.com/p/Db3n206s8gw/" },
        ],
      },
      {
        nom: "La Main", date: "2025",
        lignes: [["Poste", "Monteur"], ["Format", "Documentaire"], ["Réalisation", "Pierre-Louis Martinel"], ["Montage", "4 jours"], ["Chaîne", "Planète Sciences Occitanie"]],
        actions: [{ nom: "Voir le documentaire sur YouTube", lien: "https://www.youtube.com/watch?v=1nyizlMgLBU" }],
      },
      {
        nom: "Carjackers", date: "2024", fort: true,
        lignes: [["Poste", "Stagiaire assistant monteur"], ["Format", "Film"], ["Diffusion", "Amazon Prime Video"]],
        actions: [{ nom: "Voir la bande-annonce officielle", lien: "https://www.youtube.com/watch?v=qLP6gvnnTXU" }],
      },
      {
        nom: "UB-Photographie", date: "2024",
        lignes: [["Poste", "Photographe commercial"], ["Contrat", "Saisonnier"]],
        actions: [{ nom: "Voir le compte Instagram", lien: "https://www.instagram.com/ub.photographies/" }],
      },
      {
        nom: "Autres", date: "2018-26",
        lignes: [
          ["2026", "Commis de cuisine, Rose Festival"],
          ["2025", "Livreur en scooter, Lady Sushi"],
          ["2024", "Équipier polyvalent, Auchan"],
          ["2023", "Équipier polyvalent, McDonald's"],
          ["2023", "Manutention, Chronofresh"],
          ["2022", "Commis de cuisine, Café du Commerce"],
          ["Vers 2021", "Logos pour des particuliers"],
          ["Vers 2021", "Tournoi de jeu vidéo au lycée"],
          ["Vers 2018", "Assistant régisseur, Rythm'nTaps"],
        ],
      },
    ],
  },
  {
    menu: "Projets",
    titre: "Projets",
    fenetres: ["i-regence", "i-lemonade", "i-perfecto", "i-tmnsprod1"],
    liste: [
      {
        nom: "Velmore", date: "2026", fenetre: "i-oxy-denim",
        lignes: [["Rôle", "Monteur vidéo"], ["Client", "Marque de vêtements"]],
        actions: [
          { nom: "Artefact Oxy Denim", video: "p-oxy-denim" },
          { nom: "Artefact Régence", video: "p-regence" },
          { nom: "Artefact Perfecto", video: "p-perfecto" },
          { nom: "D'autres vidéos sur Instagram", lien: "https://www.instagram.com/velmore.paris/" },
        ],
      },
    ],
  },
  {
    menu: "Formation",
    titre: "Formation",
    fenetres: ["circuit.jpg", "i-lemonade", "i-comp2", "oeil.jpg"],
    lignes: [
      ["2023-2025", "BTS Audiovisuel, post-production"],
      ["2021-2022", "Bac STMG"],
      ["2020", "Brevet de secouriste"],
      ["2018-2019", "Brevet des collèges"],
      null,
      ["Stage 2018", "Photographie, centre culturel St-Cyprien"],
      ["Stage 2017", "Photo et post-production, centre culturel Bellegarde"],
      ["Stage 2017", "Observation, cinéma Utopia Tournefeuille"],
    ],
  },
  {
    menu: "Compétences",
    titre: "Compétences",
    fenetres: ["i-tmns1", "onde.jpg", "circuit.jpg", "i-v3comp"],
    lignes: [
      ["Montage", "DaVinci Resolve, Avid Media Composer, Premiere Pro"],
      ["Effets", "After Effects"],
      ["Contenus", "Court-métrage, montage télé, UGC, TikTok, réseaux sociaux"],
      ["Image", "Photographie"],
      ["Bureautique", "Microsoft Office, Google Workspace"],
      ["PIX", "195 points"],
      null,
      ["Français", "Langue maternelle"],
      ["Anglais", "C1"],
      ["Espagnol", "B2"],
    ],
  },
];
