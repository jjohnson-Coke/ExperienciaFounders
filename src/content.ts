/**
 * Todo el texto de la presentación vive aquí.
 * El diseño (src/slides.ts) solo lee estos datos; no hay texto escrito a mano en el HTML.
 */
import {
  Anchor,
  Award,
  BadgeCheck,
  BatteryCharging,
  Clapperboard,
  FolderOpen,
  Link,
  Medal,
  Nfc,
  NotebookPen,
  Pin,
  Rotate3d,
  Route,
  Share2,
  Shirt,
  TicketPercent,
  type IconNode,
} from 'lucide';

/** Centro del resplandor radial del fondo. */
export type Glow = 'right' | 'left' | 'center';

export interface Card {
  icon: IconNode;
  title: string;
  text: string;
}

export interface Photo {
  src: string;
  alt: string;
}

export interface Chip {
  label: string;
  icon: IconNode;
  photo?: Photo;
}

export interface Row {
  object: string;
  experience: string;
  /** Ícono de la experiencia. */
  icon: IconNode;
  /** Foto del objeto; si no hay, se usa objectIcon. */
  photo?: Photo;
  objectIcon?: IconNode;
}

export type Slide =
  | { kind: 'cover'; glow: Glow; eyebrow: string; title: string[]; subtitle: string }
  | { kind: 'cards'; glow: Glow; eyebrow: string; title: string; subtitle?: string; cards: Card[] }
  | { kind: 'roadmap'; glow: Glow; eyebrow: string; title: string; steps: string[] }
  | {
      kind: 'video';
      glow: Glow;
      eyebrow: string;
      title: string;
      points: { icon: IconNode; text: string }[];
      caption: string;
      poster: Photo;
    }
  | { kind: 'kit'; glow: Glow; eyebrow: string; title: string; photo: Photo; chips: Chip[] }
  | { kind: 'table'; glow: Glow; eyebrow: string; title: string; text: string; rows: Row[] }
  | { kind: 'closing'; glow: Glow; title: string[] };

const img = (file: string): string => `${import.meta.env.BASE_URL}img/${file}`;

export const deck = {
  /** Título de la pestaña del navegador. */
  documentTitle: 'Founders Tec360 · La experiencia de los primeros aprendedores',
  /** Logotipo: se escribe todo junto, la segunda parte va en cian. */
  logo: { first: 'TEC', second: '360' },
  ui: {
    fullscreenEnter: 'Pantalla completa',
    fullscreenExit: 'Salir de pantalla completa',
    goTo: 'Ir a la diapositiva',
    play: 'Reproducir video',
    deck: 'Presentación',
  },
};

export const slides: Slide[] = [
  // 1 · Portada
  {
    kind: 'cover',
    glow: 'right',
    eyebrow: 'Experiencia primeros aprendedores',
    title: ['Founders', 'TEC360'],
    subtitle: 'Aprendedores reconocidos por su lealtad',
  },

  // 2 · ¿Qué es un Founder?
  {
    kind: 'cards',
    glow: 'left',
    eyebrow: 'El reconocimiento',
    title: 'Un título vitalicio para quienes confiaron primero',
    cards: [
      { icon: Award, title: 'Nombramiento vitalicio', text: 'Un reconocimiento que no caduca.' },
      { icon: Route, title: 'Journey vivo', text: 'Más beneficios y apoyos con el tiempo.' },
      { icon: Anchor, title: 'Aprendedores ancla', text: 'Estudios de mercado e invitaciones especiales.' },
    ],
  },

  // 3 · El recorrido
  {
    kind: 'roadmap',
    glow: 'center',
    eyebrow: 'Roadmap',
    title: 'Cuatro pasos, una experiencia',
    steps: ['Video de bienvenida', 'Founder Kit', 'Experiencia interactiva', 'Acceso digital Founder'],
  },

  // 4 · Paso 1 · Video Tec360 Ambassador
  {
    kind: 'video',
    glow: 'right',
    eyebrow: 'Paso 01',
    title: 'Una bienvenida de una figura de renombre',
    points: [
      { icon: BadgeCheck, text: 'Agradece la confianza y otorga el nombramiento de Founder Tec360.' },
      { icon: Share2, text: 'Queda anclado en su perfil y llega por correo, listo para compartir en redes.' },
    ],
    caption: 'Embajador de marca · Ej. David Garza',
    poster: { src: img('bienvenida.jpg'), alt: 'Personas caminando en el campus al atardecer' },
  },

  // 5 · Paso 2 · Founder Kit
  {
    kind: 'kit',
    glow: 'left',
    eyebrow: 'Paso 02',
    title: 'Objetos funcionales con marca Tec360',
    photo: { src: img('kit-abierto.jpg'), alt: 'Caja del Founder Kit abierta con sus objetos' },
    chips: [
      { label: 'Chamarra', icon: Shirt, photo: { src: img('chamarra.jpg'), alt: 'Chamarra negra Tec360' } },
      { label: 'PIN Aprendedor', icon: Pin, photo: { src: img('pin.jpg'), alt: 'PIN Founder Tec360' } },
      { label: 'Pila portátil', icon: BatteryCharging, photo: { src: img('pila.jpg'), alt: 'Pila portátil Tec360' } },
      { label: 'Libreta y pluma', icon: NotebookPen, photo: { src: img('libreta.jpg'), alt: 'Libreta negra Tec360' } },
      { label: 'Tarjeta NFC', icon: Nfc, photo: { src: img('tarjeta-nfc.jpg'), alt: 'Tarjetas NFC Tec360' } },
    ],
  },

  // 6 · Paso 3 · Experiencia interactiva
  {
    kind: 'table',
    glow: 'right',
    eyebrow: 'Paso 03',
    title: 'Cada objeto cuenta una historia',
    text: 'Cada pieza trae un QR que explica su porqué y abre una experiencia.',
    rows: [
      { object: 'Chamarra', experience: 'Realidad aumentada', icon: Rotate3d, photo: { src: img('chamarra.jpg'), alt: '' } },
      {
        object: 'PIN Aprendedor',
        experience: 'Video storytelling',
        icon: Clapperboard,
        objectIcon: Pin,
        photo: { src: img('pin.jpg'), alt: '' },
      },
      { object: 'Pila portátil', experience: 'Realidad aumentada', icon: Rotate3d, photo: { src: img('pila.jpg'), alt: '' } },
      {
        object: 'Tarjeta NFC',
        experience: 'Liga única al portal, sección Founders',
        icon: Link,
        photo: { src: img('tarjeta-nfc.jpg'), alt: '' },
      },
    ],
  },

  // 7 · Paso 4 · Acceso digital Founder
  {
    kind: 'cards',
    glow: 'center',
    eyebrow: 'Paso 04 · El aprendizaje continúa',
    title: 'Una landing exclusiva para los Founders',
    subtitle: 'Se activa al escanear la tarjeta NFC.',
    cards: [
      { icon: TicketPercent, title: 'Descuentos', text: 'Códigos para el aprendedor y para compartir con un familiar.' },
      { icon: Share2, title: 'Comparte', text: 'Publica la experiencia en redes con un clic.' },
      { icon: Medal, title: 'Insignia digital', text: 'Exclusiva al terminar su programa.' },
      { icon: FolderOpen, title: 'Repositorio', text: 'Todos sus beneficios digitales en un solo lugar.' },
    ],
  },

  // 8 · Cierre
  {
    kind: 'closing',
    glow: 'center',
    title: ['Ser de los', 'primeros,', 'para siempre.'],
  },
];
