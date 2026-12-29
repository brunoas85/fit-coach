/**
 * Alimentos frecuentes con sus porciones. Los valores son aproximados, por
 * 100 g (o 100 ml) y tal como se comen: cocidos si se comen cocidos.
 */
export type Portion = { label: string; grams: number };

export type Food = {
  name: string;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  portions: Portion[];
  /** Otras palabras con las que se puede buscar. */
  aliases: string;
};

export type PlateItem = { food: Food; portionIndex: number; quantity: number };

export type Macros = { kcal: number; proteinG: number; carbsG: number; fatG: number };

function food(
  name: string,
  [kcal, proteinG, carbsG, fatG]: [number, number, number, number],
  portions: Record<string, number>,
  aliases = '',
): Food {
  return {
    name,
    kcal,
    proteinG,
    carbsG,
    fatG,
    aliases,
    portions: Object.entries(portions).map(([label, grams]) => ({ label, grams })),
  };
}

export const FOODS: Food[] = [
  // Carnes, pescados y huevos
  food('Milanesa de carne frita', [270, 20, 15, 14.5], { Unidad: 150, 'Unidad chica': 90 }, 'vaca ternera'),
  food('Milanesa de carne al horno', [215, 22, 14, 8], { Unidad: 150, 'Unidad chica': 90 }, 'vaca ternera'),
  food('Milanesa de pollo al horno', [200, 22, 14, 6], { Unidad: 150, 'Unidad chica': 90 }, 'suprema'),
  food('Milanesa napolitana', [255, 18, 13, 14.5], { Unidad: 220, Media: 110 }, 'jamon queso'),
  food('Milanesa de soja', [190, 14, 20, 6], { Unidad: 80 }, 'vegetariana'),
  food('Asado de tira', [310, 24, 0, 24], { Porción: 180, 'Porción chica': 100 }, 'costilla parrilla carne vaca'),
  food('Vacío', [250, 26, 0, 16], { Porción: 180, 'Porción chica': 100 }, 'asado parrilla carne vaca'),
  food('Bife magro', [190, 29, 0, 8], { Porción: 150, 'Porción grande': 250 }, 'lomo churrasco peceto nalga carne vaca'),
  food('Carne picada cocida', [240, 25, 0, 15], { Porción: 120 }, 'vaca molida'),
  food('Hamburguesa de carne (medallón)', [255, 23, 1, 17.5], { Unidad: 85, Doble: 170 }, 'paty'),
  food('Hamburguesa completa con pan', [255, 13, 21, 13], { Unidad: 230 }, 'sandwich queso'),
  food('Pechuga de pollo', [165, 31, 0, 3.6], { Porción: 150, Media: 90 }, 'plancha grille'),
  food('Pata y muslo de pollo', [210, 25, 0, 12], { Unidad: 150 }, 'asado horno'),
  food('Cerdo magro', [200, 28, 0, 9.5], { Porción: 150 }, 'carre bondiola solomillo'),
  food('Cordero asado', [280, 25, 0, 20], { Porción: 180 }, 'patagonico parrilla'),
  food('Chorizo', [310, 17, 2, 26], { Unidad: 100 }, 'parrilla embutido'),
  food('Choripán', [300, 13, 24, 17], { Unidad: 180 }, 'chorizo sandwich'),
  food('Morcilla', [330, 13, 8, 27.5], { Unidad: 100 }, 'parrilla embutido'),
  food('Salchicha', [290, 11, 3, 26], { Unidad: 40 }, 'pancho viena'),
  food('Pancho', [270, 10, 24, 15], { Unidad: 110 }, 'salchicha pan'),
  food('Merluza al horno', [100, 20, 0, 2], { Filet: 150 }, 'pescado filete'),
  food('Trucha o salmón', [195, 23, 0, 11], { Filet: 150 }, 'pescado rosado'),
  food('Atún al natural', [115, 26, 0, 1], { Lata: 120, 'Media lata': 60 }, 'pescado'),
  food('Huevo', [150, 12.5, 1, 10.5], { Unidad: 50 }, 'duro hervido poche'),
  food('Huevo frito', [195, 13.5, 1, 15], { Unidad: 50 }),
  food('Huevos revueltos', [165, 11, 2, 12.5], { 'Porción de 2 huevos': 120 }, 'omelette'),

  // Pastas, arroz, legumbres y papa
  food('Fideos cocidos', [155, 5.5, 31, 1], { Plato: 250, 'Plato chico': 150 }, 'pasta tallarines spaghetti'),
  food('Ñoquis de papa', [150, 4, 31, 1], { Plato: 250, 'Plato chico': 150 }, 'noquis pasta'),
  food('Ravioles', [185, 8, 27, 5], { Plato: 250, 'Plato chico': 150 }, 'sorrentinos pasta rellena'),
  food('Canelones', [150, 7, 14, 7.5], { Unidad: 130 }, 'pasta rellena'),
  food('Lasaña', [155, 8.5, 13, 7.5], { Porción: 300 }, 'pasta'),
  food('Arroz blanco cocido', [130, 2.7, 28, 0.3], { Taza: 160, Plato: 250 }),
  food('Arroz integral cocido', [120, 2.7, 25, 1], { Taza: 160, Plato: 250 }),
  food('Polenta cocida', [75, 1.7, 16, 0.4], { Plato: 300 }, 'maiz'),
  food('Lentejas cocidas', [115, 9, 20, 0.4], { Taza: 180 }, 'legumbres'),
  food('Guiso de lentejas', [125, 8, 14, 4], { Plato: 350 }, 'legumbres'),
  food('Garbanzos cocidos', [160, 8.5, 27, 2.6], { Taza: 165 }, 'legumbres'),
  food('Porotos cocidos', [130, 8.7, 23, 0.5], { Taza: 175 }, 'legumbres'),
  food('Locro', [130, 7, 14, 5], { Plato: 350 }, 'guiso'),
  food('Papa hervida', [85, 1.9, 19, 0.1], { Unidad: 150 }, 'patata'),
  food('Puré de papa', [105, 2, 15, 4], { Porción: 200 }, 'patata'),
  food('Papas fritas', [310, 3.5, 40, 15], { Porción: 130, 'Porción grande': 200 }, 'patatas'),
  food('Batata al horno', [90, 2, 20.5, 0.2], { Unidad: 150 }, 'boniato'),
  food('Quinoa cocida', [120, 4.4, 21, 1.9], { Taza: 185 }),

  // Comidas preparadas
  food('Empanada de carne al horno', [265, 10.5, 26, 13], { Unidad: 80 }),
  food('Empanada de carne frita', [310, 10, 27, 18], { Unidad: 80 }),
  food('Empanada de jamón y queso', [285, 11, 27, 14.5], { Unidad: 80 }),
  food('Pizza muzzarella', [265, 11, 32, 10], { Porción: 120 }, 'mozzarella'),
  food('Tarta de verdura', [195, 7, 17, 11], { Porción: 180 }, 'acelga espinaca pascualina'),
  food('Tarta de jamón y queso', [275, 11, 20, 17], { Porción: 160 }),
  food('Pastel de papa', [140, 8, 12, 6.5], { Porción: 300 }, 'carne'),
  food('Tortilla de papa', [180, 6, 15, 10.5], { Porción: 150 }, 'patata huevo'),
  food('Sándwich de jamón y queso', [255, 13, 27, 10.5], { Unidad: 130 }, 'sanguche'),
  food('Sándwich de miga', [250, 10, 26, 11.5], { Triángulo: 50 }, 'sanguche triple'),
  food('Tostado de jamón y queso', [285, 14, 28, 13], { Unidad: 120 }, 'sandwich carlitos'),
  food('Sopa de verduras', [35, 1.2, 6, 0.8], { Plato: 300 }, 'caldo'),

  // Verduras
  food('Ensalada de lechuga y tomate', [20, 1, 4, 0.2], { Plato: 200, Guarnición: 100 }, 'mixta verde'),
  food('Ensalada rusa', [165, 2.5, 13, 11.5], { Porción: 150 }, 'papa zanahoria arvejas mayonesa'),
  food('Tomate', [18, 0.9, 3.9, 0.2], { Unidad: 120 }, 'verdura'),
  food('Zanahoria', [40, 0.9, 9.5, 0.2], { Unidad: 80 }, 'verdura'),
  food('Verduras al horno o salteadas', [75, 2, 9, 3.8], { Porción: 200 }, 'zapallito berenjena morron wok'),
  food('Zapallo o calabaza', [40, 1, 9, 0.2], { Porción: 200 }, 'pure'),
  food('Brócoli', [35, 2.6, 6.5, 0.4], { Porción: 150 }, 'verdura'),
  food('Acelga o espinaca cocida', [23, 2.6, 3.8, 0.2], { Porción: 150 }, 'verdura'),
  food('Choclo', [96, 3.4, 21, 1.5], { Unidad: 120 }, 'maiz'),
  food('Palta', [160, 2, 8.5, 14.7], { Media: 80, Unidad: 160 }, 'aguacate'),

  // Panes, galletitas y facturas
  food('Pan francés', [270, 9, 55, 1.7], { Miñón: 50, Rodaja: 25 }, 'pancito blanco'),
  food('Pan lactal blanco', [265, 8.5, 49, 3.6], { Rebanada: 28 }, 'tostada molde'),
  food('Pan integral', [250, 11, 43, 3.8], { Rebanada: 32 }, 'tostada molde lactal'),
  food('Tortas fritas', [370, 6.5, 48, 17], { Unidad: 60 }),
  food('Galletitas de agua', [430, 10, 70, 12], { Unidad: 7, 'Paquete chico': 35 }, 'crackers'),
  food('Galletitas dulces', [465, 6.5, 70, 18], { Unidad: 10, Porción: 30 }, 'vainilla chocolate rellenas'),
  food('Galletas de arroz', [385, 8, 82, 2.8], { Unidad: 8 }),
  food('Medialuna de manteca', [380, 7.5, 48, 17.5], { Unidad: 45 }, 'factura croissant'),
  food('Factura con dulce de leche', [370, 6.5, 53, 14.5], { Unidad: 65 }, 'vigilante cañoncito'),
  food('Alfajor de chocolate', [420, 5.5, 62, 17], { Unidad: 50, Triple: 75 }),
  food('Bizcochuelo o budín', [355, 6, 53, 13.5], { Porción: 70 }, 'torta'),

  // Lácteos, untables y fiambres
  food('Leche entera', [61, 3.2, 4.8, 3.2], { Vaso: 200, Taza: 250 }),
  food('Leche descremada', [35, 3.3, 5, 0.1], { Vaso: 200, Taza: 250 }),
  food('Yogur entero', [90, 3.5, 13, 2.7], { Pote: 125, Vaso: 200 }, 'bebible firme'),
  food('Yogur griego natural', [95, 9, 4, 5], { Pote: 120 }, 'proteico'),
  food('Queso cremoso', [300, 20, 1.5, 24], { Porción: 40 }, 'port salut fresco'),
  food('Queso de barra', [340, 25, 1.5, 26], { Feta: 20 }, 'tybo danbo'),
  food('Queso rallado', [400, 34, 5, 27], { Cucharada: 8 }, 'parmesano reggianito'),
  food('Queso untable', [230, 7, 5, 20.5], { Cucharada: 20 }, 'casancrem crema'),
  food('Ricota', [165, 11, 4, 12], { Porción: 80 }, 'ricotta queso'),
  food('Jamón cocido', [115, 18, 1.5, 4], { Feta: 20 }, 'fiambre'),
  food('Salame', [420, 23, 2, 36], { Feta: 8, Porción: 40 }, 'fiambre salamin picada'),
  food('Manteca', [725, 0.8, 0.1, 81], { Cucharadita: 7 }, 'mantequilla'),
  food('Dulce de leche', [315, 6.5, 56, 7.2], { Cucharada: 20 }),
  food('Mermelada', [250, 0.4, 62, 0.1], { Cucharada: 20 }, 'dulce'),
  food('Mermelada light', [110, 0.5, 27, 0.1], { Cucharada: 20 }, 'diet dulce'),
  food('Miel', [305, 0.3, 82, 0], { Cucharada: 20 }),
  food('Mantequilla de maní', [595, 24, 21, 50], { Cucharada: 16 }, 'pasta mani cacahuate'),

  // Frutas y frutos secos
  food('Banana', [89, 1.1, 23, 0.3], { Unidad: 120 }, 'fruta platano'),
  food('Manzana', [52, 0.3, 14, 0.2], { Unidad: 170 }, 'fruta'),
  food('Naranja', [47, 0.9, 12, 0.1], { Unidad: 160 }, 'fruta'),
  food('Mandarina', [53, 0.8, 13, 0.3], { Unidad: 90 }, 'fruta'),
  food('Pera', [57, 0.4, 15, 0.1], { Unidad: 170 }, 'fruta'),
  food('Durazno', [40, 0.9, 10, 0.3], { Unidad: 150 }, 'fruta'),
  food('Uvas', [69, 0.7, 18, 0.2], { Taza: 150 }, 'fruta'),
  food('Frutillas', [32, 0.7, 7.7, 0.3], { Taza: 150 }, 'fruta fresa'),
  food('Sandía o melón', [32, 0.7, 8, 0.2], { Tajada: 250 }, 'fruta'),
  food('Frutos secos', [610, 19, 20, 52], { Puñado: 30 }, 'nueces almendras mix castañas'),
  food('Maní', [590, 25, 18, 49], { Puñado: 30 }, 'cacahuate'),
  food('Pasas de uva', [300, 3, 79, 0.5], { Puñado: 30 }, 'fruta seca'),

  // Cereales, dulces y snacks
  food('Avena', [380, 13.5, 66, 7], { '4 cucharadas': 40 }, 'cereal porridge'),
  food('Granola', [450, 10, 64, 17], { 'Media taza': 50 }, 'cereal'),
  food('Copos de maíz', [370, 7, 84, 0.8], { Taza: 30 }, 'cereal corn flakes'),
  food('Barrita de cereal', [400, 6, 72, 10], { Unidad: 23 }),
  food('Barra de proteína', [365, 33, 35, 11.5], { Unidad: 50 }, 'proteica'),
  food('Proteína en polvo', [385, 77, 8, 5.5], { Medida: 30 }, 'whey batido suero'),
  food('Chocolate con leche', [535, 7.5, 59, 30], { Barrita: 25, Tableta: 100 }),
  food('Helado de crema', [215, 3.8, 24, 11.5], { Bocha: 70, 'Cuarto kilo': 250 }),
  food('Flan', [130, 4.5, 20, 3.5], { Porción: 120 }, 'postre'),
  food('Papas fritas de paquete', [535, 6.5, 52, 34], { 'Paquete chico': 40 }, 'snack chips lays'),
  food('Azúcar', [390, 0, 100, 0], { Cucharadita: 5, Sobre: 6 }),

  // Aceites y salsas
  food('Aceite', [885, 0, 0, 100], { Cucharada: 13, Cucharadita: 5 }, 'oliva girasol'),
  food('Mayonesa', [680, 1, 2, 74.5], { Cucharada: 14 }, 'aderezo'),
  food('Kétchup', [105, 1.2, 26, 0.1], { Cucharada: 17 }, 'ketchup aderezo'),
  food('Salsa de tomate', [50, 1.5, 7.5, 1.7], { Porción: 100 }, 'fileto tuco'),
  food('Salsa bolognesa', [110, 7, 6, 6.5], { Porción: 120 }, 'tuco carne'),
  food('Crema de leche', [340, 2.2, 3, 36], { Cucharada: 15 }, 'salsa blanca'),

  // Bebidas
  food('Café con leche', [35, 1.9, 2.9, 1.8], { Taza: 250 }, 'cortado'),
  food('Mate o té sin azúcar', [1, 0, 0.2, 0], { Taza: 250 }, 'cafe solo infusion'),
  food('Gaseosa común', [42, 0, 10.6, 0], { Vaso: 200, Lata: 354 }, 'coca cola'),
  food('Jugo de naranja', [45, 0.7, 10.4, 0.2], { Vaso: 200 }, 'exprimido'),
  food('Bebida deportiva', [25, 0, 6.3, 0], { Botella: 500 }, 'gatorade powerade isotonica'),
  food('Cerveza', [43, 0.5, 3.6, 0], { Vaso: 330, Pinta: 500 }, 'alcohol birra'),
  food('Vino', [84, 0.1, 2.6, 0], { Copa: 150 }, 'alcohol tinto blanco'),
  food('Fernet con cola', [80, 0, 10, 0], { Vaso: 300 }, 'alcohol coca'),
];

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

