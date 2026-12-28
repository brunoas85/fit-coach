import { FunctionsHttpError } from '@supabase/supabase-js';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { supabase } from '../supabase';

export type MealAnalysis = {
  es_comida: boolean;
  nombre: string;
  alimentos: { nombre: string; porcion: string; kcal: number }[];
  kcal: number;
  proteina_g: number;
  carbos_g: number;
  grasa_g: number;
  confianza: 'alta' | 'media' | 'baja';
};

/**
 * Apagado: analizar fotos tiene costo. Para activarlo hay que publicar la función
 * analizar-comida, cargar el secreto ANTHROPIC_API_KEY en Supabase y poner true.
 */
export const PHOTO_ANALYSIS_ENABLED: boolean = false;

const MAX_SIDE = 1024;
const GENERIC_ERROR = 'No se pudo analizar la foto. Revisá tu conexión o cargá las calorías a mano.';

/** Achica la foto y la pasa a JPEG: se envía más rápido y el análisis cuesta menos. */
export async function preparePhoto(photo: { uri: string; width: number; height: number }) {
  const context = ImageManipulator.manipulate(photo.uri);
  if (Math.max(photo.width, photo.height) > MAX_SIDE) {
    context.resize(photo.width >= photo.height ? { width: MAX_SIDE } : { height: MAX_SIDE });
  }
  const image = await context.renderAsync();
  const result = await image.saveAsync({ base64: true, compress: 0.7, format: SaveFormat.JPEG });
  if (!result.base64) throw new Error('No se pudo leer la foto.');
  return { uri: result.uri, base64: result.base64.replace(/^data:[^,]*,/, '') };
}

/** Devuelve el análisis o un mensaje de error listo para mostrar. */
export async function analyzeMeal(
  base64: string
): Promise<{ analysis: MealAnalysis; error: null } | { analysis: null; error: string }> {
  const { data, error } = await supabase.functions.invoke<MealAnalysis>('analizar-comida', {
    body: { imagen: base64 },
  });
  if (!error && data) return { analysis: data, error: null };

  console.warn('Falló el análisis de la foto.', error);
  if (error instanceof FunctionsHttpError) {
    const body = await (error.context as Response).json().catch(() => null);
    if (typeof body?.error === 'string') return { analysis: null, error: body.error };
  }
  return { analysis: null, error: GENERIC_ERROR };
}
