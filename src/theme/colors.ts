export { Typography, Fonts } from './typography';

/**
 * Paleta oficial Torko — "Safety Yellow" (estilo parque industrial)
 * Fondo carbón #1C1F26 · Superficies #242830 · Acento amarillo seguridad #FFC400 · Secundario azul acero #2F80ED
 */
export const Colors = {
  // Base carbón
  bg: '#1C1F26',
  surface: '#242830',
  surface2: '#20242B',
  surface3: '#2C313A',
  line: '#363C46',
  lineStrong: '#454D59',

  // Texto
  text: '#F5F6F7',
  textMuted: '#9BA3AE',
  textDim: '#6E7684',

  // Acento amarillo seguridad
  accent: '#FFC400',
  accentText: '#1C1F26',
  accentSoft: '#FFC40022',
  accentGlow: '#FFC40033',

  // Estados de repuestos
  ok: '#2ECC71',        // al día
  okSoft: '#2ECC7122',
  warn: '#FF9100',      // próximo a cambiar (naranja señal, distinto del acento amarillo)
  warnSoft: '#FF910022',
  danger: '#E53935',    // vencido
  dangerSoft: '#E5393522',
  info: '#2F80ED',      // azul acero (secundario)
  infoSoft: '#2F80ED22',

  // Overlay
  overlay: 'rgba(28,31,38,0.9)',
};

export const Spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28,
};

export const Radii = {
  sm: 4, md: 6, lg: 8, xl: 12, round: 999,
};

export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  modal: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  glow: {
    shadowColor: '#FFC400',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
};