// El espacio inicial permite buscar solo desde el comienzo de cada palabra.
const SEARCH_INDEX = FOODS.map((item) => ({
  food: item,
  name: ` ${normalize(item.name)} `,
  text: ` ${normalize(`${item.name} ${item.aliases}`).replace(/[()]/g, ' ')}`,
}));

/** Todas las palabras tienen que aparecer; primero los que empiezan con lo buscado. */
export function searchFoods(query: string, limit = 8): Food[] {
  const text = normalize(query).trim();
  if (!text) return [];
  const words = text.split(/\s+/);
  const rank = (name: string) =>
    [` ${text} `, ` ${text}`].findIndex((start) => name.startsWith(start)) + 1 ||
    (name.includes(` ${text}`) ? 3 : 4);
  return SEARCH_INDEX.filter((entry) => words.every((word) => entry.text.includes(` ${word}`)))
    .sort((a, b) => rank(a.name) - rank(b.name))
    .slice(0, limit)
    .map((entry) => entry.food);
}

export function itemMacros({ food: item, portionIndex, quantity }: PlateItem): Macros {
  const factor = (item.portions[portionIndex].grams * quantity) / 100;
  return {
    kcal: item.kcal * factor,
    proteinG: item.proteinG * factor,
    carbsG: item.carbsG * factor,
    fatG: item.fatG * factor,
  };
}

export function plateMacros(items: PlateItem[]): Macros {
  const total = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  for (const item of items) {
    const macros = itemMacros(item);
    total.kcal += macros.kcal;
    total.proteinG += macros.proteinG;
    total.carbsG += macros.carbsG;
    total.fatG += macros.fatG;
  }
  return {
    kcal: Math.round(total.kcal),
    proteinG: Math.round(total.proteinG),
    carbsG: Math.round(total.carbsG),
    fatG: Math.round(total.fatG),
  };
}

export function describePlate(items: PlateItem[]): string {
  return items
    .map(({ food: item, quantity }) => (quantity === 1 ? item.name : `${item.name} ×${String(quantity).replace('.', ',')}`))
    .join(', ');
}
