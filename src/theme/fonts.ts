import { FamiljenGrotesk_400Regular } from '@expo-google-fonts/familjen-grotesk/400Regular';
import { FamiljenGrotesk_500Medium } from '@expo-google-fonts/familjen-grotesk/500Medium';
import { FamiljenGrotesk_600SemiBold } from '@expo-google-fonts/familjen-grotesk/600SemiBold';
import { FamiljenGrotesk_700Bold } from '@expo-google-fonts/familjen-grotesk/700Bold';

/** Fuentes a cargar al abrir la app. Los nombres se usan en tailwind.config.js. */
export const APP_FONTS = {
  FamiljenGrotesk_400Regular,
  FamiljenGrotesk_500Medium,
  FamiljenGrotesk_600SemiBold,
  FamiljenGrotesk_700Bold,
};

/** Para los lugares que no aceptan className (header y tabs de React Navigation). */
export const FONT_SEMIBOLD = 'FamiljenGrotesk_600SemiBold';
export const FONT_BOLD = 'FamiljenGrotesk_700Bold';
