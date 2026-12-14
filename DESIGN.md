# Navette — rationale

Latitude restait un journal élégant : rail, cartes, une seule teinte, beaucoup d’air. La revue du propriétaire a raison : ce n’était pas une rupture. **Navette** remplace cette direction.

Le site est un métier à tisser. Le Faso Dan Fani — le coton tissé en bandes étroites, puis cousues — et le bogolan — le contraste boue / coton — deviennent un moteur graphique, pas un motif collé. Un canvas dessine des laizes de largeurs irrégulières, une trame fine, quelques marques géométriques abstraites (barres, pas un symbole sacré recopié). La souris déplace la navette sur la laize qu’elle survole. Le nom occupe une laize unie, pour que le contraste ne dépende pas du motif.

## Ce que les sites primés font, et ce qu’on n’a pas copié

Relevé 2026, pour le geste, pas pour le style d’un auteur :

- [G. Colombel, Site of the Day Awwwards, octobre 2026](https://www.awwwards.com/sites/g-colombel-portfolio-2026) — plein écran, interaction à la souris, transitions. Ici : la navette suit le pointeur ; pas de preloader, pas de WebGL.
- [Victor Furuya ’26](https://hireadrian.com/award-winning-websites/) — la typographie est le layout, les projets sont numérotés comme un instrument. Ici : Syne en très grand, le nom est la page.
- [Benjamin Righetti](https://www.awwwards.com/sites/benjamin-righetti) — défilement qui mélange vertical et horizontal. Ici : les projets phares sont une bande horizontale au bureau (la molette la fait avancer tant qu’il reste du chemin, puis la page reprend). Au téléphone, les mêmes projets s’empilent : pas de scroll piégé.
- [Jesper Landberg](https://www.awwwards.com/sites/jesper-landberg-2) et [Maria Vasilyeva, SOTD octobre 2026](https://www.awwwards.com/sites/maria-vasilyeva-portfolio) — galerie et menu comme espaces, pas comme tableau de bord.
- Godly, SiteInspire, Bestfolios : le plein cadre et une idée tenable d’un bout à l’autre. On n’empile pas curseur custom, smooth-scroll forcé et Three.js.

Le rail latéral et les cartes uniformes disparaissent. La navigation est une barre fine, ou un menu plein écran au téléphone. Les fiches s’ouvrent en images bord à bord.

## Principes tenus

- **Hiérarchie.** Une seule chose crie : le nom, sur une laize unie. Le rôle, puis les bandes de projets, puis le texte.
- **Contraste WCAG AA.** Le texte de lecture ne repose pas sur le motif. Encre `#1A120E` sur coton `#F3EBDD`. Bande de repères : `#F8F1E8` sur `#6E2416`. En sombre, `#F6EFE6` sur `#100D0C`. Les boutons pleins : `#FFF8F3` sur `#8E2E1C`. Focus 2 px, décalé.
- **Rythme.** Le pas reste de 8 px. Les laizes, elles, sont irrégulières : c’est le tissage, pas la grille de l’interface.
- **Mouvement utile.** La navette montre où est le pointeur. L’arrivée du nom est une montée courte. `prefers-reduced-motion` fige le tissu (un seul dessin), coupe l’aimant des boutons, le défilement animé et les révélations. Le curseur système reste en place.
- **Clavier.** Liens réels, menu plein écran piégé, Échap, Ctrl K, états `aria-current`. La bande horizontale ne vole la molette qu’entre ses deux bouts.
- **Performance.** Canvas 2D mis en cache : le tissu est dessiné une fois, seule la navette bouge. Pas de librairie. Images paresseuses, dimensions réservées. Polices en `display=swap`.

## Distinctif

Un portfolio d’ingénieur primé est souvent noir, blanc, et une typo grotesque. Navette prend le métier à tisser burkinabè comme structure : des bandes, une navette, un contraste de boue et de coton. Le terminal, la recherche et les fiches restent. Le lieu affiché est toujours Ouagadougou, avec la coordonnée publique 12°22′ N déjà utilisée comme repère, pas comme biographie nouvelle.

## Hors contenu

Aucun fait, client, chiffre ou témoignage ajouté. Ollama, Mistral et Embeddings restent dans la stack. Les trois langues comptées ne sont toujours pas nommées : le commentaire `TODO` demeure.
