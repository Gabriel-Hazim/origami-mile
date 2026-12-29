/* Datos curados v2.0 — JAMILE · Atelier de Origami 3D, Porcelana & Costura */
window.MileData = (function () {
  const FOLDS = [
    {
      id: 1,
      stepLabel: 'Pliegue 1 de 5',
      title: 'Silencio que sostiene',
      subtitle: 'La base firme que da equilibrio a toda la familia',
      body: 'Hay personas que llegan haciendo alboroto y otras que simplemente están siempre ahí. Tú eres de las que sostienen la casa, el ánimo y a la familia sin pedir aplausos.',
      detail: 'En el origami, el primer doblez marca la columna de toda la pieza. Así ha sido tu presencia: discreta, serena y esencial.',
      foldingSteps: {
        grulla: { type: 'Valle', pct: 20, guide: 'Dobla el cuadrado de papel en diagonal uniendo puntas opuestas, marca bien la línea central y abre el pliegue en valle.' },
        loto: { type: 'Valle', pct: 20, guide: 'Marca una cruz central doblando por la mitad vertical y horizontal. Lleva las cuatro esquinas hacia el centro exacto.' },
        mariposa: { type: 'Valle', pct: 20, guide: 'Dobla el papel en diagonal formando dos triángulos limpios y presiona suavemente con un plegador o la yema del dedo para fijar la simetría.' }
      }
    },
    {
      id: 2,
      stepLabel: 'Pliegue 2 de 5',
      title: 'Porcelana Kintsugi',
      subtitle: 'Más valiosa y fuerte en cada batalla superada',
      body: 'En Japón existe el arte del kintsugi: cuando una pieza de porcelana atraviesa una grieta, no se esconde — se une con oro puro. Lo que tú has vencido en el cuerpo y en la mente no te restó luz: te hizo invencible.',
      detail: 'Eres una guerrera callada, con una voluntad que inspira respeto. Cada reto que dejaste atrás brilla hoy como un hilo de oro.',
      foldingSteps: {
        grulla: { type: 'Montaña', pct: 40, guide: 'Invierte el papel y realiza dos dobleces en montaña formando la base preliminar en forma de rombo con abertura inferior.' },
        loto: { type: 'Valle', pct: 40, guide: 'Con las primeras puntas ya en el centro, vuelve a llevar las cuatro nuevas esquinas exteriores hacia el punto medio.' },
        mariposa: { type: 'Montaña', pct: 40, guide: 'Voltea la pieza y empuja los laterales en montaña hacia el centro para formar un triángulo doble con alas superpuestas.' }
      }
    },
    {
      id: 3,
      stepLabel: 'Pliegue 3 de 5',
      title: 'Manos de oro y mucho futuro',
      subtitle: 'Costura a la medida, cocina con alma y acabado delicado',
      body: 'Lo que tocan tus manos sale bien hecho: una costura precisa casi de taller de alta moda, una comida que abraza el alma y el arte delicado que pones en cada acabado. Y además, nunca pierdes las ganas de estar al tanto del mundo.',
      detail: 'Ojalá todo eso que haces tan bien siga yendo mucho más allá: talento te sobra y tienes futuro de sobra por delante.',
      foldingSteps: {
        grulla: { type: 'Apertura', pct: 60, guide: 'Levanta la capa frontal del rombo hacia arriba (pliegue pétalo), estrechando los bordes laterales hacia la línea central.' },
        loto: { type: 'Montaña', pct: 60, guide: 'Voltea la flor con suavidad y dobla nuevamente las puntas al centro para crear el grosor firme de la porcelana.' },
        mariposa: { type: 'Apertura', pct: 60, guide: 'Sube las dos puntas frontales hacia el vértice superior manteniendo una curva limpia en las futuras alas mayores.' }
      }
    },
    {
      id: 4,
      stepLabel: 'Pliegue 4 de 5',
      title: 'Gracias por papá y por los míos',
      subtitle: 'Una entrega silenciosa que nunca olvidaré',
      body: 'Gracias de corazón por cuidar de papá con tanta dedicación, paciencia y cariño. Y gracias también por querer, acompañar y estar siempre pendiente de mis tres hijos como parte de tu vida.',
      detail: 'Ese amor tan grande que das sin pedir nada a cambio queda guardado para siempre en mi corazón y en la historia de esta familia.',
      foldingSteps: {
        grulla: { type: 'Valle', pct: 80, guide: 'Dobla los extremos inferiores hacia arriba formando el cuello y la cola con inclinación elegante. Pellizca la punta del cuello para el pico.' },
        loto: { type: 'Apertura', pct: 80, guide: 'Con cuidado, tira de los triángulos traseros hacia el frente uno a uno para abrir la primera corona de pétalos de loto.' },
        mariposa: { type: 'Valle', pct: 80, guide: 'Envuelve la punta trasera por encima del borde frontal formando la cabeza y asegura el centro con un pequeño doblez de pinza.' }
      }
    },
    {
      id: 5,
      stepLabel: 'Pliegue 5 de 5',
      title: 'Siempre contigo, hermanita',
      subtitle: 'El cariño de tu hermano Raed, para lo que sea',
      body: 'Te quiero mucho, Mile. Como hermano, quiero que sepas que siempre voy a estar aquí para ti, para apoyarte y acompañarte en lo que sea que necesites, hoy y siempre.',
      detail: 'Gira tu figura 3D arrastrándola o pulsa “Leer carta de Raed” para abrir el mensaje completo.',
      foldingSteps: {
        grulla: { type: 'Apertura', pct: 100, guide: 'Abre suavemente ambas alas hacia los lados y tira ligeramente para dar volumen al lomo de la grulla de porcelana.' },
        loto: { type: 'Apertura', pct: 100, guide: 'Levanta los pétalos internos y redondea con las yemas cada borde exterior para completar tu loto kintsugi.' },
        mariposa: { type: 'Apertura', pct: 100, guide: 'Separa el ángulo de las alas superiores e inferiores dando altura al dorso central de hilo dorado.' }
      }
    }
  ];

  /* Geometrías 2D compartidas para Postal PNG (viewBox 0 0 100 100) + Geometrías 3D para #origami3dCanvas */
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
        { pts: [[18, 56], [8, 26], [36, 46]], fill: '#C8664B', stroke: '#732732', foldAt: 3 },
        { pts: [[18, 56], [36, 46], [32, 68]], fill: '#9E3E28', stroke: '#5C1D28', foldAt: 3 },
        { pts: [[56, 52], [72, 74], [48, 66]], fill: '#E9D9C2', stroke: '#8E6230', foldAt: 4 },
        { pts: [[72, 74], [86, 36], [64, 58]], fill: '#F4EAE0', stroke: '#8E6230', foldAt: 4 },
        { pts: [[86, 36], [93, 30], [82, 34]], fill: '#B07D24', stroke: '#724D12', foldAt: 5 },
        { pts: [[68, 22], [54, 10], [49, 36]], fill: '#FBF6EE', stroke: '#B07D24', foldAt: 5 },
        { pts: [[68, 22], [49, 36], [56, 52]], fill: '#EFE1CC', stroke: '#B07D24', foldAt: 5 }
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
      ],
      /* Grafo indexado 3D (vértices compartidos en 5 etapas, 0 caras flotantes) */
      mesh3d: (function () {
        // 0:lomo, 1:panza, 2:hombroI, 3:hombroD, 4:pecho, 5:grupa,
        // 6:alaI_del, 7:alaI_tra, 8:alaI_punta, 9:alaD_del, 10:alaD_tra, 11:alaD_punta,
        // 12:cuello_garganta, 13:cabeza_I, 14:cabeza_D, 15:pico_punta, 16:cola_punta
        const stages = [
          // Pliegue 1: Hoja cuadrada diagonal casi plana doblada ligeramente en valle
          [
            [0.0, 0.04, 0.0], [0.0, -0.02, 0.0], [0.0, 0.02, 0.14], [0.0, 0.02, -0.14],
            [0.42, 0.0, 0.0], [-0.42, 0.0, 0.0],
            [0.24, 0.06, 0.36], [-0.24, 0.06, 0.36], [0.0, 0.16, 0.72],
            [0.24, 0.06, -0.36], [-0.24, 0.06, -0.36], [0.0, 0.16, -0.72],
            [0.58, 0.02, 0.0], [0.58, 0.04, 0.05], [0.58, 0.04, -0.05], [0.76, 0.0, 0.0],
            [-0.76, 0.0, 0.0]
          ],
          // Pliegue 2: Base preliminar en diamante 3D
          [
            [0.0, 0.14, 0.0], [0.0, -0.14, 0.0], [0.0, 0.03, 0.16], [0.0, 0.03, -0.16],
            [0.34, -0.02, 0.0], [-0.34, -0.02, 0.0],
            [0.22, 0.10, 0.30], [-0.22, 0.10, 0.30], [0.0, 0.18, 0.56],
            [0.22, 0.10, -0.30], [-0.22, 0.10, -0.30], [0.0, 0.18, -0.56],
            [0.56, 0.05, 0.0], [0.55, 0.11, 0.05], [0.55, 0.11, -0.05], [0.76, 0.06, 0.0],
            [-0.76, 0.06, 0.0]
          ],
          // Pliegue 3: Pliegue pétalo — alas subiendo simétricamente y cuerpo tomando volumen
          [
            [0.0, 0.18, 0.0], [0.0, -0.18, 0.0], [0.0, 0.04, 0.15], [0.0, 0.04, -0.15],
            [0.28, -0.05, 0.0], [-0.28, -0.04, 0.0],
            [0.22, 0.24, 0.36], [-0.22, 0.22, 0.34], [0.0, 0.56, 0.62],
            [0.22, 0.24, -0.36], [-0.22, 0.22, -0.34], [0.0, 0.56, -0.62],
            [0.50, 0.22, 0.0], [0.47, 0.30, 0.045], [0.47, 0.30, -0.045], [0.72, 0.24, 0.0],
            [-0.72, 0.22, 0.0]
          ],
          // Pliegue 4: Cuello y cola elevándose en diagonal elegante
          [
            [0.0, 0.16, 0.0], [0.0, -0.20, 0.0], [0.0, 0.04, 0.14], [0.0, 0.04, -0.14],
            [0.26, -0.06, 0.0], [-0.26, -0.05, 0.0],
            [0.22, 0.24, 0.40], [-0.22, 0.22, 0.38], [0.02, 0.52, 0.78],
            [0.22, 0.24, -0.40], [-0.22, 0.22, -0.38], [0.02, 0.52, -0.78],
            [0.54, 0.45, 0.0], [0.49, 0.55, 0.045], [0.49, 0.55, -0.045], [0.70, 0.58, 0.0],
            [-0.80, 0.46, 0.0]
          ],
          // Pliegue 5: Grulla de porcelana escultórica completa con alas abiertas y pico inclinado
          [
            [0.0, 0.16, 0.0], [0.0, -0.20, 0.0], [0.0, 0.04, 0.14], [0.0, 0.04, -0.14],
            [0.26, -0.06, 0.0], [-0.26, -0.05, 0.0],
            [0.25, 0.24, 0.44], [-0.23, 0.22, 0.42], [0.02, 0.42, 0.92],
            [0.25, 0.24, -0.44], [-0.23, 0.22, -0.42], [0.02, 0.42, -0.92],
            [0.56, 0.46, 0.0], [0.50, 0.57, 0.045], [0.50, 0.57, -0.045], [0.80, 0.44, 0.0],
            [-0.84, 0.48, 0.0]
          ]
        ];
        const faces = [
          // Torso diamante hermético (8 caras)
          { idx: [0, 2, 4], front: '#FBF6EE', back: '#E7D6BF' },
          { idx: [0, 4, 3], front: '#F5EBDC', back: '#E0CBB0' },
          { idx: [0, 3, 5], front: '#EFE1CC', back: '#DEC8AB' },
          { idx: [0, 5, 2], front: '#F4EAE0', back: '#DEC8AB' },
          { idx: [1, 4, 2], front: '#E8D5BC', back: '#D6BEA0' },
          { idx: [1, 3, 4], front: '#E4D0B5', back: '#D6BEA0' },
          { idx: [1, 5, 3], front: '#DEC8AB', back: '#C9AE8B' },
          { idx: [1, 2, 5], front: '#E9D6BB', back: '#C9AE8B' },
          // Ala izquierda (4 caras conectadas al borde del torso)
          { idx: [2, 4, 6], front: '#D67B60', back: '#F4EAE0' },
          { idx: [2, 6, 7], front: '#C8664B', back: '#EFE1CC' },
          { idx: [2, 7, 5], front: '#B3533A', back: '#E9D6BB' },
          { idx: [6, 8, 7], front: '#9E3E28', back: '#E8D5BC' },
          // Ala derecha (4 caras conectadas al borde del torso)
          { idx: [3, 9, 4], front: '#F4EAE0', back: '#D67B60' },
          { idx: [3, 10, 9], front: '#EFE1CC', back: '#C8664B' },
          { idx: [3, 5, 10], front: '#E9D6BB', back: '#B3533A' },
          { idx: [9, 10, 11], front: '#FBF6EE', back: '#9E3E28' },
          // Cuello conectado a torso y cabeza (7 caras)
          { idx: [4, 2, 12], front: '#EFE1CC', back: '#D8BD9B' },
          { idx: [2, 13, 12], front: '#FBF6EE', back: '#E4D0B5' },
          { idx: [4, 12, 3], front: '#F4EAE0', back: '#D8BD9B' },
          { idx: [3, 12, 14], front: '#E9D6BB', back: '#D6BEA0' },
          { idx: [2, 0, 13], front: '#E8D5BC', back: '#D6BEA0' },
          { idx: [0, 3, 14], front: '#EFE1CC', back: '#D6BEA0' },
          { idx: [0, 14, 13], front: '#DEC8AB', back: '#C9AE8B' },
          // Cabeza y pico dorado compartiendo borde exacto con cuello (3 caras)
          { idx: [12, 13, 15], front: '#D4A148', back: '#9C6D1E' },
          { idx: [12, 15, 14], front: '#E0B462', back: '#9C6D1E' },
          { idx: [13, 14, 15], front: '#B07D24', back: '#7B4E24' },
          // Cola lacada unida al borde trasero del torso (2 caras)
          { idx: [5, 2, 16], front: '#732732', back: '#9E3E28' },
          { idx: [5, 16, 3], front: '#8D3542', back: '#9E3E28' }
        ];
        const creases = [
          { edge: [4, 5], type: 'valley', step: 1 },
          { edge: [2, 3], type: 'valley', step: 1 },
          { edge: [2, 6], type: 'mountain', step: 2 },
          { edge: [3, 9], type: 'mountain', step: 2 },
          { edge: [6, 7], type: 'valley', step: 3 },
          { edge: [9, 10], type: 'valley', step: 3 },
          { edge: [4, 12], type: 'valley', step: 4 },
          { edge: [5, 16], type: 'valley', step: 4 },
          { edge: [13, 14], type: 'mountain', step: 5 },
          { edge: [2, 4], type: 'valley', step: 5 },
          { edge: [3, 4], type: 'valley', step: 5 }
        ];
        return { stages, faces, creases, breathMode: 'wing' };
      })()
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
        { pts: [[50, 78], [16, 48], [32, 54]], fill: '#C8664B', stroke: '#732732', foldAt: 2 },
        { pts: [[50, 78], [84, 48], [68, 54]], fill: '#9E3E28', stroke: '#732732', foldAt: 2 },
        { pts: [[50, 76], [28, 30], [44, 44]], fill: '#FBF6EE', stroke: '#B07D24', foldAt: 3 },
        { pts: [[50, 76], [72, 30], [56, 44]], fill: '#EFE1CC', stroke: '#B07D24', foldAt: 3 },
        { pts: [[50, 74], [36, 48], [50, 16]], fill: '#FBF6EE', stroke: '#B07D24', foldAt: 4 },
        { pts: [[50, 74], [64, 48], [50, 16]], fill: '#E9D6BB', stroke: '#B07D24', foldAt: 4 },
        { pts: [[50, 82], [34, 72], [66, 72]], fill: '#5B694D', stroke: '#3B4630', foldAt: 5 },
        { pts: [[50, 78], [20, 70], [36, 64]], fill: '#718061', stroke: '#3B4630', foldAt: 5 },
        { pts: [[50, 78], [80, 70], [64, 64]], fill: '#5B694D', stroke: '#3B4630', foldAt: 5 }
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
      ],
      mesh3d: (function () {
        // Loto Kintsugi de 3 coronas con pétalos anchos en forma de rombo unidos al cuenco central
        // 0: base inferior, 1: centro corazón dorado, 2..9: anillo H[0..7]
        // 10..33: 8 hojas salvia (izq, tip, der), 34..57: 8 pétalos terracota, 58..81: 8 pétalos porcelana
        const stagesCfg = [
          // Pliegue 1: base octagonal casi plana
          { rH: 0.22, yB: -0.06, yH: -0.02, r1M: 0.56, y1M: 0.0, r1T: 0.88, y1T: 0.04, r2M: 0.50, y2M: 0.04, r2T: 0.78, y2T: 0.10, r3M: 0.36, y3M: 0.08, r3T: 0.54, y3T: 0.14 },
          // Pliegue 2: cuenco doble recogiendo bordes
          { rH: 0.20, yB: -0.14, yH: -0.06, r1M: 0.54, y1M: -0.02, r1T: 0.84, y1T: 0.12, r2M: 0.46, y2M: 0.06, r2T: 0.70, y2T: 0.24, r3M: 0.34, y3M: 0.14, r3T: 0.48, y3T: 0.34 },
          // Pliegue 3: capullo erguido en volumen 3D
          { rH: 0.18, yB: -0.22, yH: -0.08, r1M: 0.48, y1M: -0.04, r1T: 0.70, y1T: 0.22, r2M: 0.36, y2M: 0.12, r2T: 0.44, y2T: 0.48, r3M: 0.24, y3M: 0.22, r3T: 0.28, y3T: 0.56 },
          // Pliegue 4: corona exterior abriéndose
          { rH: 0.18, yB: -0.24, yH: -0.08, r1M: 0.56, y1M: -0.10, r1T: 0.88, y1T: 0.08, r2M: 0.48, y2M: 0.06, r2T: 0.68, y2T: 0.36, r3M: 0.28, y3M: 0.20, r3T: 0.36, y3T: 0.52 },
          // Pliegue 5: Loto Kintsugi completamente abierto y escultórico
          { rH: 0.18, yB: -0.24, yH: -0.08, r1M: 0.58, y1M: -0.12, r1T: 0.94, y1T: 0.02, r2M: 0.50, y2M: 0.04, r2T: 0.78, y2T: 0.28, r3M: 0.32, y3M: 0.18, r3T: 0.46, y3T: 0.46 }
        ];
        const buildStage = (cfg) => {
          const verts = [[0, cfg.yB, 0], [0, cfg.yH, 0]];
          for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI * 2) / 8;
            verts.push([Math.cos(a) * cfg.rH, cfg.yH, Math.sin(a) * cfg.rH]);
          }
          const pushTier = (offset, rM, yM, rT, yT, halfW) => {
            for (let i = 0; i < 8; i++) {
              const a = (i * Math.PI * 2) / 8 + offset;
              verts.push([Math.cos(a - halfW) * rM, yM, Math.sin(a - halfW) * rM]);
              verts.push([Math.cos(a) * rT, yT, Math.sin(a) * rT]);
              verts.push([Math.cos(a + halfW) * rM, yM, Math.sin(a + halfW) * rM]);
            }
          };
          pushTier(0, cfg.r1M, cfg.y1M, cfg.r1T, cfg.y1T, 0.34);
          pushTier(Math.PI / 8, cfg.r2M, cfg.y2M, cfg.r2T, cfg.y2T, 0.32);
          pushTier(0, cfg.r3M, cfg.y3M, cfg.r3T, cfg.y3T, 0.30);
          return verts;
        };
        const stages = stagesCfg.map(buildStage);
        const faces = [];
        const creases = [];
        // Cuenco central dorado + base inferior (16 caras)
        for (let i = 0; i < 8; i++) {
          const h0 = 2 + i;
          const h1 = 2 + ((i + 1) % 8);
          faces.push({ idx: [0, h1, h0], front: '#435036', back: '#5B694D' });
          faces.push({ idx: [1, h0, h1], front: '#E0B462', back: '#B07D24' });
        }
        // Tier 1: 8 hojas verde salvia (16 caras)
        for (let i = 0; i < 8; i++) {
          const h = 2 + i;
          const l = 10 + i * 3, tip = l + 1, r = l + 2;
          faces.push({ idx: [h, l, tip], front: i % 2 === 0 ? '#5B694D' : '#6F7F60', back: '#435036' });
          faces.push({ idx: [h, tip, r], front: i % 2 === 0 ? '#6F7F60' : '#536247', back: '#435036' });
          if (i % 2 === 0) creases.push({ edge: [h, tip], type: 'valley', step: 1 });
        }
        // Tier 2: 8 pétalos exteriores terracota y seda (16 caras)
        for (let i = 0; i < 8; i++) {
          const h = 2 + i;
          const l = 34 + i * 3, tip = l + 1, r = l + 2;
          faces.push({ idx: [h, l, tip], front: i % 2 === 0 ? '#C8664B' : '#B3533A', back: '#F3E7D4' });
          faces.push({ idx: [h, tip, r], front: i % 2 === 0 ? '#9E3E28' : '#C8664B', back: '#EFE1CC' });
          if (i % 2 === 0) creases.push({ edge: [h, tip], type: 'mountain', step: 3 });
          if (i % 2 === 1) creases.push({ edge: [l, r], type: 'valley', step: 2 });
        }
        // Tier 3: 8 pétalos interiores porcelana y oro (16 caras)
        for (let i = 0; i < 8; i++) {
          const h = 2 + i;
          const l = 58 + i * 3, tip = l + 1, r = l + 2;
          faces.push({ idx: [h, l, tip], front: i % 2 === 0 ? '#FBF6EE' : '#F4EAE0', back: '#E0B462' });
          faces.push({ idx: [h, tip, r], front: i % 2 === 0 ? '#EFE1CC' : '#FBF6EE', back: '#D4A148' });
          if (i % 2 === 0) creases.push({ edge: [h, tip], type: 'valley', step: 4 });
          if (i % 2 === 1) creases.push({ edge: [l, tip], type: 'mountain', step: 5 });
        }
        return { stages, faces, creases, breathMode: 'bloom' };
      })()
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
        { pts: [[16, 22], [12, 46], [34, 52]], fill: '#C8664B', stroke: '#732732', foldAt: 2 },
        { pts: [[84, 22], [88, 46], [66, 52]], fill: '#9E3E28', stroke: '#732732', foldAt: 2 },
        { pts: [[50, 48], [22, 66], [34, 52]], fill: '#E4D0B5', stroke: '#8E6230', foldAt: 3 },
        { pts: [[50, 48], [78, 66], [66, 52]], fill: '#D8B796', stroke: '#8E6230', foldAt: 3 },
        { pts: [[50, 56], [28, 82], [22, 66]], fill: '#732732', stroke: '#4E1720', foldAt: 4 },
        { pts: [[50, 56], [72, 82], [78, 66]], fill: '#8B3340', stroke: '#4E1720', foldAt: 4 },
        { pts: [[50, 26], [46, 50], [50, 74]], fill: '#B07D24', stroke: '#6E4A1D', foldAt: 5 },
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
      ],
      mesh3d: (function () {
        // 0:cabeza, 1:tórax sup, 2:tórax inf, 3:cola, 4:cuerpoI, 5:cuerpoD,
        // 6:alaSupI_punta, 7:alaSupI_codo, 8:alaSupI_union, 9:alaSupD_punta, 10:alaSupD_codo, 11:alaSupD_union,
        // 12:alaInfI_ext, 13:alaInfI_punta, 14:alaInfD_ext, 15:alaInfD_punta
        const stages = [
          // Pliegue 1: Hoja diagonal casi plana doblada suavemente en valle
          [
            [0.0, 0.36, -0.02], [0.0, 0.14, 0.0], [0.0, -0.06, 0.0], [0.0, -0.34, -0.02],
            [-0.10, 0.06, 0.03], [0.10, 0.06, 0.03],
            [-0.68, 0.56, 0.10], [-0.76, 0.06, 0.08], [-0.40, -0.02, 0.05],
            [0.68, 0.56, 0.10], [0.76, 0.06, 0.08], [0.40, -0.02, 0.05],
            [-0.56, -0.32, 0.06], [-0.30, -0.62, 0.04],
            [0.56, -0.32, 0.06], [0.30, -0.62, 0.04]
          ],
          // Pliegue 2: Base triangular doble tomando volumen
          [
            [0.0, 0.38, -0.04], [0.0, 0.15, 0.0], [0.0, -0.06, 0.0], [0.0, -0.36, -0.04],
            [-0.09, 0.06, 0.05], [0.09, 0.06, 0.05],
            [-0.58, 0.50, 0.24], [-0.66, 0.06, 0.18], [-0.36, -0.02, 0.09],
            [0.58, 0.50, 0.24], [0.66, 0.06, 0.18], [0.36, -0.02, 0.09],
            [-0.48, -0.28, 0.14], [-0.26, -0.56, 0.09],
            [0.48, -0.28, 0.14], [0.26, -0.56, 0.09]
          ],
          // Pliegue 3: Alas superiores elevándose en V
          [
            [0.0, 0.38, -0.04], [0.0, 0.15, 0.0], [0.0, -0.06, 0.0], [0.0, -0.36, -0.04],
            [-0.09, 0.06, 0.06], [0.09, 0.06, 0.06],
            [-0.78, 0.62, 0.44], [-0.74, 0.12, 0.30], [-0.40, 0.0, 0.12],
            [0.78, 0.62, 0.44], [0.74, 0.12, 0.30], [0.40, 0.0, 0.12],
            [-0.52, -0.30, 0.18], [-0.28, -0.60, 0.12],
            [0.52, -0.30, 0.18], [0.28, -0.60, 0.12]
          ],
          // Pliegue 4: Alas inferiores descendiendo y separando ángulo diedro
          [
            [0.0, 0.40, -0.02], [0.0, 0.16, 0.0], [0.0, -0.06, 0.0], [0.0, -0.36, -0.02],
            [-0.08, 0.06, 0.08], [0.08, 0.06, 0.08],
            [-0.84, 0.60, 0.42], [-0.80, 0.10, 0.26], [-0.42, -0.02, 0.10],
            [0.84, 0.60, 0.42], [0.80, 0.10, 0.26], [0.42, -0.02, 0.10],
            [-0.60, -0.38, 0.26], [-0.34, -0.70, 0.18],
            [0.60, -0.38, 0.26], [0.34, -0.70, 0.18]
          ],
          // Pliegue 5: Mariposa de hilo completa desplegada en 3D
          [
            [0.0, 0.42, 0.02], [0.0, 0.16, 0.0], [0.0, -0.06, 0.0], [0.0, -0.38, -0.02],
            [-0.08, 0.06, 0.09], [0.08, 0.06, 0.09],
            [-0.90, 0.58, 0.36], [-0.82, 0.06, 0.22], [-0.42, -0.02, 0.09],
            [0.90, 0.58, 0.36], [0.82, 0.06, 0.22], [0.42, -0.02, 0.09],
            [-0.64, -0.38, 0.24], [-0.36, -0.74, 0.15],
            [0.64, -0.38, 0.24], [0.36, -0.74, 0.15]
          ]
        ];
        const faces = [
          // Espina dorsal central dorada (6 caras)
          { idx: [0, 4, 1], front: '#D4A148', back: '#9C6D1E' },
          { idx: [1, 4, 2], front: '#C6923A', back: '#9C6D1E' },
          { idx: [2, 4, 3], front: '#B07D24', back: '#7B4E24' },
          { idx: [0, 1, 5], front: '#E0B462', back: '#9C6D1E' },
          { idx: [1, 2, 5], front: '#D4A148', back: '#9C6D1E' },
          { idx: [2, 3, 5], front: '#C6923A', back: '#7B4E24' },
          // Ala superior izquierda + puente + ala inferior izquierda (7 caras conectadas)
          { idx: [1, 6, 4], front: '#FBF6EE', back: '#EFE1CC' },
          { idx: [4, 6, 7], front: '#C8664B', back: '#A6462F' },
          { idx: [4, 7, 8], front: '#EFE1CC', back: '#E4D0B5' },
          { idx: [4, 8, 2], front: '#E4D0B5', back: '#D6BE9E' },
          { idx: [2, 8, 12], front: '#E4D0B5', back: '#D6BE9E' },
          { idx: [2, 12, 13], front: '#732732', back: '#9E3E28' },
          { idx: [2, 13, 3], front: '#8B3340', back: '#9E3E28' },
          // Ala superior derecha + puente + ala inferior derecha (7 caras conectadas)
          { idx: [1, 5, 9], front: '#EFE1CC', back: '#FBF6EE' },
          { idx: [5, 10, 9], front: '#9E3E28', back: '#C8664B' },
          { idx: [5, 11, 10], front: '#F4EAE0', back: '#E4D0B5' },
          { idx: [5, 2, 11], front: '#D8B796', back: '#E4D0B5' },
          { idx: [2, 14, 11], front: '#D8B796', back: '#E4D0B5' },
          { idx: [2, 15, 14], front: '#8B3340', back: '#9E3E28' },
          { idx: [2, 3, 15], front: '#732732', back: '#9E3E28' }
        ];
        const creases = [
          { edge: [0, 3], type: 'valley', step: 1 },
          { edge: [4, 6], type: 'mountain', step: 2 },
          { edge: [5, 9], type: 'mountain', step: 2 },
          { edge: [4, 8], type: 'valley', step: 3 },
          { edge: [5, 11], type: 'valley', step: 3 },
          { edge: [2, 12], type: 'mountain', step: 4 },
          { edge: [2, 14], type: 'mountain', step: 4 },
          { edge: [1, 4], type: 'mountain', step: 5 },
          { edge: [1, 5], type: 'mountain', step: 5 }
        ];
        return { stages, faces, creases, breathMode: 'wing' };
      })()
    }
  ];

  const RAED_LETTER = {
    title: 'Para Jamile (mi hermanita Mile)',
    paragraphs: [
      'Querida hermanita Mile, quiero empezar diciéndote con todo el corazón que te quiero mucho y que valoro inmensamente todo lo que haces por nuestra familia.',
      'Gracias de alma por cuidar de papá con tanta entrega, paciencia y amor, y por estar siempre pendiente de todos nosotros. Gracias también por todo el cariño, la atención y la guía que siempre le has dado a mis tres hijos: ese gesto tuyo vale oro y nunca lo doy por sentado.',
      'Admiro profundamente tu fuerza —la física y la mental— para superar cada prueba difícil en silencio, con valentía y dignidad. Y tienes unas manos bendecidas: lo que coses a la medida, lo que cocinas con tanto sazón, el arte delicado que pones en cada acabado y tu mente siempre despierta al mundo. Quiero verte llevar todo lo que haces tan bien mucho más allá, porque talento tienes y futuro hay de sobra.',
      'Este pequeño regalo de porcelana y origami es solo para recordarte lo valiosa que eres: como el kintsugi, cada prueba superada brilla como oro en ti. Y nunca olvides que como hermano siempre voy a estar aquí para ti, para lo que sea que necesites, hoy y siempre.'
    ],
    signature: 'Con todo mi cariño, tu hermano Raed.'
  };

  const MESSAGE_CATEGORIES = [
    { id: 'momento', label: 'Momento del día' },
    { id: 'fuerza', label: 'Fuerza Serena' },
    { id: 'familia', label: 'Cariño y Hogar' },
    { id: 'oficio', label: 'Oficio y Futuro' },
    { id: 'mias', label: 'Mis frases' }
  ];

  const MESSAGES = [
    /* 3 Mañana, 3 Tarde, 3 Noche = 9 momento del día */
    { id: 't1', cat: 'manana', text: 'Buenos días, hermanita Mile: hoy camina sin prisa, que tu talento y tu calma ya abren caminos.', author: 'Para empezar el día' },
    { id: 't2', cat: 'manana', text: 'Que esta mañana traiga café tibio, buenas noticias y la certeza de que tienes futuro de sobra.', author: 'Mañana serena' },
    { id: 't3', cat: 'manana', text: 'Hoy merece comenzar con una sonrisa tranquila: te quiero mucho y admiro tu fuerza.', author: 'Tu hermano Raed' },
    { id: 'td1', cat: 'tarde', text: 'A mitad del día recuerda respirar hondo y mirar cuánto has logrado hoy con tus propias manos.', author: 'Pausa de tarde' },
    { id: 'td2', cat: 'tarde', text: 'Si el ritmo se pone intenso, baja un cambio: lo que haces bien no necesita atropello.', author: 'Tarde en calma' },
    { id: 'td3', cat: 'tarde', text: 'Gracias por todo lo que sostienes con tanto cariño. Que la tarde te devuelva un poco de paz.', author: 'Con gratitud' },
    { id: 'n1', cat: 'noche', text: 'Buenas noches, Mile: hoy hiciste más que suficiente. Suelta el cansancio y descansa en paz.', author: 'Cierre sereno' },
    { id: 'n2', cat: 'noche', text: 'La porcelana reposa para seguir brillando mañana. Duerme tranquila: siempre estoy contigo.', author: 'Tu hermano Raed' },
    { id: 'n3', cat: 'noche', text: 'Que esta noche sea abrigo para tu mente fuerte y tus manos trabajadoras. Dulces sueños.', author: 'Buenas noches' },

    /* 9 Fuerza Serena */
    { id: 'f1', cat: 'fuerza', text: 'La verdadera fuerza no siempre grita: a veces respira hondo, ordena la casa y sigue adelante.', author: 'Para mi hermanita Mile' },
    { id: 'f2', cat: 'fuerza', text: 'Como la porcelana Kintsugi, cada reto superado dejó una línea de oro en tu carácter.', author: 'Para mi hermanita Mile' },
    { id: 'f3', cat: 'fuerza', text: 'No tienes que demostrarle nada a nadie: tu constancia habla más alto que mil palabras.', author: 'Con admiración' },
    { id: 'f4', cat: 'fuerza', text: 'Descansar también es parte de ser valiente. Hoy date permiso de ir a tu propio ritmo.', author: 'Pausa serena' },
    { id: 'f5', cat: 'fuerza', text: 'Quien vence en silencio lo que otros ni imaginan, tiene una mente de acero y un alma noble.', author: 'De Raed' },
    { id: 'f6', cat: 'fuerza', text: 'El otoño recuerda algo sabio: soltar lo pesado abre espacio para lo más limpio y verdadero.', author: 'Para tu día' },
    { id: 'f7', cat: 'fuerza', text: 'Has atravesado tormentas enteras y aún conservas la dulzura en la mirada. Eso es grandeza.', author: 'Con respeto' },
    { id: 'f8', cat: 'fuerza', text: 'Un paso firme cada mañana vale más que correr agotada. Tu calma es tu ventaja.', author: 'Fuerza callada' },
    { id: 'f9', cat: 'fuerza', text: 'Tu voluntad es la costura invisible que mantiene firme todo lo que tocas.', author: 'Hilo de oro' },

    /* 9 Cariño y Hogar */
    { id: 'a1', cat: 'familia', text: 'Gracias por cuidar de papá con tanta entrega y por estar siempre al pendiente de nosotros.', author: 'Tu hermano Raed' },
    { id: 'a2', cat: 'familia', text: 'La familia no se mide solo por lo que se dice, sino por quién nunca falla. Tú jamás has fallado.', author: 'Tu hermano Raed' },
    { id: 'a3', cat: 'familia', text: 'Te quiero mucho, Mile. Gracias por querer y acompañar a mis tres hijos con un corazón tan grande.', author: 'Con todo mi cariño' },
    { id: 'a4', cat: 'familia', text: 'Como hermano, siempre voy a estar aquí para ti, para lo que sea que necesites, hoy y siempre.', author: 'De Raed para Mile' },
    { id: 'a5', cat: 'familia', text: 'Tu presencia convierte cualquier reunión sencilla en un hogar de verdad.', author: 'Con gratitud' },
    { id: 'a6', cat: 'familia', text: 'Cuidar de papá y estar pendiente de todos dice más de tu nobleza que cualquier palabra.', author: 'Tu hermano Raed' },
    { id: 'a7', cat: 'familia', text: 'Que siempre recuerdes que tienes un hermano que te quiere, te admira y camina contigo.', author: 'Siempre contigo' },
    { id: 'a8', cat: 'familia', text: 'Las raíces más fuertes no se ven a simple vista; sostienen en silencio a toda la familia.', author: 'Para mi hermanita Mile' },
    { id: 'a9', cat: 'familia', text: 'Si alguna vez te sientes cansada, abre este rincón y recuerda cuánto te quiero.', author: 'Con cariño' },

    /* 9 Oficio y Futuro */
    { id: 'm1', cat: 'oficio', text: 'Coser a la medida es ver la belleza antes de cortar la tela. Ese ojo fino tuyo es un don.', author: 'Manos de oro' },
    { id: 'm2', cat: 'oficio', text: 'Una buena comida lleva paciencia, sazón y cariño: exactamente los tres ingredientes que te sobran.', author: 'Sazón de hogar' },
    { id: 'm3', cat: 'oficio', text: 'Cada puntada recta, cada acabado delicado y cada plato servido llevan tu sello de excelencia.', author: 'Oficio con alma' },
    { id: 'm4', cat: 'oficio', text: 'Estar atenta al mundo mantiene la mente viva, despierta y joven. Nunca pierdas esa curiosidad.', author: 'Mente despierta' },
    { id: 'm5', cat: 'oficio', text: 'Todo lo que sabes hacer tan bien puede llegar mucho más lejos: futuro tienes de sobra.', author: 'Tu hermano Raed' },
    { id: 'm6', cat: 'oficio', text: 'Como en el origami, tu talento transforma lo sencillo en algo digno de guardar.', author: 'Arte y precisión' },
    { id: 'm7', cat: 'oficio', text: 'Tu cocina no solo alimenta: reúne, calma y deja recuerdos que duran toda la vida.', author: 'Gracias, hermanita' },
    { id: 'm8', cat: 'oficio', text: 'Nunca te pongas límites pequeños: tu oficio, tu talento y tu constancia tienen mucho camino por delante.', author: 'Futuro de sobra' },
    { id: 'm9', cat: 'oficio', text: 'Ojalá hoy disfrutes algo hecho solo para ti, con la misma dedicación que tú le das a los demás.', author: 'Con cariño' }
  ];

  const PREDICTION_2027 = {
    zodiac: [
      { id: 'capricornio', name: 'Capricornio', element: 'Tierra', start: [12, 22], end: [1, 19], note: 'Año para consolidar tu oficio con calma, estructura y decisiones sólidas.' },
      { id: 'acuario', name: 'Acuario', element: 'Aire', start: [1, 20], end: [2, 18], note: 'Tus ideas originales se vuelven proyectos reales cuando las ordenas paso a paso.' },
      { id: 'piscis', name: 'Piscis', element: 'Agua', start: [2, 19], end: [3, 20], note: 'Sensibilidad fina para el diseño, la cocina y el cuidado de quienes más quieres.' },
      { id: 'aries', name: 'Aries', element: 'Fuego', start: [3, 21], end: [4, 19], note: 'Impulso renovado: lo que antes dejaste en pausa ahora pide tu primer corte decidido.' },
      { id: 'tauro', name: 'Tauro', element: 'Tierra', start: [4, 20], end: [5, 20], note: 'Paciencia fértil: cada detalle bien hecho construye estabilidad y orgullo propio.' },
      { id: 'geminis', name: 'Géminis', element: 'Aire', start: [5, 21], end: [6, 20], note: 'Tu curiosidad por el mundo te acerca oportunidades y conversaciones valiosas.' },
      { id: 'cancer', name: 'Cáncer', element: 'Agua', start: [6, 21], end: [7, 22], note: 'Tu corazón protector recibe este año un retorno más grande de cariño y tranquilidad.' },
      { id: 'leo', name: 'Leo', element: 'Fuego', start: [7, 23], end: [8, 22], note: 'Momento de mostrar sin timidez lo que haces con tanta excelencia y señorío.' },
      { id: 'virgo', name: 'Virgo', element: 'Tierra', start: [8, 23], end: [9, 22], note: 'Tu ojo impecable en costuras y acabados abre puertas hacia encargos más especiales.' },
      { id: 'libra', name: 'Libra', element: 'Aire', start: [9, 23], end: [10, 22], note: 'Equilibrio entre dar a los demás y regalarte tiempo para tu propia alegría.' },
      { id: 'escorpio', name: 'Escorpio', element: 'Agua', start: [10, 23], end: [11, 21], note: 'Fuerza mental serena: transformas lo difícil en sabiduría y carácter dorado.' },
      { id: 'sagitario', name: 'Sagitario', element: 'Fuego', start: [11, 22], end: [12, 21], note: 'Horizontes nuevos: atrévete a aprender, enseñar o llevar tu talento más lejos.' }
    ],
    years: {
      1: {
        title: 'Año de Primeros Pliegues',
        motto: 'En 2027 empiezas una etapa nueva: lo que siembres con calma florecerá en grande.',
        figure: 'grulla',
        color: 'Terracota Seda',
        pillars: {
          oficio: 'Excelente año para lanzar una idea propia de costura o recetas con tu sello personal.',
          fuerza: 'Energía renovada cuando eliges horarios claros y priorizas tu descanso real.',
          hogar: 'Tus cuidados siguen siendo luz, y aprenderás a dejar que también te cuiden a ti.',
          puerta: 'Un comienzo valiente en el primer trimestre te abre caminos inesperados.'
        },
        seasons: ['Ene–Mar: definir tu meta principal', 'Abr–Jun: dar el primer paso sin miedo', 'Jul–Sep: mostrar tu trabajo con orgullo', 'Oct–Dic: recoger el primer gran fruto']
      },
      2: {
        title: 'Año de Alianzas y Armonía',
        motto: 'En 2027 la paciencia fina te acerca a las personas y oportunidades correctas.',
        figure: 'loto',
        color: 'Porcelana Marfil',
        pillars: {
          oficio: 'Colaboraciones o recomendaciones boca a boca multiplicarán el valor de tus manos.',
          fuerza: 'Cuidar tu ritmo y evitar cargar todo sola será tu mayor superpoder.',
          hogar: 'Vínculos familiares más serenos, conversaciones sinceras y gratitud compartida.',
          puerta: 'Una propuesta sencilla puede convertirse en un apoyo duradero.'
        },
        seasons: ['Ene–Mar: ordenar tiempos y prioridades', 'Abr–Jun: escuchar alianzas prometedoras', 'Jul–Sep: fortalecer tu círculo de apoyo', 'Oct–Dic: cerrar el año en paz y unión']
      },
      3: {
        title: 'Año de Creación y Voz Propia',
        motto: 'En 2027 tu creatividad pide vitrina: lo que sabes hacer merece ser admirado.',
        figure: 'mariposa',
        color: 'Oro Antiguo',
        pillars: {
          oficio: 'Momento brillante para experimentar nuevos patrones, diseños, sabores y acabados.',
          fuerza: 'Disfrutar pequeños gustos propios te recarga más que cualquier descanso largo.',
          hogar: 'Risas en la mesa y recuerdos cálidos alrededor de lo que cocinas y compartes.',
          puerta: 'Comparte tus logros por fotos: alguien que admira tu talento abrirá una puerta.'
        },
        seasons: ['Ene–Mar: explorar nuevas ideas', 'Abr–Jun: crear tu mejor pieza del año', 'Jul–Sep: compartirla y recibir reconocimiento', 'Oct–Dic: celebrar tus avances sin modestia']
      },
      4: {
        title: 'Año de Bases Sólidas',
        motto: 'Puntada recta sobre puntada recta: 2027 te regala estabilidad duradera.',
        figure: 'grulla',
        color: 'Verde Salvia',
        pillars: {
          oficio: 'Tu disciplina convierte cualquier proyecto artesanal en orden, ahorro y confianza.',
          fuerza: 'Rutinas suaves de salud, sueño y calma fortalecen cuerpo y mente.',
          hogar: 'El hogar encuentra mejor equilibrio gracias a tu constancia ejemplar.',
          puerta: 'Lo que estructures este año te dará tranquilidad por muchos años.'
        },
        seasons: ['Ene–Mar: organizar tu taller y notas', 'Abr–Jun: consolidar hábitos firmes', 'Jul–Sep: revisar avances y ajustar medidas', 'Oct–Dic: disfrutar seguridad y orgullo']
      },
      5: {
        title: 'Año de Nuevos Horizontes',
        motto: 'En 2027 se mueven las piezas a tu favor: hay más mundo y futuro esperándote.',
        figure: 'mariposa',
        color: 'Ámbar Otoñal',
        pillars: {
          oficio: 'Anímate a probar una técnica nueva o ampliar tus clientes y proyectos.',
          fuerza: 'Cambiar de aire y aprender algo distinto mantiene tu mente ágil y despierta.',
          hogar: 'Aire fresco en la rutina familiar, más flexibilidades y menos peso.',
          puerta: 'Un viaje, curso o noticia imprevista trae ilusión renovada.'
        },
        seasons: ['Ene–Mar: abrir espacio a lo nuevo', 'Abr–Jun: aprender una herramienta o técnica', 'Jul–Sep: expandir tus horizontes', 'Oct–Dic: agradecer todo lo transformado']
      },
      6: {
        title: 'Año de Hogar y Belleza',
        motto: 'Tu amor por los tuyos vuelve multiplicado en calma, belleza y reconocimiento.',
        figure: 'loto',
        color: 'Burdeos Laca',
        pillars: {
          oficio: 'Todo lo hecho a la medida y con estética cuidada tendrá gran demanda.',
          fuerza: 'Equilibrar tu entrega por la familia con tiempo exclusivo para ti será clave.',
          hogar: 'Año luminoso para el cariño familiar, la salud en casa y la gratitud sincera.',
          puerta: 'Crear un espacio propio —tu rincón atelier— te dará mucha alegría.'
        },
        seasons: ['Ene–Mar: embellecer tu entorno diario', 'Abr–Jun: disfrutar logros en familia', 'Jul–Sep: consentir tu propio bienestar', 'Oct–Dic: cerrar el año rodeada de cariño']
      },
      7: {
        title: 'Año de Sabiduría y Maestría',
        motto: 'Tu mente serena encuentra claridad profunda: este es tu año para perfeccionar tu arte.',
        figure: 'loto',
        color: 'Crema Washi',
        pillars: {
          oficio: 'Perfeccionar un detalle maestro elevará la calidad y valor de tu trabajo.',
          fuerza: 'Silencio elegido, lectura y calma fortalecen aún más tu templanza mental.',
          hogar: 'Comprensión profunda en tus lazos; menos ruido y más lealtad real.',
          puerta: 'Una intuición acertada te guía hacia una decisión que trae paz.'
        },
        seasons: ['Ene–Mar: observar y planear en calma', 'Abr–Jun: profundizar en tu maestría', 'Jul–Sep: tomar decisiones con claridad', 'Oct–Dic: sentir serenidad plena']
      },
      8: {
        title: 'Año de Cosecha y Logros',
        motto: '2027 recompensa tu esfuerzo silencioso: es tiempo de recoger frutos concretos.',
        figure: 'grulla',
        color: 'Oro Bruñido',
        pillars: {
          oficio: 'Tus habilidades se traducen en mejores ingresos, valoración y proyectos grandes.',
          fuerza: 'Confía en tu criterio: tienes experiencia y autoridad real en lo que haces.',
          hogar: 'Tu ejemplo de lucha inspira respeto y tranquilidad a quienes caminan contigo.',
          puerta: 'Reconocer cuánto vales abre la puerta a una oportunidad justa y próspera.'
        },
        seasons: ['Ene–Mar: valorar tu trabajo en su justa medida', 'Abr–Jun: avanzar en metas concretas', 'Jul–Sep: consolidar frutos y ahorro', 'Oct–Dic: celebrar tu año de cosecha']
      },
      9: {
        title: 'Año de Gratitud y Renacer',
        motto: 'Cierras un ciclo con honores y oro puro para abrir una década aún más bonita.',
        figure: 'mariposa',
        color: 'Terracota y Oro',
        pillars: {
          oficio: 'Termina proyectos pendientes y limpia tu taller: deja listo el lienzo para crecer.',
          fuerza: 'Soltar cargas viejas te devuelve ligereza, salud emocional y energía limpia.',
          hogar: 'Gratitud profunda por el camino recorrido junto a quienes amas.',
          puerta: 'Hacia fin de año llega una señal clara de tu siguiente gran capítulo.'
        },
        seasons: ['Ene–Mar: cerrar asuntos con paz', 'Abr–Jun: soltar lo que ya cumplió su ciclo', 'Jul–Sep: honrar tus logros acumulados', 'Oct–Dic: preparar el renacer de 2028']
      }
    }
  };

  const ATELIER_CATEGORIES = [
    { id: 'todas', label: 'Todos' },
    { id: 'costura', label: 'Alta Costura' },
    { id: 'cocina', label: 'Cocina y Sazón' },
    { id: 'origami', label: 'Origami y Porcelana' },
    { id: 'meta', label: 'Meta 2027' }
  ];

  const SAMPLE_ACHIEVEMENT = {
    id: 'atelier-inicio',
    category: 'costura',
    status: 'en_progreso',
    title: 'Mi primera creación destacada 2027',
    detail: 'Usa esta vitrina para guardar tus prendas a la medida, recetas especiales, figuras de origami o metas. Todo se queda seguro en tu teléfono.',
    measures: '',
    photoId: null,
    createdAt: '2026-12-28T00:00:00.000Z'
  };

  const SOUNDSCAPES = [
    {
      id: 'porcelana',
      name: 'Cajita de Porcelana',
      desc: 'F major cálido · arpegio delicado (Fmaj9 → Dm9 → Bbmaj7 → C6)',
      tempoMs: 1150,
      chords: [
        [174.61, 220.00, 261.63, 329.63, 392.00], // Fmaj9
        [146.83, 220.00, 261.63, 329.63],         // Dm9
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

  return {
    FOLDS,
    FIGURES,
    RAED_LETTER,
    MESSAGE_CATEGORIES,
    MESSAGES,
    PREDICTION_2027,
    ATELIER_CATEGORIES,
    SAMPLE_ACHIEVEMENT,
    SOUNDSCAPES
  };
})();
