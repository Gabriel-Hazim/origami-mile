/* Datos curados — JAMILE · Origami de Porcelana y Oro */
window.MileData = (function () {
  const FOLDS = [
    {
      id: 1,
      stepLabel: 'Pliegue 1 de 5',
      title: 'Silencio que sostiene',
      subtitle: 'Para quien nunca hace ruido al cuidar a los suyos',
      body: 'Hay personas que llegan haciendo alboroto y otras que simplemente están siempre ahí. Tú eres de las que sostienen la casa, el ánimo y a la familia sin pedir aplausos.',
      detail: 'En el origami, el primer doblez es el que define todo el equilibrio de la figura. Así ha sido tu presencia entre nosotros: discreta, firme y esencial.'
    },
    {
      id: 2,
      stepLabel: 'Pliegue 2 de 5',
      title: 'Porcelana Kintsugi',
      subtitle: 'Más valiosa y fuerte en cada batalla superada',
      body: 'En Japón existe el arte del kintsugi: cuando una pieza de porcelana se enfrenta a una grieta, no se esconde — se une con oro puro. Lo que tú has vencido en el cuerpo y en la mente no te restó luz: te hizo invencible.',
      detail: 'Eres una guerrera callada, con una voluntad que inspira respeto. Cada reto que dejaste atrás brilla hoy como un hilo de oro.'
    },
    {
      id: 3,
      stepLabel: 'Pliegue 3 de 5',
      title: 'Manos de oro y mucho futuro',
      subtitle: 'Costura a la medida, cocina con alma, detalle y curiosidad',
      body: 'Lo que tocan tus manos sale bien hecho: una costura precisa casi de taller de alta moda, una comida que abraza el alma, un trabajo limpio en cada uña. Y además, nunca pierdes las ganas de estar al tanto del mundo.',
      detail: 'Ojalá todo eso que haces tan bien siga yendo mucho más allá: talento te sobra y tienes futuro de sobra por delante.'
    },
    {
      id: 4,
      stepLabel: 'Pliegue 4 de 5',
      title: 'Gracias por papá y por los míos',
      subtitle: 'Una entrega silenciosa que nunca olvidaré',
      body: 'Gracias de corazón por cuidar de papá con tanta dedicación, paciencia y cariño. Y gracias también por querer, acompañar y estar siempre pendiente de mis tres hijos como parte de tu vida.',
      detail: 'Ese amor tan grande que das sin pedir nada a cambio queda guardado para siempre en mi corazón y en la historia de esta familia.'
    },
    {
      id: 5,
      stepLabel: 'Pliegue 5 de 5',
      title: 'Siempre contigo, hermanita',
      subtitle: 'El cariño de tu hermano Raed, para lo que sea',
      body: 'Te quiero mucho, Mile. Como hermano, quiero que sepas que siempre voy a estar aquí para ti, para apoyarte y acompañarte en lo que sea que necesites, hoy y siempre.',
      detail: 'Toca “Leer carta de Raed” para abrir el mensaje completo — y guarda este rincón como tu libreta y refugio.'
    }
  ];

  /* Geometrías poligonales normalizadas (viewBox 0 0 100 100) compartidas por SVG y Postal PNG */
  const FIGURES = [
    {
      id: 'grulla',
      name: 'Grulla de Porcelana',
      shortName: 'Grulla',
      subtitle: 'Fuerza serena · Alas que cuidan en silencio',
      symbol: 'Constancia y resguardo',
      facets: [
        { pts: [[18, 56], [42, 42], [54, 62]], fill: '#EFE1CC', stroke: '#8E6230', foldAt: 1 },
        { pts: [[42, 42], [68, 22], [56, 52]], fill: '#FBF6EE', stroke: '#8E6230', foldAt: 1 },
        { pts: [[42, 42], [56, 52], [32, 68]], fill: '#E4D0B5', stroke: '#7B4E24', foldAt: 2 },
        { pts: [[56, 52], [86, 36], [64, 58]], fill: '#D8B796', stroke: '#8E6230', foldAt: 2 },
        { pts: [[18, 56], [8, 26], [36, 46]], fill: '#C8664B', stroke: '#7B2D38', foldAt: 3 },
        { pts: [[18, 56], [36, 46], [32, 68]], fill: '#B85038', stroke: '#6E2630', foldAt: 3 },
        { pts: [[56, 52], [72, 74], [48, 66]], fill: '#E9D9C2', stroke: '#8E6230', foldAt: 4 },
        { pts: [[72, 74], [86, 36], [64, 58]], fill: '#F4EAE0', stroke: '#8E6230', foldAt: 4 },
        { pts: [[86, 36], [93, 30], [82, 34]], fill: '#C6923A', stroke: '#7B4E24', foldAt: 5 },
        { pts: [[68, 22], [54, 10], [49, 36]], fill: '#FBF6EE', stroke: '#C6923A', foldAt: 5 },
        { pts: [[68, 22], [49, 36], [56, 52]], fill: '#EFE1CC', stroke: '#C6923A', foldAt: 5 }
      ],
      stitches: [
        { pts: [[18, 56], [42, 42], [68, 22]], foldAt: 1 },
        { pts: [[42, 42], [56, 52], [86, 36]], foldAt: 2 },
        { pts: [[32, 68], [48, 66], [72, 74]], foldAt: 4 }
      ],
      goldNodes: [
        { pt: [42, 42], foldAt: 1 },
        { pt: [68, 22], foldAt: 1 },
        { pt: [56, 52], foldAt: 2 },
        { pt: [18, 56], foldAt: 3 }
      ]
    },
    {
      id: 'loto',
      name: 'Loto Kintsugi',
      shortName: 'Loto',
      subtitle: 'Belleza intacta · Oro sobre cada cicatriz',
      symbol: 'Renacer y calma',
      facets: [
        { pts: [[50, 78], [26, 62], [38, 42]], fill: '#E8D5BC', stroke: '#8E6230', foldAt: 1 },
        { pts: [[50, 78], [74, 62], [62, 42]], fill: '#F3E7D4', stroke: '#8E6230', foldAt: 1 },
        { pts: [[50, 78], [16, 48], [32, 54]], fill: '#C8664B', stroke: '#7B2D38', foldAt: 2 },
        { pts: [[50, 78], [84, 48], [68, 54]], fill: '#B85038', stroke: '#7B2D38', foldAt: 2 },
        { pts: [[50, 76], [28, 30], [44, 44]], fill: '#FBF6EE', stroke: '#A47533', foldAt: 3 },
        { pts: [[50, 76], [72, 30], [56, 44]], fill: '#EFE1CC', stroke: '#A47533', foldAt: 3 },
        { pts: [[50, 74], [36, 48], [50, 16]], fill: '#FBF6EE', stroke: '#C6923A', foldAt: 4 },
        { pts: [[50, 74], [64, 48], [50, 16]], fill: '#E9D6BB', stroke: '#C6923A', foldAt: 4 },
        { pts: [[50, 82], [34, 72], [66, 72]], fill: '#6D7B5E', stroke: '#4A563E', foldAt: 5 },
        { pts: [[50, 78], [20, 70], [36, 64]], fill: '#839172', stroke: '#4A563E', foldAt: 5 },
        { pts: [[50, 78], [80, 70], [64, 64]], fill: '#6D7B5E', stroke: '#4A563E', foldAt: 5 }
      ],
      stitches: [
        { pts: [[50, 16], [50, 78]], foldAt: 4 },
        { pts: [[28, 30], [50, 76], [72, 30]], foldAt: 3 },
        { pts: [[16, 48], [50, 78], [84, 48]], foldAt: 2 }
      ],
      goldNodes: [
        { pt: [50, 78], foldAt: 1 },
        { pt: [36, 48], foldAt: 3 },
        { pt: [64, 48], foldAt: 3 },
        { pt: [50, 16], foldAt: 4 }
      ]
    },
    {
      id: 'mariposa',
      name: 'Mariposa de Hilo',
      shortName: 'Mariposa',
      subtitle: 'Precisión y gracia · Puntada sobre puntada',
      symbol: 'Artesanía y vuelo',
      facets: [
        { pts: [[50, 48], [16, 22], [34, 52]], fill: '#FBF6EE', stroke: '#8E6230', foldAt: 1 },
        { pts: [[50, 48], [84, 22], [66, 52]], fill: '#EFE1CC', stroke: '#8E6230', foldAt: 1 },
        { pts: [[16, 22], [12, 46], [34, 52]], fill: '#C8664B', stroke: '#7B2D38', foldAt: 2 },
        { pts: [[84, 22], [88, 46], [66, 52]], fill: '#B85038', stroke: '#7B2D38', foldAt: 2 },
        { pts: [[50, 48], [22, 66], [34, 52]], fill: '#E4D0B5', stroke: '#8E6230', foldAt: 3 },
        { pts: [[50, 48], [78, 66], [66, 52]], fill: '#D8B796', stroke: '#8E6230', foldAt: 3 },
        { pts: [[50, 56], [28, 82], [22, 66]], fill: '#7B2D38', stroke: '#551C25', foldAt: 4 },
        { pts: [[50, 56], [72, 82], [78, 66]], fill: '#8F3946', stroke: '#551C25', foldAt: 4 },
        { pts: [[50, 26], [46, 50], [50, 74]], fill: '#C6923A', stroke: '#6E4A1D', foldAt: 5 },
        { pts: [[50, 26], [54, 50], [50, 74]], fill: '#E0B462', stroke: '#6E4A1D', foldAt: 5 }
      ],
      stitches: [
        { pts: [[16, 22], [50, 48], [84, 22]], foldAt: 1 },
        { pts: [[12, 46], [34, 52], [28, 82]], foldAt: 4 },
        { pts: [[88, 46], [66, 52], [72, 82]], foldAt: 4 }
      ],
      goldNodes: [
        { pt: [50, 48], foldAt: 1 },
        { pt: [34, 52], foldAt: 2 },
        { pt: [66, 52], foldAt: 2 },
        { pt: [50, 26], foldAt: 5 },
        { pt: [50, 74], foldAt: 5 }
      ]
    }
  ];

  const RAED_LETTER = {
    title: 'Para Jamile (mi hermanita Mile)',
    paragraphs: [
      'Querida hermanita Mile, quiero empezar diciéndote con todo el corazón que te quiero mucho y que valoro inmensamente todo lo que haces por nuestra familia.',
      'Gracias de alma por cuidar de papá con tanta entrega, paciencia y amor, y por estar siempre pendiente de todos nosotros. Gracias también por todo el cariño, la atención y la guía que siempre le has dado a mis tres hijos: ese gesto tuyo vale oro y nunca lo doy por sentado.',
      'Admiro profundamente tu fuerza —la física y la mental— para superar cada prueba difícil en silencio, con valentía y dignidad. Y tienes unas manos bendecidas: lo que coses a la medida, lo que cocinas con tanto sazón, el cuidado en cada detalle de uñas y tu mente siempre despierta al mundo. Quiero verte llevar todo lo que haces tan bien mucho más allá, porque talento tienes y futuro hay de sobra.',
      'Este pequeño regalo de porcelana y origami es solo para recordarte lo valiosa que eres: como el kintsugi, cada prueba superada brilla como oro en ti. Y nunca olvides que como hermano siempre voy a estar aquí para ti, para lo que sea que necesites, hoy y siempre.'
    ],
    signature: 'Con todo mi cariño, tu hermano Raed.'
  };

  const MESSAGE_CATEGORIES = [
    { id: 'fuerza', label: 'Fuerza Serena' },
    { id: 'familia', label: 'Amor de Familia' },
    { id: 'manos', label: 'Manos y Mente' }
  ];

  const MESSAGES = [
    /* 10 Fuerza Serena */
    { id: 'f1', cat: 'fuerza', text: 'La verdadera fuerza no siempre grita: a veces respira hondo, ordena la casa y sigue adelante.', author: 'Para mi hermanita Mile' },
    { id: 'f2', cat: 'fuerza', text: 'Como la porcelana Kintsugi, cada reto superado dejó una línea de oro en tu carácter.', author: 'Para mi hermanita Mile' },
    { id: 'f3', cat: 'fuerza', text: 'No tienes que demostrarle nada a nadie: tu constancia habla más alto que mil palabras.', author: 'Con admiración' },
    { id: 'f4', cat: 'fuerza', text: 'Descansar también es parte de ser valiente. Hoy date permiso de ir a tu propio ritmo.', author: 'Pausa serena' },
    { id: 'f5', cat: 'fuerza', text: 'Quien vence en silencio lo que otros ni imaginan, tiene una mente de acero y un alma noble.', author: 'De Raed' },
    { id: 'f6', cat: 'fuerza', text: 'El otoño recuerda algo sabio: soltar lo pesado abre espacio para lo más limpio y verdadero.', author: 'Para tu día' },
    { id: 'f7', cat: 'fuerza', text: 'Has atravesado tormentas enteras y aún conservas la dulzura en la mirada. Eso es grandeza.', author: 'Con respeto' },
    { id: 'f8', cat: 'fuerza', text: 'Un paso firme cada mañana vale más que correr agotada. Tu calma es tu ventaja.', author: 'Fuerza callada' },
    { id: 'f9', cat: 'fuerza', text: 'Que hoy nada robe tu paz; tu bienestar es tan importante como el de todos a quienes cuidas.', author: 'Para Jamile' },
    { id: 'f10', cat: 'fuerza', text: 'Tu voluntad es la costura invisible que mantiene firme todo lo que tocas.', author: 'Hilo de oro' },

    /* 10 Amor de Familia */
    { id: 'a1', cat: 'familia', text: 'Gracias por cuidar de papá con tanta entrega y por estar siempre al pendiente de nosotros.', author: 'Tu hermano Raed' },
    { id: 'a2', cat: 'familia', text: 'La familia no se mide solo por lo que se dice, sino por quién nunca falla. Tú jamás has fallado.', author: 'Tu hermano Raed' },
    { id: 'a3', cat: 'familia', text: 'Te quiero mucho, Mile. Gracias por querer y acompañar a mis tres hijos con un corazón tan grande.', author: 'Con todo mi cariño' },
    { id: 'a4', cat: 'familia', text: 'Como hermano, siempre voy a estar aquí para ti, para lo que sea que necesites, hoy y siempre.', author: 'De Raed para Mile' },
    { id: 'a5', cat: 'familia', text: 'Tu presencia convierte cualquier reunión sencilla en un hogar de verdad.', author: 'Con gratitud' },
    { id: 'a6', cat: 'familia', text: 'Cuidar de papá y estar pendiente de todos dice más de tu nobleza que cualquier palabra.', author: 'Tu hermano Raed' },
    { id: 'a7', cat: 'familia', text: 'Que siempre recuerdes que tienes un hermano que te quiere, te admira y camina contigo.', author: 'Siempre contigo' },
    { id: 'a8', cat: 'familia', text: 'Las raíces más fuertes no se ven a simple vista; sostienen en silencio a toda la familia.', author: 'Para mi hermanita Mile' },
    { id: 'a9', cat: 'familia', text: 'Si alguna vez te sientes cansada, abre este rincón y recuerda cuánto te quiero.', author: 'Con cariño' },
    { id: 'a10', cat: 'familia', text: 'Estar siempre ahí es la forma más pura de querer. Gracias por enseñármelo con hechos.', author: 'De Raed' },

    /* 10 Manos y Mente */
    { id: 'm1', cat: 'manos', text: 'Coser a la medida es ver la belleza antes de cortar la tela. Ese ojo fino tuyo es un don.', author: 'Manos de oro' },
    { id: 'm2', cat: 'manos', text: 'Una buena comida lleva paciencia, sazón y cariño: exactamente los tres ingredientes que te sobran.', author: 'Sazón de hogar' },
    { id: 'm3', cat: 'manos', text: 'Cada puntada recta, cada detalle en unas uñas y cada plato servido llevan tu sello de excelencia.', author: 'Oficio con alma' },
    { id: 'm4', cat: 'manos', text: 'Estar atenta al mundo mantiene la mente viva, despierta y joven. Nunca pierdas esa curiosidad.', author: 'Mente despierta' },
    { id: 'm5', cat: 'manos', text: 'Todo lo que sabes hacer tan bien puede llegar mucho más lejos: futuro tienes de sobra.', author: 'Tu hermano Raed' },
    { id: 'm6', cat: 'manos', text: 'Como en el origami, tu talento transforma lo sencillo en algo digno de guardar.', author: 'Arte y precisión' },
    { id: 'm7', cat: 'manos', text: 'Tu cocina no solo alimenta: reúne, calma y deja recuerdos que duran toda la vida.', author: 'Gracias, hermanita' },
    { id: 'm8', cat: 'manos', text: 'Cada vez que resuelves algo con tus manos, demuestras que la experiencia bien llevada es oro puro.', author: 'Para Jamile' },
    { id: 'm9', cat: 'manos', text: 'Nunca te pongas límites pequeños: tu oficio, tu talento y tu constancia tienen mucho camino por delante.', author: 'Futuro de sobra' },
    { id: 'm10', cat: 'manos', text: 'Ojalá hoy disfrutes algo hecho solo para ti, con la misma dedicación que tú le das a los demás.', author: 'Con cariño' }
  ];

  const SOUNDSCAPES = [
    {
      id: 'porcelana',
      name: 'Cajita de Porcelana',
      desc: 'F major cálido · arpegio delicado (Fmaj9 → Dm9 → Bbmaj7 → C6)',
      tempoMs: 1150,
      chords: [
        [174.61, 220.00, 261.63, 329.63, 392.00], // Fmaj9
        [146.83, 220.00, 261.63, 329.63],         // Dm9 (sin 3ra baja)
        [116.54, 174.61, 220.00, 293.66],         // Bbmaj7
        [130.81, 196.00, 220.00, 261.63, 329.63]  // C6
      ]
    },
    {
      id: 'otono',
      name: 'Tarde de Otoño',
      desc: 'Re menor sereno · acordes de fieltro (Dm11 → Bbmaj7 → C → Am7)',
      tempoMs: 1450,
      chords: [
        [146.83, 220.00, 261.63, 349.23, 392.00], // Dm11
        [116.54, 174.61, 220.00, 293.66],         // Bbmaj7
        [130.81, 196.00, 261.63, 329.63],         // C
        [110.00, 196.00, 261.63, 329.63]          // Am7
      ]
    },
    {
      id: 'hilo',
      name: 'Taller de Hilo',
      desc: 'Sol mayor luminoso · pulso calmo (Gmaj7 → Em9 → Cmaj7 → D6)',
      tempoMs: 1050,
      chords: [
        [196.00, 246.94, 293.66, 369.99],         // Gmaj7
        [164.81, 246.94, 293.66, 369.99, 392.00], // Em9
        [130.81, 196.00, 246.94, 329.63],         // Cmaj7
        [146.83, 220.00, 246.94, 293.66, 369.99]  // D6
      ]
    }
  ];

  const NOTE_CATEGORIES = [
    { id: 'todas', label: 'Todas' },
    { id: 'costura', label: 'Costura / Medidas' },
    { id: 'recetas', label: 'Recetas' },
    { id: 'notas', label: 'Notas' }
  ];

  const SAMPLE_NOTE = {
    id: 'bienvenida-mile',
    category: 'costura',
    title: 'Libreta lista para tus medidas y recetas',
    body: 'Aquí puedes guardar tallas, telas, ingredientes o cualquier apunte. Todo queda guardado en tu teléfono aunque no tengas internet.',
    createdAt: '2026-12-28T00:00:00.000Z'
  };

  return {
    FOLDS,
    FIGURES,
    RAED_LETTER,
    MESSAGE_CATEGORIES,
    MESSAGES,
    SOUNDSCAPES,
    NOTE_CATEGORIES,
    SAMPLE_NOTE
  };
})();
