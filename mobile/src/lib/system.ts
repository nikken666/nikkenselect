// Android and the web have no dynamic system colours: theme.tsx picks the palette for the current setting instead.
import type { ColorValue } from 'react-native';
import type { Palette } from './palette';

export const systemColors: Partial<Record<keyof Palette, ColorValue>> | null = null;
