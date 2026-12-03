// Fuente única del paquete público de skills (spec: el nombre del
// repositorio sale de aquí, no se repite en cada página).
// Paquete: https://github.com/LinaPSP/arquitectura-declarativa-skills
// (carpeta `skills/<slug>/`, instalable con el CLI `skills`).

export const SKILLS_REPO_SLUG = 'LinaPSP/arquitectura-declarativa-skills';

export const SKILLS_REPO_URL = `https://github.com/${SKILLS_REPO_SLUG}`;

export const SKILLS_PACK_INSTALL = `npx skills add ${SKILLS_REPO_SLUG}`;

/** Comando que instala un solo skill del paquete. */
export const skillInstallCommand = (slug: string): string =>
  `npx skills add ${SKILLS_REPO_SLUG} --skill ${slug}`;

/** Carpeta del skill en GitHub. */
export const skillRepoUrl = (slug: string): string =>
  `${SKILLS_REPO_URL}/tree/main/skills/${slug}`;
