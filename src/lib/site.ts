export const profileTitle = 'Senior SDET · QA Lead · SRE';
export const veraApp = 'https://vera.thevirginia.site/';
export const sections = {
  '/playground': [
    'QA Playground',
    'QA Playground',
    'Run Playwright in Chromium, inspect results and diagnose a checkout regression.',
    'Ejecutá Playwright en Chromium y detectá una regresión en el carrito.',
  ],
  '/': [
    profileTitle,
    profileTitle,
    'Explore QA leadership, Playwright automation, Kubernetes on AWS and practical AI testing with Gaston Genaud.',
    'Conocé cómo lidero equipos de QA, automatizo con Playwright y ejecuto pruebas en Kubernetes sobre AWS.',
  ],
  '/projects': [
    'Projects',
    'Proyectos',
    'Explore software projects, interactive CI diagrams and real Playwright results.',
    'Explorá proyectos, diagramas interactivos de CI y resultados reales de Playwright.',
  ],
  '/publications': [
    'Guides',
    'Guías',
    'Practical guides on QA, AI and test infrastructure.',
    'Guías prácticas sobre QA, IA e infraestructura de pruebas.',
  ],
  '/lab': [
    'Lab',
    'Laboratorio',
    'Home automation, keyboards and personal experiments.',
    'Domótica, teclados y experimentos personales.',
  ],
  '/studio': [
    'Photography',
    'Fotografía',
    'Portraits, landscapes and travel photography from Buenos Aires.',
    'Retratos, paisajes y fotografía de viajes desde Buenos Aires.',
  ],
  '/servicios': [
    'Services',
    'Servicios',
    'Websites, online stores and custom systems for businesses.',
    'Webs, tiendas y sistemas a medida para comercios.',
  ],
  '/contact': [
    'Contact',
    'Contacto',
    'Contact Gaston Genaud about a job, a project or a collaboration.',
    'Contactá a Gaston Genaud por una oportunidad, un proyecto o una colaboración.',
  ],
  '/cv': [
    'Interactive resume',
    'CV interactivo',
    'Explore experience in test automation, cloud and QA leadership since 2018.',
    'Recorré mi experiencia en automatización, nube y liderazgo de QA desde 2018.',
  ],
} as const;
export type Section = keyof typeof sections;
export const localPath = (path: string, es: boolean) =>
  es ? '/es' + (path === '/' ? '' : path) : path;
export const baseUrl = 'https://gastongenaud.com';
export const resume = (es: boolean) =>
  es ? '/resume_es.pdf' : '/resume_en.pdf';
export const vera = '/publications/vera-playwright-test-analytics';
export const harness = 'https://github.com/GastonAGenaud/qa-harness';
