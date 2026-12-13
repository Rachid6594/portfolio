# Latitude — rationale

Direction retenue pour le portfolio d’Askia Rachid KONATE : **Latitude**. Le site se lit comme un instrument de relevé, pas comme un tableau de bord ni comme un motif « africain » plaqué. Une seule couleur chromatique, la latérite (la terre ferrugineuse du plateau), sert de repère d’enregistrement. Le reste est encre et papier. Le lieu est déjà dans le contenu — Ouagadougou — et la règle graduée du héros reprend ses coordonnées publiques (12°22′ N), sans ajouter de biographie.

## Ce que font les portfolios qui tiennent aujourd’hui

Les sélections d’[Awwwards](https://www.awwwards.com/), [Godly](https://godly.website/), [SiteInspire](https://www.siteinspire.com/) et [Bestfolios](https://bestfolios.com/) convergent : le travail prime, le décor se tait, la page s’ouvre sur une typographie assez grande pour porter le nom sans illustration d’appoint.

Références utilisées, et ce qui en a été gardé :

- **Brittany Chiang** — navigation fixe, filets, étiquettes en monospace, projets lisibles avant toute décoration. Ici : rail latéral, état courant marqué par un filet, métadonnées (rôle, stack, lieu) en IBM Plex Mono.
- **Lee Robinson** — clarté, peu de chrome, la performance fait partie du dessin. Ici : pas de grain animé (repeint permanent), images en `loading="lazy"` avec largeur et hauteur, une seule famille d’affichage.
- **Josh Comeau** — le mouvement explique quelque chose. Ici : le terminal tape le profil (déjà là, conservé), la règle du héros se trace à l’arrivée, les photos de cas s’approchent légèrement au survol. Rien ne boucle pour faire joli.
- **Rauno Freiberg** — un accent, beaucoup d’air, le détail comme signal de soin. Ici : la latérite n’habille pas les fonds ; elle souligne, focalise, et teinte le curseur du terminal.
- **Paco Coursey** et le champ **Ctrl K** des interfaces type **Linear** — la recherche est un instrument, pas un filtre caché. Ici : Ctrl K ouvre une palette centrée (pages, projets, technos), fermable à Échap, navigable au clavier.
- **Linear** — grille, filets 1 px, rayons courts, aucune ombre décorative au repos. L’ombre n’apparaît que le temps de la palette, pour la détacher du reste.

## Principes appliqués

- **Hiérarchie.** Le nom est le plus grand objet de l’accueil. Le rôle vient ensuite, en serif optique plus petit. Les titres de page, puis les titres de cas, puis le corps. Une seule chose crie.
- **Échelle typographique.** Fraunces (affichage, axe optique) pour le nom et les titres ; Outfit pour l’interface et le texte ; IBM Plex Mono pour les coordonnées, la stack, le terminal. Corps 17 px, interligne 1.55. Les labels mono sont en capitales, léger espacement, jamais sous 12 px.
- **Rythme 8 px.** Espacements, hauteurs de champ (48 px) et gouttières tombent sur 8, 16, 24, 32, 48, 64, 96.
- **Contraste WCAG AA.** Encre `#1C1915` sur papier `#F4F0E7`. Latérite texte `#8C3418` réservée aux labels sur papier, pas au petit texte blanc sur fond coloré. Les boutons pleins utilisent `#9A3E1C` avec un blanc cassé (contraste supérieur à 4,5:1). En sombre, le texte `#F3EEE6` sur `#101412`, l’accent `#F0C2A4` pour le texte, et un bouton dont le texte est sombre sur latérite claire. Le focus est un anneau 2 px, décalé, visible dans les deux thèmes.
- **Gestalt.** Proximité : métadonnées collées au titre, stack collée à l’action. Similarité : toutes les cartes de cas partagent le même squelette (image, pastille, titre, ligne, technologies). Continuité : la règle latérite relie le héros, l’état courant du menu et le curseur du terminal.
- **Couleur retenue.** Deux thèmes, une teinte. Pas de dégradé arc-en-ciel, pas des bandes du drapeau, pas de wax. Les logos de la stack gardent leurs couleurs de marque ; l’interface, non.
- **Mouvement utile, et `prefers-reduced-motion`.** L’arrivée de page est une courte translation. Elle disparaît si l’utilisateur demande moins de mouvement, de même que le zoom des photos et le tracé de la règle. Le curseur du terminal continue de clignoter : c’est l’état du champ, pas une animation d’ambiance.
- **La performance est un choix graphique.** HTML, CSS et JS statiques, sans build. Pas de librairie d’animation. Les images hors écran sont paresseuses et réservent leur place (`width` / `height`) pour éviter le saut. Les polices passent par `display=swap`.

## Ce qui rend ce dessin distinct

La plupart des portfolios d’ingénieurs copient soit le bleu nuit « terminal générique », soit une vitrine très blanche type produit SaaS. Latitude part du fait que le travail d’Askia reste souvent **sur la machine** (Mobile Money en local, Ollama, embeddings, edge) et **au Burkina**. La métaphore n’est pas le coucher de soleil : c’est le relevé. Coordonnées, filet, terminal, carte du parcours déjà présente. La latérite remplace le cobalt du thème précédent, qui rapprochait le site d’un dashboard quelconque.

Le rail et la page partagent la même toile. Le grand panneau arrondi posé sur un fond noir — la métaphore « application » — est retiré. Les cartes de projets deviennent des cas : l’image touche les bords, le texte tient en dessous, toute la carte est la cible du lien « Voir le projet ».

## Hors contenu

Aucun fait, chiffre, client ou témoignage n’a été ajouté. Les libellés d’interface ont été resserrés (le mot-clef du rail passe de « Journal » à « Portfolio »). Ollama, Mistral et Embeddings entrent dans la stack, parce qu’ils sont déjà dans les pages de projets. Les noms des trois langues comptées à l’accueil ne figurent nulle part dans les sources : un commentaire `TODO` les marque, sans liste inventée.
