/** Active la page d'attente tant que le site n'est pas officiellement ouvert. */
// Le choix le plus sûr avant l'ouverture est de masquer le site. Le site ne
// devient public que lorsque la variable est explicitement passée à "false".
// Ainsi, `npm run dev` affiche également la page d'attente sans configuration.
export const isSitePreview = import.meta.env.VITE_SITE_PREVIEW !== 'false'
