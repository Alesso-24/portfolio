// Data layer for the "Documentación" section — university coursework, Spanish-only.
// Separate from content.ts (which is the bilingual EN/ES portfolio data) on purpose:
// this section is not part of the professional bilingual narrative.

export interface DocsTeamMember {
  name: string
  role: string
  bio?: string
  photo?: string
}

export interface DocsSubject {
  slug: string
  name: string
  tagline: string
  description: string
  team: DocsTeamMember[]
}

export const DOCS_SUBJECTS: DocsSubject[] = [
  {
    slug: 'produccion-electronica',
    name: 'Producción Electrónica',
    tagline: 'Producción de PCBs: diseño y fabricación con KiCad, MonoFab y Altium.',
    description:
      'Documentación de la materia: producción de placas de circuito impreso (PCB) con KiCad, MonoFab y Altium.',
    team: [
      {
        name: 'Alessandro Reyes',
        role: 'Ingeniería Mecatrónica · IBERO Puebla',
        bio: 'Estudiante de Mecatrónica enfocado en sistemas embebidos, IA aplicada y robótica.',
        photo: '/portfolio/images/team/alessandro.webp',
      },
      {
        name: 'Alexa Groot',
        role: 'Ingeniería Mecatrónica · IBERO Puebla',
        photo: '/portfolio/images/team/alexa.webp',
      },
    ],
  },
]

export interface DocsPractice {
  subjectSlug: string
  slug: string
  number: string
  title: string
  status: 'en-progreso' | 'completa'
  summary: string
}

export const DOCS_PRACTICES: DocsPractice[] = [
  {
    subjectSlug: 'produccion-electronica',
    slug: 'primera-placa-kicad',
    number: '01',
    title: 'Creación de PCBs',
    status: 'completa',
    summary: 'El proceso completo para producir una placa de circuito impreso: diseño en KiCad, trayectorias de fresado con mods y fabricación en MonoFab y Altium.',
  },
  {
    subjectSlug: 'produccion-electronica',
    slug: 'proyecto-kiro',
    number: '02',
    title: 'Proyecto Kiro',
    status: 'en-progreso',
    summary: 'Kiro: tamagotchi minimalista con PCB circular propia diseñada en Altium (XIAO RP2350, pantalla GC9A01, acelerómetro), con animaciones interactivas y firmware.',
  },
  {
    subjectSlug: 'produccion-electronica',
    slug: 'teoria-soldadura',
    number: '03',
    title: 'Teoría de soldadura',
    status: 'en-progreso',
    summary: 'Soldadura electrónica desde cero: cautín, estaño, pasta y esponja; THT, SMD y aire caliente; defectos y cómo comprobar cada unión.',
  },
]

export function getSubject(slug: string): DocsSubject | undefined {
  return DOCS_SUBJECTS.find((s) => s.slug === slug)
}

export function getPractices(subjectSlug: string): DocsPractice[] {
  return DOCS_PRACTICES.filter((p) => p.subjectSlug === subjectSlug)
}
