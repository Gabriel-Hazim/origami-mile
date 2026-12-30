/* Base de datos curada v3.0 — JAMILE NOVA · Salud, IA, Monetización y Horóscopo 2027 */
window.MileData = (function () {
  /* 45 frases luminosas al hacer clic/tocar en el lienzo interactivo */
  const CLICK_SPARKS = [
    'Tu energía hoy vale oro',
    'Mente despierta, futuro de sobra',
    'Respira hondo: tu salud va primero',
    'Cada paso firme abre una puerta nueva',
    'Tu talento merece ingresos justos',
    'Hoy eliges calma, claridad y vigor',
    'Tienes manos bendecidas y visión',
    'Aprender algo nuevo te mantiene joven',
    'Tu fuerza mental inspira respeto',
    'Date permiso de avanzar a tu ritmo',
    'Hoy llegan ideas prácticas y rentables',
    'Tu bienestar es tu mejor inversión',
    'La tecnología hoy trabaja a tu favor',
    'Mereces descanso limpio y alegría',
    'Eres constante, valiente y brillante',
    'Tu experiencia vale más de lo que imaginas',
    'Un vaso de agua, una pausa y a brillar',
    'Hoy das un paso hacia tu siguiente nivel',
    'Tu creatividad puede generar ingresos reales',
    'Cuidarte a ti también cuida a los tuyos',
    'La curiosidad mantiene tu mente imparable',
    'Lo que haces bien tiene público y valor',
    'Hoy sueltas el apuro y ganas enfoque',
    'Tu carácter firme convierte retos en impulso',
    'Una buena idea hoy cambia tu mes',
    'Tu cuerpo agradece cada pausa consciente',
    'Nunca es tarde para lanzar algo propio',
    'Hoy atraes oportunidades claras y justas',
    'Confía en tu criterio: sabes mucho',
    'Un minuto de calma renueva toda la tarde',
    'Tu sazón y tu oficio tienen sello único',
    'Hoy el universo acompaña tu constancia',
    'Pequeños hábitos diarios crean salud duradera',
    'La IA es tu asistente, tú eres el talento',
    'Brillas más cuando te valoras sin miedo',
    'Hoy mereces buenas noticias y paz',
    'Tu hermano Raed siempre está contigo',
    'Te quiero mucho, hermanita Mile',
    'Gracias por tanto cariño y entrega',
    'Tu mente ágil siempre encuentra salida',
    'Cada mañana trae energía renovada',
    'Hoy cobras lo justo por lo que haces bien',
    'Tu salud mental es prioridad absoluta',
    'Lo mejor de tu camino aún está por venir',
    'Respira, sonríe y confía en tu fuerza'
  ];

  /* 4 Rituales de salud rápidos y fisiológicamente seguros */
  const HEALTH_RITUALS = [
    {
      id: 'respiracion',
      name: 'Respiración Calma 4–6',
      durationSec: 60,
      shortDesc: '60 s · Baja el estrés sin contener la respiración',
      mode: 'breath',
      steps: [
        { phase: 'inhale', shortLabel: 'Inhala', label: 'Inhala suave (4 s)', prompt: 'Inhala despacio por la nariz durante 4 segundos sintiendo abrirse tu abdomen.', sec: 4 },
        { phase: 'exhale', shortLabel: 'Exhala', label: 'Exhala lento (6 s)', prompt: 'Suelta el aire muy suave por la boca durante 6 segundos y afloja los hombros.', sec: 6 }
      ]
    },
    {
      id: 'movilidad',
      name: 'Movilidad Cuello y Manos',
      durationSec: 90,
      shortDesc: '90 s · Libera hombros, espalda y muñecas',
      mode: 'sequence',
      steps: [
        { phase: 'step1', shortLabel: 'Paso 1', label: 'Paso 1 · Hombros', prompt: 'Haz círculos lentos con los hombros hacia atrás, respirando suave y sin tensión.', sec: 30 },
        { phase: 'step2', shortLabel: 'Paso 2', label: 'Paso 2 · Manos', prompt: 'Abre y cierra los dedos con calma y gira suavemente ambas muñecas para relajar tus manos.', sec: 30 },
        { phase: 'step3', shortLabel: 'Paso 3', label: 'Paso 3 · Postura', prompt: 'Alarga la columna como si un hilo suave te elevara la coronilla y suelta la mandíbula.', sec: 30 }
      ]
    },
    {
      id: 'visual',
      name: 'Descanso Visual 20-20-20',
      durationSec: 40,
      shortDesc: '40 s · Descansa la vista de pantallas y costura',
      mode: 'sequence',
      steps: [
        { phase: 'step1', shortLabel: 'Lejos', label: 'Mira a lo lejos', prompt: 'Fija la vista en un punto lejano (más de 6 metros) sin forzar el enfoque.', sec: 20 },
        { phase: 'step2', shortLabel: 'Parpadea', label: 'Parpadeo suave', prompt: 'Parpadea despacio diez veces y cierra los ojos suavemente para hidratar tu mirada.', sec: 20 }
      ]
    },
    {
      id: 'gratitud',
      name: 'Pausa de Energía Positiva',
      durationSec: 60,
      shortDesc: '60 s · Renueva foco y bienestar emocional',
      mode: 'sequence',
      steps: [
        { phase: 'step1', shortLabel: 'Suelta', label: 'Suelta el peso', prompt: 'Apoya bien ambos pies en el suelo y suelta cualquier preocupación por un minuto.', sec: 20 },
        { phase: 'step2', shortLabel: 'Agradece', label: 'Agradece tu cuerpo', prompt: 'Reconoce todo lo que tu cuerpo y tu mente fuerte han logrado por ti.', sec: 20 },
        { phase: 'step3', shortLabel: 'Enfoque', label: 'Intención clara', prompt: 'Elige una sola cosa bonita que harás hoy pensando primero en tu bienestar.', sec: 20 }
      ]
    }
  ];

  const HEALTH_HABITS = [
    { id: 'agua', label: 'Hidratación activa hoy' },
    { id: 'movimiento', label: '15 min de caminata o estiramiento' },
    { id: 'comida', label: 'Comida real con proteína y color' },
    { id: 'calma', label: 'Pausa sin pantallas para mi mente' }
  ];

  const HEALTH_TIP_CATEGORIES = [
    { id: 'todas', label: 'Todas' },
    { id: 'cuerpo', label: 'Energía y Cuerpo' },
    { id: 'mente', label: 'Mente y Sueño' },
    { id: 'nutricion', label: 'Nutrición Sabia' }
  ];

  const HEALTH_TIPS = [
    { id: 'h1', cat: 'cuerpo', title: 'Fuerza ligera para longevidad', text: 'Levantar pesas suaves o usar bandas elásticas 2–3 veces por semana protege huesos, postura y metabolismo en cada etapa de la vida.' },
    { id: 'h2', cat: 'cuerpo', title: 'Caminata de 10 minutos tras comer', text: 'Caminar despacio 10 minutos después del almuerzo ayuda a estabilizar el azúcar en sangre y evita la pesadez de la tarde.' },
    { id: 'h3', cat: 'cuerpo', title: 'Movilidad diaria de muñecas y espalda', text: 'Si pasas tiempo cosiendo, cocinando o en el teléfono, estirar pecho y muñecas cada 2 horas previene dolores cervicales.' },
    { id: 'h4', cat: 'cuerpo', title: 'Luz natural en la primera hora', text: 'Recibir 10 minutos de luz del día al despertar regula tu reloj biológico y te ayuda a dormir mucho más profundo en la noche.' },
    { id: 'h5', cat: 'mente', title: 'Exhalación más larga que la inhalación', text: 'Exhalar 2 segundos más lento que al inhalar (ritmo 4–6) calma el sistema nervioso de forma natural y segura.' },
    { id: 'h6', cat: 'mente', title: 'Límites sanos también son salud', text: 'Cuidar a tu familia es hermoso, pero reservar 20 minutos diarios solo para ti recarga tu paciencia y protege tu corazón.' },
    { id: 'h7', cat: 'mente', title: 'Aprender tecnología rejuvenece el cerebro', text: 'Explorar herramientas nuevas de IA crea nuevas conexiones neuronales y mantiene la memoria ágil y despierta.' },
    { id: 'h8', cat: 'mente', title: 'Apagón suave 45 min antes de dormir', text: 'Bajar el brillo del celular antes de acostarte favorece la melatonina natural y mejora la calidad real del descanso.' },
    { id: 'h9', cat: 'nutricion', title: 'Proteína de calidad en cada comida', text: 'Incluir huevo, pescado, pollo, legumbres o yogur natural en cada plato mantiene masa muscular firme y saciedad estable.' },
    { id: 'h10', cat: 'nutricion', title: 'Agua antes del primer café', text: 'Tomar un vaso de agua al despertar rehidrata el cerebro tras las horas de sueño y evita fatiga a media mañana.' },
    { id: 'h11', cat: 'nutricion', title: 'Colores antiinflamatorios en tu cocina', text: 'Aceite de oliva, cúrcuma, jengibre, frutos rojos y hojas verdes combinan tu buen sazón con salud cardiovascular.' },
    { id: 'h12', cat: 'nutricion', title: 'Cena ligera 2 horas antes de acostarte', text: 'Dejar que la digestión termine antes de dormir reduce reflujo, mejora el descanso nocturno y despierta con más energía.' }
  ];

  /* Generador interactivo de Prompts IA 2027 */
  const AI_PROMPT_TEMPLATES = [
    {
      id: 'vender_wa',
      label: 'Vender por WhatsApp',
      defaultTopic: 'mis creaciones y servicios hechos a la medida',
      build: (topic) => `Actúa como asesora experta en ventas cercanas por WhatsApp. Ayúdame a crear 3 mensajes cortos, elegantes y cálidos para ofrecer "${topic}", más una lista de 5 ideas de fotos fáciles con celular para mis estados de WhatsApp y cómo responder cuando preguntan el precio.`
    },
    {
      id: 'guia_pdf',
      label: 'Crear guía o recetario',
      defaultTopic: 'recetas caseras prácticas y saludables',
      build: (topic) => `Quiero crear una guía digital vendible en PDF sobre "${topic}". Diseña un título irresistible, un índice claro de 7 capítulos cortos, una propuesta de precio accesible y un plan sencillo de 5 días para terminarla y venderla por WhatsApp y redes.`
    },
    {
      id: 'moda_diseno',
      label: 'Ideas de moda y diseño',
      defaultTopic: 'prendas elegantes a la medida para clima cálido',
      build: (topic) => `Eres diseñadora de moda y patronaje moderno. Sugiere 5 ideas actuales y vendibles para "${topic}", indicando qué telas favorecen más, cómo presentar el boceto al cliente y qué detalles de acabado permiten cobrar un valor superior.`
    },
    {
      id: 'precios_combo',
      label: 'Precios y ofertas',
      defaultTopic: 'mi trabajo artesanal y servicios desde casa',
      build: (topic) => `Ayúdame a armar 3 paquetes de venta (Básico, Recomendado y Premium) para "${topic}" de forma que gane bien sin regalar mi tiempo. Incluye frases educadas para explicar el valor de mi trabajo y cerrar pedidos con anticipo.`
    },
    {
      id: 'aprender_facil',
      label: 'Aprender algo nuevo',
      defaultTopic: 'las herramientas de IA más útiles y fáciles de usar hoy',
      build: (topic) => `Explícame en español muy claro, sin tecnicismos y paso a paso cómo aprovechar "${topic}" desde mi teléfono. Dame 3 ejercicios prácticos de 10 minutos que pueda probar hoy mismo.`
    }
  ];

  const MONETIZE_CATEGORIES = [
    { id: 'todas', label: 'Todas' },
    { id: 'manos', label: 'Con tus Manos' },
    { id: 'digital', label: '100% Digital' },
    { id: 'whatsapp', label: 'Por WhatsApp' }
  ];

  const AI_MONETIZE_ROUTES = [
    {
      id: 'r1',
      cat: 'whatsapp',
      title: 'Catálogo Inteligente por WhatsApp',
      level: 'Fácil · Sin inversión',
      tools: 'Gemini + Canva IA + WhatsApp Business',
      summary: 'Mejora las fotos de tus prendas a medida, comidas o detalles con fondos limpios de IA y arma un catálogo profesional que vende desde tus estados.',
      firstStep15m: 'Toma 3 fotos con buena luz natural, pide a la IA los textos cortos y súbelos a tu catálogo de WhatsApp Business.',
      promptPreset: 'vender_wa',
      topicHint: 'mi catálogo de trabajos hechos a la medida y encargos especiales'
    },
    {
      id: 'r2',
      cat: 'digital',
      title: 'Recetarios y Mini-Guías PDF Vendibles',
      level: 'Fácil · Ingreso repetible',
      tools: 'ChatGPT / Gemini + Canva',
      summary: 'Convierte tus mejores recetas saludables, trucos de cocina o consejos de cuidado en una guía PDF bonita que se crea una vez y se vende muchas veces.',
      firstStep15m: 'Anota tus 10 mejores recetas o trucos, pídele a la IA ordenar los ingredientes y pasos, y maquetalo en una plantilla de Canva.',
      promptPreset: 'guia_pdf',
      topicHint: '10 recetas caseras con gran sazón y fáciles de preparar'
    },
    {
      id: 'r3',
      cat: 'manos',
      title: 'Moda y Arreglos Premium Asistidos por IA',
      level: 'Fácil · Alto margen',
      tools: 'IA de Imagen + Calculadora de Precio Justo',
      summary: 'Antes de cortar tela, muestra a tus clientas propuestas visuales generadas con IA para vestidos o transformaciones y cobra con anticipo seguro.',
      firstStep15m: 'Genera 3 variaciones de un diseño elegante y ofrécelo como “servicio personalizado a la medida” con tabla clara de precios.',
      promptPreset: 'moda_diseno',
      topicHint: 'vestidos y blusas elegantes a la medida con acabados finos'
    },
    {
      id: 'r4',
      cat: 'digital',
      title: 'Videos Cortos con Voz IA (Sin Salir en Cámara)',
      level: 'Media · Escalable',
      tools: 'Gemini + CapCut / Voz IA',
      summary: 'Crea videos breves de 30 segundos sobre salud práctica, cocina rápida o tips diarios usando guiones y narración asistida por IA.',
      firstStep15m: 'Pide 5 guiones de 30 segundos sobre bienestar diario y graba clips cortos de tus manos cocinando o preparando infusiones.',
      promptPreset: 'aprender_facil',
      topicHint: 'crear videos cortos de bienestar y cocina sin mostrar el rostro'
    },
    {
      id: 'r5',
      cat: 'whatsapp',
      title: 'Micro-Servicios IA para Emprendedores Vecinos',
      level: 'Fácil · Cobro rápido',
      tools: 'Gemini + Canva IA',
      summary: 'Muchos negocios locales necesitan menús, fliers de promociones o textos bonitos para redes y no tienen tiempo. Puedes hacérselos rápido con IA.',
      firstStep15m: 'Ofrece un paquete inicial de “3 postales promocionales + textos para WhatsApp” a 2 conocidos con negocio.',
      promptPreset: 'precios_combo',
      topicHint: 'paquetes de postales promocionales y textos hechos con IA para negocios locales'
    },
    {
      id: 'r6',
      cat: 'manos',
      title: 'Packs de Comida Saludable por Encargo',
      level: 'Fácil · Clientela fiel',
      tools: 'IA de Menús Semanales + Lista de Compras',
      summary: 'Usa la IA para diseñar menús semanales equilibrados, calcular costos exactos por porción y vender viandas o postres saludables bajo pedido.',
      firstStep15m: 'Define 3 platos estrella de la semana, calcula tu precio justo arriba y abre pedidos los domingos por WhatsApp.',
      promptPreset: 'precios_combo',
      topicHint: 'menú semanal de comida casera saludable por encargo'
    }
  ];

  const AI_TECH_RADAR = [
    { id: 't1', tag: 'Voz en Vivo', title: 'Asistentes con los que hablas como con una amiga', text: 'Hoy puedes hablarle en voz natural a Gemini Live o ChatGPT mientras cocinas para pedir ideas, traducciones o resúmenes sin escribir.' },
    { id: 't2', tag: 'Visión IA', title: 'Cámara inteligente que entiende fotos', text: 'Muestra una foto de una tela, una etiqueta nutricional o una planta y la IA te explica combinaciones, cuidados o recetas al segundo.' },
    { id: 't3', tag: 'Diseño Express', title: 'Estudio gráfico desde el teléfono', text: 'Herramientas actuales quitan fondos, mejoran la iluminación de fotos caseras y arman catálogos profesionales en menos de 5 minutos.' },
    { id: 't4', tag: 'Búsqueda Clara', title: 'Respuestas directas sin perder tiempo', text: 'En lugar de abrir veinte páginas llenas de anuncios, los buscadores IA actuales resumen noticias y tendencias mundiales en 5 puntos claros.' },
    { id: 't5', tag: 'Micro-Negocios', title: 'Automatización simple en WhatsApp', text: 'Respuestas rápidas, catálogos ordenados y mensajes de bienvenida ayudan a atender clientes sin vivir pegada al teléfono.' },
    { id: 't6', tag: 'Salud Digital', title: 'Organización personal de hábitos', text: 'Apps ligeras y sin internet como esta te permiten llevar agua, pausas, ideas y gastos siempre privados dentro de tu propio equipo.' }
  ];

  /* 12 Signos Zodiacales + Pools para Horóscopo Diario Vivo */
  const ZODIAC_SIGNS = [
    { id: 'aries', name: 'Aries', symbol: '♈\uFE0E', element: 'Fuego', dates: '21 mar – 19 abr', note: 'Impulso renovado: lo que antes dejaste en pausa ahora pide tu primer paso decidido.' },
    { id: 'tauro', name: 'Tauro', symbol: '♉\uFE0E', element: 'Tierra', dates: '20 abr – 20 may', note: 'Paciencia fértil: cada detalle bien hecho construye estabilidad y orgullo propio.' },
    { id: 'geminis', name: 'Géminis', symbol: '♊\uFE0E', element: 'Aire', dates: '21 may – 20 jun', note: 'Tu curiosidad por el mundo y la tecnología te acerca oportunidades y conversaciones valiosas.' },
    { id: 'cancer', name: 'Cáncer', symbol: '♋\uFE0E', element: 'Agua', dates: '21 jun – 22 jul', note: 'Tu corazón protector recibe este ciclo un retorno más grande de cariño y tranquilidad.' },
    { id: 'leo', name: 'Leo', symbol: '♌\uFE0E', element: 'Fuego', dates: '23 jul – 22 ago', note: 'Momento de mostrar sin timidez lo que haces con tanta excelencia y señorío.' },
    { id: 'virgo', name: 'Virgo', symbol: '♍\uFE0E', element: 'Tierra', dates: '23 ago – 22 sep', note: 'Tu ojo impecable en los acabados abre puertas hacia proyectos mejor valorados.' },
    { id: 'libra', name: 'Libra', symbol: '♎\uFE0E', element: 'Aire', dates: '23 sep – 22 oct', note: 'Equilibrio entre cuidar a quienes amas y regalarte tiempo para tu propia alegría.' },
    { id: 'escorpio', name: 'Escorpio', symbol: '♏\uFE0E', element: 'Agua', dates: '23 oct – 21 nov', note: 'Fuerza mental serena: transformas lo difícil en sabiduría, carácter y prosperidad.' },
    { id: 'sagitario', name: 'Sagitario', symbol: '♐\uFE0E', element: 'Fuego', dates: '22 nov – 21 dic', note: 'Horizontes nuevos: atrévete a aprender IA, compartir lo que sabes y llegar más lejos.' },
    { id: 'capricornio', name: 'Capricornio', symbol: '♑\uFE0E', element: 'Tierra', dates: '22 dic – 19 ene', note: 'Ciclo ideal para consolidar tu salud, tus proyectos y tus ingresos con decisiones firmes.' },
    { id: 'acuario', name: 'Acuario', symbol: '♒\uFE0E', element: 'Aire', dates: '20 ene – 18 feb', note: 'Tus ideas modernas se convierten en resultados reales cuando las bajas a pasos simples.' },
    { id: 'piscis', name: 'Piscis', symbol: '♓\uFE0E', element: 'Agua', dates: '19 feb – 20 mar', note: 'Sensibilidad fina para el diseño, la cocina y el bienestar de quienes más quieres.' }
  ];

  const DAILY_HOROSCOPE_POOLS = {
    overviews: [
      'Día de claridad mental brillante: una conversación sencilla o una nueva idea digital te abre una perspectiva muy favorable.',
      'Energía estable y constructiva. Hoy avanzas mejor con calma y foco que intentando hacerlo todo a la carrera.',
      'Tu intuición está especialmente afinada hoy: escucha esa primera corazonada sobre un proyecto o decisión pendiente.',
      'Jornada excelente para aprender una herramienta actual, ordenar tus prioridades y celebrar tus avances reales.',
      'El ritmo de hoy favorece los acuerdos justos, el cuidado personal y dar visibilidad a lo que haces con tanta calidad.',
      'Buen clima para soltar pendientes pequeños y concentrar tu fuerza en una sola meta que te ilusione de verdad.',
      'Hoy tu criterio sereno destaca entre la prisa ajena: una pausa breve antes de responder te ahorra esfuerzo.',
      'Las ideas prácticas fluyen con facilidad; anota lo que se te ocurra hoy porque puede crecer pronto.',
      'Clima de renovación suave: cambiar un pequeño detalle en tu rutina te devuelve frescura y optimismo.',
      'Día ideal para cerrar un asunto que llevaba días rondando y sentir el alivio de una mente despejada.',
      'Tu constancia recibe señales positivas hoy: lo que construiste en silencio empieza a notarse más.',
      'Jornada luminosa para combinar tu talento clásico con herramientas modernas que te simplifiquen la vida.'
    ],
    health: [
      'Prioriza la hidratación desde temprano y regálate 5 minutos de estiramiento de cuello y hombros a media tarde.',
      'Tu cuerpo responde muy bien hoy a una caminata suave y a una comida ligera con ingredientes frescos.',
      'Excelente día para cuidar el descanso nocturno: desconecta pantallas temprano y haz dos minutos de respiración 4–6.',
      'Evita cargar tensiones ajenas en tu espalda; una pausa consciente al mediodía renovará tu vigor por completo.',
      'Energía física en ascenso: aprovecha la mañana para moverte con alegría y mantén un ritmo sereno al anochecer.',
      'Tu salud emocional se fortalece hoy al elegir paz antes que prisa. Escucha música suave mientras ordenas tu espacio.',
      'Cuidar tus muñecas, postura y vista cada dos horas te hará terminar la tarde con mucha más ligereza.',
      'Un desayuno con buena proteína y fruta fresca estabilizará tu ánimo y concentración durante toda la jornada.',
      'Regálate 10 minutos de luz natural y aire fresco: tu sistema nervioso agradecerá ese respiro inmediato.',
      'Hoy conviene comer sin apuro y cenar ligero para amanecer mañana con energía limpia y descanso profundo.',
      'Tu vitalidad crece cuando equilibras movimiento suave con silencios breves para soltar la mandíbula y respirar.',
      'Escucha el ritmo de tu cuerpo hoy: dormir a tu hora vale más que intentar exprimir una hora extra de cansancio.'
    ],
    money: [
      'Buen momento para revisar tus precios y cobrar lo justo por tu tiempo y acabado. No subestimes tu valor.',
      'Una herramienta de IA o un mensaje bien redactado por WhatsApp puede acercarte a una nueva oportunidad de ingreso.',
      'Ordenar una idea en papel hoy te dará claridad para monetizarla pronto sin complicaciones ni grandes gastos.',
      'Una recomendación boca a boca o un contacto cercano trae una propuesta interesante: escúchala con calma.',
      'Día fértil para pensar en digital: una guía corta, un catálogo limpio o un servicio personalizado tienen gran potencial.',
      'Antes de decir sí a un gasto innecesario, invierte ese foco en un proyecto que te devuelva tranquilidad y ganancias.',
      'Mostrar con fotos cuidadas lo que sabes hacer despertará interés real entre personas que valoran tu calidad.',
      'Hoy brillas al organizar presupuestos y separar tus ganancias limpias de los costos de materiales.',
      'Una pequeña oferta o paquete bien presentado por estados puede generar pedidos constantes esta semana.',
      'Aprender un truco nuevo de diseño o textos con IA te ahorrará horas y elevará el nivel de tus propuestas.',
      'Excelente jornada para definir una meta de ahorro concreto y dar el primer paso hacia un ingreso extra estable.',
      'Tu reputación de puntualidad y buen gusto es tu mayor capital: aprovéchala hoy para cerrar un buen acuerdo.'
    ],
    heart: [
      'Un gesto sencillo de gratitud ilumina el ambiente familiar hoy; recuerda también recibir cariño sin sentir culpa.',
      'Quienes te rodean valoran profundamente tu constancia, aunque a veces no lo digan en voz alta.',
      'Una charla tranquila con alguien querido te deja el corazón liviano y lleno de buena energía.',
      'Hoy es ideal para compartir una frase motivadora en tus estados: alegrarás el día de alguien que lo necesita.',
      'Tu serenidad contagia paz en casa. Permítete disfrutar un gusto pequeño solo para ti.',
      'Sientes respaldo real: tienes familia que te quiere, te respeta y celebra cada paso que das.',
      'Una palabra amable dicha a tiempo fortalece hoy un lazo muy querido y disipa cualquier cansancio.',
      'El cariño verdadero también se nota cuando te cuidas y pones límites amables para proteger tu tranquilidad.',
      'Hoy el hogar se siente más cálido cuando compartes risas sencillas sin preocuparte por la perfección.',
      'Recibes una señal de aprecio sincero que te recuerda lo importante que eres en la vida de los tuyos.',
      'Dedicarte un rato para escuchar tu música favorita armoniza tus emociones y renueva tu alegría.',
      'Tu nobleza deja huella diaria; hoy permítete celebrar con orgullo la mujer valiente y cálida que eres.'
    ],
    colors: [
      'Verde Esmeralda', 'Azul Turquesa', 'Coral Suave', 'Ámbar Dorado',
      'Perla Menta', 'Lavanda Clara', 'Jade Sereno', 'Terracota Tibia',
      'Celeste Claro', 'Oro Suave', 'Salvia Fresca', 'Marfil Luminoso'
    ],
    hours: [
      '9:00 AM', '9:45 AM', '10:30 AM', '11:15 AM',
      '12:30 PM', '2:15 PM', '3:30 PM', '4:45 PM',
      '5:30 PM', '6:15 PM', '7:00 PM', '8:00 PM'
    ],
    affirmations: [
      'Cuido mi salud con amor y abro la puerta a nuevas oportunidades prósperas.',
      'Mi mente está despierta, mi cuerpo fuerte y mi futuro lleno de caminos buenos.',
      'Valoro mi talento, aprendo sin miedo y atraigo resultados justos y luminosos.',
      'Camino con calma, elijo lo que me suma bienestar y confío en mi fuerza interior.',
      'Cada día moderno trae herramientas nuevas que potencian todo lo que sé hacer.',
      'Merezco salud plena, paz mental y cosechar con alegría el fruto de mi constancia.',
      'Mi experiencia es un tesoro vivo que hoy se transforma en bienestar y prosperidad.',
      'Respiro serenidad, organizo mis ideas y avanzo con paso seguro hacia mis metas.',
      'Agradezco lo que tengo hoy mientras construyo con ilusión todo lo bueno que viene.',
      'Mi creatividad y mi disciplina abren puertas justas y abundantes en mi camino.',
      'Elijo hábitos que me nutren, pensamientos que me elevan y proyectos que me alegran.',
      'Tengo talento, salud en crecimiento y futuro de sobra para brillar a mi manera.'
    ]
  };

  /* Predicción 2027 actualizada con pilares Salud, IA/Monetización, Calma y Puerta Clave */
  const PREDICTION_2027 = {
    zodiac: [
      { id: 'capricornio', name: 'Capricornio', element: 'Tierra', start: [12, 22], end: [1, 19], note: 'Año para consolidar tu salud, tu oficio y tus finanzas con decisiones firmes y serenas.' },
      { id: 'acuario', name: 'Acuario', element: 'Aire', start: [1, 20], end: [2, 18], note: 'Tus ideas modernas con tecnología e IA se vuelven proyectos reales cuando las ordenas paso a paso.' },
      { id: 'piscis', name: 'Piscis', element: 'Agua', start: [2, 19], end: [3, 20], note: 'Sensibilidad fina para el bienestar, el diseño, la cocina y proyectos que conectan con la gente.' },
      { id: 'aries', name: 'Aries', element: 'Fuego', start: [3, 21], end: [4, 19], note: 'Impulso renovado: lo que dejaste en pausa pide tu primer movimiento valiente en 2027.' },
      { id: 'tauro', name: 'Tauro', element: 'Tierra', start: [4, 20], end: [5, 20], note: 'Paciencia fértil: cada hábito sano y detalle bien hecho construye prosperidad duradera.' },
      { id: 'geminis', name: 'Géminis', element: 'Aire', start: [5, 21], end: [6, 20], note: 'Tu curiosidad por lo más nuevo del mundo te acerca oportunidades digitales y contactos clave.' },
      { id: 'cancer', name: 'Cáncer', element: 'Agua', start: [6, 21], end: [7, 22], note: 'Tu corazón protector recibe este año un retorno más grande de salud, apoyo y paz.' },
      { id: 'leo', name: 'Leo', element: 'Fuego', start: [7, 23], end: [8, 22], note: 'Momento de mostrar sin timidez tu talento y cobrar el valor real de tu excelencia.' },
      { id: 'virgo', name: 'Virgo', element: 'Tierra', start: [8, 23], end: [9, 22], note: 'Tu precisión en los acabados y la organización te abren puertas hacia clientes más exigentes.' },
      { id: 'libra', name: 'Libra', element: 'Aire', start: [9, 23], end: [10, 22], note: 'Equilibrio dorado entre cuidar a los tuyos y priorizar tu vitalidad y proyectos propios.' },
      { id: 'escorpio', name: 'Escorpio', element: 'Agua', start: [10, 23], end: [11, 21], note: 'Fuerza mental serena: transformas experiencia acumulada en sabiduría e ingresos sólidos.' },
      { id: 'sagitario', name: 'Sagitario', element: 'Fuego', start: [11, 22], end: [12, 21], note: 'Horizontes nuevos: atrévete a aprender herramientas de IA, enseñar o expandir tu alcance.' }
    ],
    years: {
      1: {
        title: 'Año de Nuevos Comienzos',
        motto: 'En 2027 inicias un ciclo fresco: lo que lances con calma y claridad florecerá en grande.',
        color: 'Verde Esmeralda',
        pillars: {
          salud: 'Energía renovada cuando eliges horarios claros, buena hidratación y movimiento diario.',
          ia: 'Excelente año para lanzar tu propio catálogo digital o servicio apoyado en IA.',
          hogar: 'Tus cuidados siguen siendo luz, y aprenderás a dejar que también te cuiden a ti.',
          puerta: 'Un comienzo valiente en el primer trimestre te abre caminos inesperados.'
        },
        seasons: ['Ene–Mar: definir tu meta principal', 'Abr–Jun: dar el primer paso digital', 'Jul–Sep: mostrar tu trabajo con orgullo', 'Oct–Dic: recoger el primer gran fruto']
      },
      2: {
        title: 'Año de Alianzas y Armonía',
        motto: 'En 2027 la paciencia inteligente te conecta con las personas y oportunidades exactas.',
        color: 'Perla Menta',
        pillars: {
          salud: 'Cuidar tu ritmo nervioso y dormir profundo será tu mayor fuente de vitalidad.',
          ia: 'Alianzas cercanas y recomendaciones por WhatsApp multiplicarán el alcance de tus manos.',
          hogar: 'Vínculos familiares más serenos, conversaciones sinceras y gratitud compartida.',
          puerta: 'Una propuesta sencilla puede convertirse en un ingreso estable y duradero.'
        },
        seasons: ['Ene–Mar: ordenar tiempos y bienestar', 'Abr–Jun: escuchar alianzas prometedoras', 'Jul–Sep: fortalecer tu red de clientes', 'Oct–Dic: cerrar el año en paz y unión']
      },
      3: {
        title: 'Año de Creación y Voz Propia',
        motto: 'En 2027 tu creatividad pide vitrina: lo que sabes hacer merece ser visto y bien pagado.',
        color: 'Coral Solar',
        pillars: {
          salud: 'Disfrutar actividades que te alegren recarga tu sistema inmune y tu ánimo diario.',
          ia: 'Año brillante para crear guías, recetas, fotos mejoradas con IA y contenido propio.',
          hogar: 'Risas en la mesa y recuerdos cálidos alrededor de lo que compartes con cariño.',
          puerta: 'Mostrar tus creaciones en estados y redes atraerá a quien admira tu calidad.'
        },
        seasons: ['Ene–Mar: probar nuevas herramientas IA', 'Abr–Jun: lanzar tu mejor creación del año', 'Jul–Sep: recibir reconocimiento y pedidos', 'Oct–Dic: celebrar tus avances sin modestia']
      },
      4: {
        title: 'Año de Salud y Bases Sólidas',
        motto: 'Constancia inteligente paso a paso: 2027 te regala estabilidad física y financiera.',
        color: 'Verde Salvia',
        pillars: {
          salud: 'Rutinas firmes de agua, movilidad y sueño blindan tu fuerza física y mental.',
          ia: 'Tu disciplina convierte cualquier proyecto digital o artesanal en ahorro real.',
          hogar: 'El hogar encuentra mejor equilibrio gracias a tu organización y calma.',
          puerta: 'Lo que estructures este año te dará tranquilidad por muchos años.'
        },
        seasons: ['Ene–Mar: ordenar metas y presupuestos', 'Abr–Jun: consolidar hábitos de salud', 'Jul–Sep: ajustar precios y márgenes', 'Oct–Dic: disfrutar seguridad y orgullo']
      },
      5: {
        title: 'Año de Tecnología y Expansión',
        motto: 'En 2027 se mueven las piezas a tu favor: hay más mundo, libertad y futuro esperándote.',
        color: 'Azul Turquesa',
        pillars: {
          salud: 'Cambiar de aire, caminar más y probar hábitos modernos mantiene tu mente joven.',
          ia: 'El mejor año para dominar nuevas herramientas de IA y abrir nuevas fuentes de ingreso.',
          hogar: 'Aire fresco en la rutina familiar, más flexibilidad y menos peso encima.',
          puerta: 'Un aprendizaje, curso corto o noticia imprevista trae ilusión renovada.'
        },
        seasons: ['Ene–Mar: abrir espacio a lo nuevo', 'Abr–Jun: dominar una herramienta IA clave', 'Jul–Sep: expandir tus horizontes', 'Oct–Dic: agradecer todo lo transformado']
      },
      6: {
        title: 'Año de Bienestar y Armonía',
        motto: 'Tu entrega por los tuyos regresa multiplicada en salud, calma y reconocimiento.',
        color: 'Ámbar Cálido',
        pillars: {
          salud: 'Equilibrar el cuidado familiar con tiempo sagrado para tu salud será tu gran triunfo.',
          ia: 'Todo lo personalizado, estético y hecho con dedicación tendrá altísima demanda.',
          hogar: 'Año luminoso para el cariño familiar, la salud en casa y la gratitud sincera.',
          puerta: 'Crear tu propio espacio de trabajo y bienestar te dará mucha alegría.'
        },
        seasons: ['Ene–Mar: renovar tu rutina diaria', 'Abr–Jun: disfrutar logros en familia', 'Jul–Sep: consentir tu propio bienestar', 'Oct–Dic: cerrar el año rodeada de cariño']
      },
      7: {
        title: 'Año de Sabiduría y Claridad',
        motto: 'Tu mente despierta ve con nitidez: este es tu año para especializarte y elegir con calma.',
        color: 'Azul Profundo',
        pillars: {
          salud: 'Silencio elegido, pausas respiratorias y lectura fortalecen aún más tu templanza.',
          ia: 'Aprender a usar la IA con criterio te coloca por delante y ahorra horas cada semana.',
          hogar: 'Comprensión profunda en tus lazos; menos ruido y más lealtad verdadera.',
          puerta: 'Una intuición acertada te guía hacia una decisión que trae paz y solvencia.'
        },
        seasons: ['Ene–Mar: observar y planear en calma', 'Abr–Jun: perfeccionar tu propuesta', 'Jul–Sep: tomar decisiones con claridad', 'Oct–Dic: sentir serenidad plena']
      },
      8: {
        title: 'Año de Cosecha y Prosperidad',
        motto: '2027 recompensa tu esfuerzo silencioso: es tiempo de recoger ingresos y logros concretos.',
        color: 'Oro Solar',
        pillars: {
          salud: 'Confía en tu energía: cuidar tu descanso te permite rendir con fuerza sin agotarte.',
          ia: 'Tus habilidades combinadas con IA se traducen en mejores ingresos y proyectos serios.',
          hogar: 'Tu ejemplo de lucha inspira respeto y tranquilidad a quienes caminan contigo.',
          puerta: 'Reconocer cuánto vales abre la puerta a una oportunidad justa y próspera.'
        },
        seasons: ['Ene–Mar: fijar precios justos', 'Abr–Jun: avanzar en metas rentables', 'Jul–Sep: consolidar frutos y ahorro', 'Oct–Dic: celebrar tu año de cosecha']
      },
      9: {
        title: 'Año de Gratitud y Renacer',
        motto: 'Cierras una etapa con honores para abrir un capítulo todavía más sano, libre y próspero.',
        color: 'Esmeralda y Oro',
        pillars: {
          salud: 'Soltar cargas viejas te devuelve ligereza física, salud emocional y sueño reparador.',
          ia: 'Actualiza tus herramientas, cierra pendientes y deja listo el terreno para escalar.',
          hogar: 'Gratitud profunda por el camino recorrido junto a quienes amas.',
          puerta: 'Hacia fin de año llega una señal clara de tu siguiente gran proyecto.'
        },
        seasons: ['Ene–Mar: cerrar ciclos con paz', 'Abr–Jun: soltar lo que ya cumplió su tiempo', 'Jul–Sep: honrar tus logros acumulados', 'Oct–Dic: preparar el renacer de 2028']
      }
    }
  };

  /* Carta completa de Raed (100 % fiel a los requerimientos de Raed, sin residuos temáticos antiguos) */
  const RAED_LETTER = {
    title: 'Para Jamile (mi hermanita Mile)',
    paragraphs: [
      'Querida hermanita Mile, quiero empezar diciéndote con todo el corazón que te quiero mucho y que valoro inmensamente todo lo que haces por nuestra familia.',
      'Gracias de alma por cuidar de papá con tanta entrega, paciencia y amor, y por estar siempre pendiente de todos nosotros. Gracias también por todo el cariño, la atención y la guía que siempre le has dado a mis tres hijos: ese gesto tuyo vale oro y nunca lo doy por sentado.',
      'Admiro profundamente tu fuerza —la física y la mental— para superar cada prueba difícil en silencio, con valentía y dignidad. Y tienes unas manos bendecidas: lo que coses a la medida, lo que cocinas con tanto sazón, el arte delicado que pones en cada acabado y tu mente siempre despierta al mundo. Quiero verte llevar todo lo que haces tan bien mucho más allá, porque talento tienes y futuro hay de sobra.',
      'Este espacio vivo de bienestar, mente activa y nuevos horizontes es solo para recordarte lo valiosa que eres: cada prueba superada brilla hoy como luz y fuerza en ti. Y nunca olvides que como hermano siempre voy a estar aquí para ti, para lo que sea que necesites, hoy y siempre.'
    ],
    signature: 'Con todo mi cariño, tu hermano Raed.'
  };

  const MESSAGE_CATEGORIES = [
    { id: 'momento', label: 'Momento del día' },
    { id: 'salud', label: 'Salud y Calma' },
    { id: 'futuro', label: 'IA, Talento y Éxito' },
    { id: 'familia', label: 'Cariño de Familia' },
    { id: 'mias', label: 'Mis frases' }
  ];

  const MESSAGES = [
    /* 9 Momento del día (3 mañana, 3 tarde, 3 noche) */
    { id: 't1', cat: 'manana', text: 'Buenos días, hermanita Mile: hidrátate, respira hondo y recuerda que hoy tienes energía y futuro de sobra.', author: 'Para empezar el día' },
    { id: 't2', cat: 'manana', text: 'Que esta mañana traiga salud firme, ideas frescas y oportunidades justas para todo tu talento.', author: 'Mañana con vitalidad' },
    { id: 't3', cat: 'manana', text: 'Hoy merece empezar con una sonrisa serena: te quiero mucho y admiro tu fuerza.', author: 'Tu hermano Raed' },
    { id: 'td1', cat: 'tarde', text: 'A mitad del día haz una pausa de un minuto, estira los hombros y celebra lo que ya avanzaste.', author: 'Pausa saludable' },
    { id: 'td2', cat: 'tarde', text: 'Si la tarde se pone movida, baja un cambio: tu calma y tu criterio resuelven más que la prisa.', author: 'Tarde en equilibrio' },
    { id: 'td3', cat: 'tarde', text: 'Gracias por todo lo que sostienes con tanto cariño. Que la tarde te devuelva paz y buena energía.', author: 'Con gratitud' },
    { id: 'n1', cat: 'noche', text: 'Buenas noches, Mile: hoy hiciste más que suficiente. Suelta el cansancio y regálate un descanso profundo.', author: 'Cierre sereno' },
    { id: 'n2', cat: 'noche', text: 'Tu mente fuerte y tus manos trabajadoras merecen dormir en paz. Siempre estoy contigo.', author: 'Tu hermano Raed' },
    { id: 'n3', cat: 'noche', text: 'Cierra el día agradeciendo tu salud y confiando en que mañana llegan nuevas puertas abiertas.', author: 'Buenas noches' },

    /* 9 Salud y Calma */
    { id: 's1', cat: 'salud', text: 'Cuidar tu cuerpo y tu paz mental no es un lujo: es la base que te permite disfrutar todo lo demás.', author: 'Vitalidad diaria' },
    { id: 's2', cat: 'salud', text: 'La verdadera fuerza no siempre grita: a veces respira despacio, toma agua y sigue con la frente en alto.', author: 'Para mi hermanita Mile' },
    { id: 's3', cat: 'salud', text: 'Descansar a tiempo también es inteligencia. Hoy date permiso de avanzar a tu propio ritmo.', author: 'Bienestar real' },
    { id: 's4', cat: 'salud', text: 'Quien vence en silencio retos que otros ni imaginan, tiene una salud mental admirable y un corazón noble.', author: 'De Raed' },
    { id: 's5', cat: 'salud', text: 'Diez minutos de movimiento y una respiración tranquila cambian por completo el ánimo de tu día.', author: 'Energía activa' },
    { id: 's6', cat: 'salud', text: 'Has atravesado pruebas exigentes y sigues conservando tu dulzura y claridad. Eso es verdadera fortaleza.', author: 'Con respeto' },
    { id: 's7', cat: 'salud', text: 'Alimenta tu cuerpo con comida real y tu mente con pensamientos que te impulsen hacia adelante.', author: 'Longevidad activa' },
    { id: 's8', cat: 'salud', text: 'Un paso firme cada mañana vale más que agotarte corriendo. Tu equilibrio es tu mejor ventaja.', author: 'Salud primero' },
    { id: 's9', cat: 'salud', text: 'Soltar lo que pesa abre espacio para respirar mejor, dormir más hondo y vivir con más alegría.', author: 'Paz interior' },

    /* 9 IA, Talento y Éxito */
    { id: 'f1', cat: 'futuro', text: 'Estar al tanto del mundo y aprender nuevas tecnologías de IA mantiene tu mente joven, ágil y un paso adelante.', author: 'Mente despierta' },
    { id: 'f2', cat: 'futuro', text: 'Todo lo que haces tan bien puede llegar mucho más lejos: talento tienes y futuro hay de sobra.', author: 'Tu hermano Raed' },
    { id: 'f3', cat: 'futuro', text: 'La inteligencia artificial no reemplaza tus manos de oro: las multiplica y te ayuda a monetizar más fácil.', author: 'Futuro 2027' },
    { id: 'f4', cat: 'futuro', text: 'Coser a la medida, cocinar con sazón y cuidar cada acabado delicado son dones que el mundo siempre valora.', author: 'Oficio de alto valor' },
    { id: 'f5', cat: 'futuro', text: 'Cobrar lo justo por tu tiempo y calidad es la primera regla para crecer con tranquilidad.', author: 'Monetiza inteligente' },
    { id: 'f6', cat: 'futuro', text: 'Nunca te pongas metas pequeñas: hoy desde un teléfono puedes mostrar tu trabajo a cientos de personas.', author: 'Nuevos caminos' },
    { id: 'f7', cat: 'futuro', text: 'Una idea sencilla puesta en acción vale más que diez planes perfectos guardados en un cajón.', author: 'Impulso emprendedor' },
    { id: 'f8', cat: 'futuro', text: 'Tu experiencia sumada a las herramientas actuales es una combinación imparable.', author: 'Prosperidad 2027' },
    { id: 'f9', cat: 'futuro', text: 'Cada vez que aprendes algo nuevo de tecnología te demuestras que no tienes techo.', author: 'Sin límites' },

    /* 9 Cariño de Familia */
    { id: 'a1', cat: 'familia', text: 'Gracias por cuidar de papá con tanta entrega, paciencia y amor, y por estar siempre pendiente de nosotros.', author: 'Tu hermano Raed' },
    { id: 'a2', cat: 'familia', text: 'La familia no se mide solo por lo que se dice, sino por quién nunca falla. Tú jamás has fallado.', author: 'Tu hermano Raed' },
    { id: 'a3', cat: 'familia', text: 'Te quiero mucho, Mile. Gracias por querer y acompañar a mis tres hijos con un corazón tan grande.', author: 'Con todo mi cariño' },
    { id: 'a4', cat: 'familia', text: 'Como hermano, siempre voy a estar aquí para ti, para lo que sea que necesites, hoy y siempre.', author: 'De Raed para Mile' },
    { id: 'a5', cat: 'familia', text: 'Tu presencia convierte cualquier encuentro sencillo en un verdadero hogar.', author: 'Con gratitud' },
    { id: 'a6', cat: 'familia', text: 'Cuidar de papá y velar por todos dice más de tu grandeza que mil palabras.', author: 'Tu hermano Raed' },
    { id: 'a7', cat: 'familia', text: 'Que nunca se te olvide que tienes un hermano que te quiere, te admira y camina contigo.', author: 'Siempre contigo' },
    { id: 'a8', cat: 'familia', text: 'Las raíces más fuertes sostienen a toda la familia sin hacer ruido. Así eres tú.', author: 'Para mi hermanita Mile' },
    { id: 'a9', cat: 'familia', text: 'Ojalá disfrutes cada día este espacio pensado solo para tu salud, tus ideas y tu alegría.', author: 'Con cariño' }
  ];

  const PROJECT_CATEGORIES = [
    { id: 'todas', label: 'Todos' },
    { id: 'monetizar', label: 'Monetizar con IA' },
    { id: 'salud', label: 'Meta de Salud' },
    { id: 'talento', label: 'Costura y Cocina' },
    { id: 'meta', label: 'Meta 2027' }
  ];

  const SAMPLE_PROJECT = {
    id: 'nova-inicio',
    category: 'monetizar',
    status: 'en_progreso',
    title: 'Mi primera idea rentable con IA 2027',
    detail: 'Usa este tablero para guardar tus ideas de negocio, cálculos de precio justo o metas de salud. Todo se guarda en privado en tu teléfono.',
    photoId: null,
    createdAt: '2026-12-30T00:00:00.000Z'
  };

  const SOUNDSCAPES = [
    {
      id: 'biocalma',
      name: 'Bio-Calma Esmeralda',
      desc: 'Acordes serenos para respiración y enfoque (Fmaj9 → Dm9 → Bbmaj7 → C6)',
      tempoMs: 1200,
      chords: [
        [174.61, 220.00, 261.63, 329.63, 392.00],
        [146.83, 220.00, 261.63, 329.63],
        [116.54, 174.61, 220.00, 293.66],
        [130.81, 196.00, 220.00, 261.63, 329.63]
      ]
    },
    {
      id: 'pulso',
      name: 'Pulso Creativo IA',
      desc: 'Armonía luminosa para idear proyectos (Gmaj7 → Em9 → Cmaj7 → D6)',
      tempoMs: 1050,
      chords: [
        [196.00, 246.94, 293.66, 369.99],
        [164.81, 246.94, 293.66, 369.99, 392.00],
        [130.81, 246.94, 293.66, 329.63],
        [146.83, 220.00, 246.94, 293.66, 369.99]
      ]
    },
    {
      id: 'brisa',
      name: 'Descanso Nocturno',
      desc: 'Tonos tibios para soltar el día (Dm11 → Bbmaj7 → C → Am7)',
      tempoMs: 1450,
      chords: [
        [146.83, 220.00, 261.63, 349.23, 392.00],
        [116.54, 174.61, 220.00, 293.66],
        [130.81, 196.00, 261.63, 329.63],
        [110.00, 196.00, 261.63, 329.63]
      ]
    }
  ];

  return {
    CLICK_SPARKS,
    HEALTH_RITUALS,
    HEALTH_HABITS,
    HEALTH_TIP_CATEGORIES,
    HEALTH_TIPS,
    AI_PROMPT_TEMPLATES,
    MONETIZE_CATEGORIES,
    AI_MONETIZE_ROUTES,
    AI_TECH_RADAR,
    ZODIAC_SIGNS,
    DAILY_HOROSCOPE_POOLS,
    PREDICTION_2027,
    RAED_LETTER,
    MESSAGE_CATEGORIES,
    MESSAGES,
    PROJECT_CATEGORIES,
    SAMPLE_PROJECT,
    SOUNDSCAPES
  };
})();
