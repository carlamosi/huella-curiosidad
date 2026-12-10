// Textos de la zona Profundiza (entrada y Método). Sin cifras reales.
// Las frases de analogía y glosario, y los nombres de script, llevan la marca visible [POR VERIFICAR]
// (se cotejan con claims.md y glosario.json); Cómo citar, [POR REDACTAR].

type Kind = 'ent' | 'com' | 'cit';
type Zoom = 1 | 2 | 3 | 4 | 5 | 'out' | 'all';
type Status = 'ready' | 'soon' | 'draft';

type Card = {
  zoom: Zoom;
  kinds: Kind[];
  status: Status;
  href?: string;
  q: string;
  text: string;
  cta: string;
  tag?: string;
};

type Step = {
  tab: string;
  eyebrow: string;
  title: string;
  sub: string;
  daily: string;
  does: string;
  doesnt: string;
  scripts: string[];
  scriptsNote: string;
  fig: string[];
  glossary: { term: string; def: string; tag: string }[];
  tag: string;
};

export type Part = {
  index: {
    h1: string;
    lede: string;
    seek: string;
    seekOpts: { all: string; ent: string; com: string; cit: string };
    zoomLabel: (n: number | 'out' | 'all') => string;
    zoomShort: (n: number | 'out' | 'all') => string;
    soon: string;
    cards: Card[];
    empty: string;
    emptyText: string;
    emptyList: string[];
    legend: string;
    legendFull: string;
    legendAll: string;
    legendOut: string;
    legendNote: string;
    back: string;
    backHref: string;
  };
  method: {
    h1: string;
    lede: string;
    tabs: string;
    stepOf: (n: number) => string;
    daily: string;
    does: string;
    doesnt: string;
    code: string;
    codeDir: string;
    glossary: string;
    schematic: string;
    align: string;
    alignOff: string;
    alignOn: string;
    steps: Step[];
    back: string;
    backHref: string;
    next: string;
    nextHref: string;
    figs: {
      photos: string;
      smooth: string;
      noisy: string;
      smoothed: string;
      template: string;
      common: string;
      signal: string;
      events: string;
      cardsA: string;
      cardsB: string;
      music: string;
      trivia: string;
      train: string;
      test: string;
      model: string;
      sheet: string;
      note: string;
      ok: string;
    };
  };
};

const TBV = '[POR VERIFICAR]';
const TBW = '[POR REDACTAR]';

const es: Part = {
  index: {
    h1: 'Profundiza',
    lede: 'Elige lo que buscas. Cada puerta indica a cuántas capas está de la vista general.',
    seek: 'Busco:',
    seekOpts: { all: 'Todo', ent: 'Entender', com: 'Comprobar', cit: 'Citar' },
    zoomLabel: (n) =>
      n === 'out' ? 'Fuera de las capas' : n === 'all' ? 'Atraviesa todas las capas' : `Zoom ${n} de 5`,
    zoomShort: (n) => (n === 'out' ? 'Fuera de capas' : n === 'all' ? 'Todas las capas' : `Zoom ${n}/5`),
    soon: 'Próximamente',
    cards: [
      {
        zoom: 1,
        kinds: ['ent', 'com'],
        status: 'ready',
        href: '/profundiza/metodo/',
        q: '¿Cómo lo hicieron, paso a paso?',
        text: 'Cuatro pasos, cada uno con una imagen de la vida diaria.',
        cta: 'Método',
      },
      {
        zoom: 3,
        kinds: ['ent', 'com'],
        status: 'ready',
        href: '/profundiza/lee/',
        q: 'Quiero leer el texto completo, con ayuda',
        text: 'El texto con glosario al lado y el origen de cada cifra.',
        cta: 'Artículo',
      },
      {
        zoom: 4,
        kinds: ['com'],
        status: 'soon',
        q: '¿Dónde está el gráfico y su tabla?',
        text: 'Cada figura con su tabla en CSV y su sello de evidencia.',
        cta: 'Figuras y tablas',
      },
      {
        zoom: 5,
        kinds: ['com'],
        status: 'soon',
        q: '¿Puedo repetir el análisis?',
        text: 'Qué se comparte, qué no, y cómo regenerar una figura.',
        cta: 'Datos y código',
      },
      {
        zoom: 'out',
        kinds: ['cit'],
        status: 'draft',
        q: '¿Cómo cito esto?',
        text: 'Texto y BibTeX, cuando exista DOI.',
        cta: 'Cómo citar',
        tag: TBW,
      },
      {
        zoom: 'all',
        kinds: ['ent'],
        status: 'soon',
        q: '¿Qué significa esta palabra?',
        text: 'Cada término con una frase corta y su analogía.',
        cta: 'Glosario',
      },
    ],
    empty: 'Todavía sin escribir',
    emptyText: 'Esta puerta existe, pero su contenido está por redactar:',
    emptyList: ['Cómo citar'],
    legend: 'Medidor de zoom',
    legendFull: 'más barras llenas = más cerca de la fuente',
    legendAll: 'rayado: atraviesa todas las capas',
    legendOut: 'punteado: fuera de las capas',
    legendNote: 'El medidor es un esquema, no un dato.',
    back: 'Volver al inicio',
    backHref: '/',
  },
  method: {
    h1: 'El método, paso a paso',
    lede: 'Cuatro pasos. Cada uno lleva una imagen de la vida diaria, lo que hace, lo que no hace y dónde está su código.',
    tabs: 'Pasos del método',
    stepOf: (n) => `Paso ${n} de 3`,
    daily: 'En la vida diaria.',
    does: 'Qué hace.',
    doesnt: 'Qué no hace.',
    code: 'Dónde está el código',
    codeDir: 'codi_matlab/',
    glossary: 'Palabras de este paso, con su definición corta',
    schematic: 'esquema, no dato',
    align: 'Alinear las imágenes',
    alignOff: 'Sin alinear',
    alignOn: 'Alineadas',
    back: 'Volver a Profundiza',
    backHref: '/profundiza/',
    next: 'Leer el artículo con ayuda',
    nextHref: '/profundiza/lee/',
    steps: [
      {
        tab: 'Preprocesado',
        eyebrow: 'Paso 1 de 3',
        title: 'Preprocesado',
        sub: 'Limpiar las imágenes antes de comparar',
        daily:
          'Como revelar y encuadrar muchas fotos antes de ponerlas una encima de otra: si cada una sale movida o torcida, no se pueden comparar.',
        does: 'Alinea las imágenes, corrige el movimiento de la cabeza, las suaviza y las lleva a un cerebro de plantilla común.',
        doesnt: 'No elimina todo el ruido.',
        scripts: ['p03_preprocessing.m'],
        scriptsNote: 'que sea este el script de este paso.',
        fig: ['1 · Alinear. Cada imagen, en su sitio.', '2 · Suavizar. Se compensa el ruido.', '3 · Plantilla. Todas, en el mismo cerebro.'],
        glossary: [
          { term: 'movimiento de cabeza', def: 'Cuánto se mueve la cabeza entre una imagen y la siguiente.', tag: TBV },
          { term: 'suavizado', def: 'Difuminar un poco la imagen para que el ruido de un vóxel se compense con el de sus vecinos.', tag: TBV },
          { term: 'espacio estándar', def: 'Una plantilla común del cerebro para poder comparar personas.', tag: TBV },
          { term: 'TR', def: 'Segundos entre una imagen del escáner y la siguiente.', tag: TBV },
        ],
        tag: TBV,
      },
      {
        tab: 'Modelo y permutaciones',
        eyebrow: 'Paso 2 de 3',
        title: 'Modelo y permutaciones',
        sub: 'Medir cuánto responde cada punto, y qué saldría por azar',
        daily:
          'Como una receta con ingredientes (el modelo) y una baraja: si barajo las etiquetas y la receta sale igual, no probaba nada.',
        does: 'Un modelo estima cuánto responde cada vóxel a cada evento. Luego se barajan las etiquetas muchas veces para ver qué diferencias salen solo por azar.',
        doesnt: 'Barajar no corrige un diseño que mezcle dos cosas, como la decisión de gastar la ficha.',
        scripts: ['p04_glm.m', 'p05_permutations.m'],
        scriptsNote: 'que sean estos los scripts de este paso.',
        fig: ['El modelo. Los eventos suman la señal esperada.', 'La baraja. Se barajan las etiquetas y se mide lo que sale solo.'],
        glossary: [
          { term: 'modelo lineal general', def: 'Una receta que suma eventos para explicar la señal de cada vóxel.', tag: TBV },
          { term: 'regresor', def: 'La curva en el tiempo que representa un evento dentro del modelo.', tag: TBV },
          { term: 'permutación', def: 'Barajar las etiquetas muchas veces para ver qué sale solo por azar.', tag: TBV },
          { term: 'corrección de Holm', def: 'Sube el listón cuando se hacen muchas pruebas a la vez.', tag: TBV },
        ],
        tag: TBV,
      },
      {
        tab: 'Decodificación',
        eyebrow: 'Paso 3 de 3',
        title: 'Decodificación',
        sub: 'Aprender con una tarea, examinarse con la otra',
        daily:
          'Como aprender un idioma con una canción y examinarte con una pregunta de trivia: si aciertas, algo se comparte.',
        does: 'Entrena un modelo con los datos de una tarea y comprueba si acierta con los de la otra.',
        doesnt: 'Acertar no dice qué comparten las dos tareas.',
        scripts: ['p06_decoding.m', 'p06b_circular_null.m'],
        scriptsNote: 'que sean estos los scripts de este paso.',
        fig: ['Aprende con música, examínate con trivia. El color marca la tarea.'],
        glossary: [
          { term: 'decodificación', def: 'Entrenar un modelo para predecir una condición a partir de la señal.', tag: TBV },
          { term: 'validación cruzada', def: 'Entrenar con una parte de los datos y probar con otra que el modelo no vio.', tag: TBV },
          { term: 'desplazamiento circular', def: 'Una forma de barajar que respeta cómo cambia la señal en el tiempo.', tag: TBV },
          { term: 'análisis circular', def: 'Usar los mismos datos para elegir y para probar: acierta siempre.', tag: TBV },
        ],
        tag: TBV,
      },
    ],
    figs: {
      photos: 'Cinco imágenes de una cabeza, desalineadas o alineadas según la casilla. Esquema, no dato.',
      smooth: 'Una línea con picos y su versión suavizada. Esquema, no dato.',
      noisy: 'con ruido',
      smoothed: 'suavizado',
      template: 'Tres cabezas de forma distinta y una plantilla común con rejilla. Esquema, no dato.',
      common: 'plantilla común',
      signal: 'Bloques de eventos y la curva de señal que predicen. Esquema, no dato.',
      events: 'señal esperada',
      cardsA: 'Cartas con etiqueta y una barra fija. Esquema, no dato.',
      cardsB: 'Las mismas cartas con las etiquetas barajadas. Esquema, no dato.',
      music: 'Música',
      trivia: 'Trivia',
      train: 'entrena',
      test: 'examina',
      model: 'modelo',
      sheet: 'Una hoja con dos frases subrayadas, notas al margen por redactar y un visto bueno que decide la persona. Esquema, no dato.',
      note: 'nota',
      ok: 'decide la persona',
    },
  },
};

const en: Part = {
  index: {
    h1: 'Go deeper',
    lede: 'Pick what you are looking for. Each door shows how many layers it sits from the overview.',
    seek: 'I am looking for:',
    seekOpts: { all: 'All', ent: 'Understand', com: 'Check', cit: 'Cite' },
    zoomLabel: (n) =>
      n === 'out' ? 'Outside the layers' : n === 'all' ? 'Crosses all layers' : `Zoom ${n} of 5`,
    zoomShort: (n) => (n === 'out' ? 'Outside layers' : n === 'all' ? 'All layers' : `Zoom ${n}/5`),
    soon: 'Coming soon',
    cards: [
      {
        zoom: 1,
        kinds: ['ent', 'com'],
        status: 'ready',
        href: '/en/profundiza/method/',
        q: 'How did they do it, step by step?',
        text: 'Four steps, each with an everyday picture.',
        cta: 'Method',
      },
      {
        zoom: 3,
        kinds: ['ent', 'com'],
        status: 'ready',
        href: '/en/profundiza/read/',
        q: 'I want to read the full text, with help',
        text: 'The text with a glossary beside it and the source of every figure.',
        cta: 'Article',
      },
      {
        zoom: 4,
        kinds: ['com'],
        status: 'soon',
        q: 'Where is the chart and its table?',
        text: 'Each figure with its CSV table and its evidence stamp.',
        cta: 'Figures and tables',
      },
      {
        zoom: 5,
        kinds: ['com'],
        status: 'soon',
        q: 'Can I repeat the analysis?',
        text: 'What is shared, what is not, and how to regenerate a figure.',
        cta: 'Data and code',
      },
      {
        zoom: 'out',
        kinds: ['cit'],
        status: 'draft',
        q: 'How do I cite this?',
        text: 'Text and BibTeX, once a DOI exists.',
        cta: 'How to cite',
        tag: TBW,
      },
      {
        zoom: 'all',
        kinds: ['ent'],
        status: 'soon',
        q: 'What does this word mean?',
        text: 'Each term with a short sentence and its analogy.',
        cta: 'Glossary',
      },
    ],
    empty: 'Not written yet',
    emptyText: 'This door exists, but its content is still to be written:',
    emptyList: ['How to cite'],
    legend: 'Zoom meter',
    legendFull: 'more filled bars = closer to the source',
    legendAll: 'hatched: crosses all layers',
    legendOut: 'dotted: outside the layers',
    legendNote: 'The meter is a sketch, not data.',
    back: 'Back to home',
    backHref: '/en/',
  },
  method: {
    h1: 'The method, step by step',
    lede: 'Four steps. Each comes with an everyday picture, what it does, what it does not do and where its code lives.',
    tabs: 'Method steps',
    stepOf: (n) => `Step ${n} of 3`,
    daily: 'In daily life.',
    does: 'What it does.',
    doesnt: 'What it does not do.',
    code: 'Where the code is',
    codeDir: 'codi_matlab/',
    glossary: 'Words in this step, with a short definition',
    schematic: 'sketch, not data',
    align: 'Align the images',
    alignOff: 'Not aligned',
    alignOn: 'Aligned',
    back: 'Back to Go deeper',
    backHref: '/en/profundiza/',
    next: 'Read the article with help',
    nextHref: '/en/profundiza/read/',
    steps: [
      {
        tab: 'Preprocessing',
        eyebrow: 'Step 1 of 3',
        title: 'Preprocessing',
        sub: 'Clean the images before comparing',
        daily:
          'Like developing and framing many photos before stacking them: if each one is blurred or crooked, they cannot be compared.',
        does: 'It aligns the images, corrects head movement, smooths them and maps them onto a common template brain.',
        doesnt: 'It does not remove all the noise.',
        scripts: ['p03_preprocessing.m'],
        scriptsNote: 'that this is the script of this step.',
        fig: ['1 · Align. Each image in its place.', '2 · Smooth. Noise evens out.', '3 · Template. All in the same brain.'],
        glossary: [
          { term: 'head motion', def: 'How much the head moves between one image and the next.', tag: TBV },
          { term: 'smoothing', def: 'Blurring the image a little so one voxel’s noise evens out with its neighbours’.', tag: TBV },
          { term: 'standard space', def: 'A shared brain template so people can be compared.', tag: TBV },
          { term: 'TR', def: 'Seconds between one scanner image and the next.', tag: TBV },
        ],
        tag: TBV,
      },
      {
        tab: 'Model and permutations',
        eyebrow: 'Step 2 of 3',
        title: 'Model and permutations',
        sub: 'Measure how much each point responds, and what chance alone would give',
        daily:
          'Like a recipe with ingredients (the model) and a deck of cards: if I shuffle the labels and the recipe comes out the same, it proved nothing.',
        does: 'A model estimates how much each voxel responds to each event. Then the labels are shuffled many times to see which differences arise by chance alone.',
        doesnt: 'Shuffling does not fix a design that mixes two things, such as the decision to spend the token.',
        scripts: ['p04_glm.m', 'p05_permutations.m'],
        scriptsNote: 'that these are the scripts of this step.',
        fig: ['The model. Events add up to the expected signal.', 'The deck. Labels are shuffled and what comes out alone is measured.'],
        glossary: [
          { term: 'general linear model', def: 'A recipe that adds up events to explain each voxel’s signal.', tag: TBV },
          { term: 'regressor', def: 'The curve over time that stands for one event inside the model.', tag: TBV },
          { term: 'permutation', def: 'Shuffling the labels many times to see what comes out by chance.', tag: TBV },
          { term: 'Holm correction', def: 'Raises the bar when many tests are run at once.', tag: TBV },
        ],
        tag: TBV,
      },
      {
        tab: 'Decoding',
        eyebrow: 'Step 3 of 3',
        title: 'Decoding',
        sub: 'Learn with one task, get examined with the other',
        daily:
          'Like learning a language from a song and being examined with a trivia question: if you get it right, something is shared.',
        does: 'It trains a model on the data of one task and checks whether it gets the other task right.',
        doesnt: 'Getting it right does not say what the two tasks share.',
        scripts: ['p06_decoding.m', 'p06b_circular_null.m'],
        scriptsNote: 'that these are the scripts of this step.',
        fig: ['Learn with music, get examined with trivia. Colour marks the task.'],
        glossary: [
          { term: 'decoding', def: 'Training a model to predict a condition from the signal.', tag: TBV },
          { term: 'cross-validation', def: 'Training on one part of the data and testing on another the model has not seen.', tag: TBV },
          { term: 'circular shift', def: 'A way of shuffling that respects how the signal changes over time.', tag: TBV },
          { term: 'circular analysis', def: 'Using the same data to choose and to test: it always succeeds.', tag: TBV },
        ],
        tag: TBV,
      },
    ],
    figs: {
      photos: 'Five images of a head, misaligned or aligned depending on the checkbox. Sketch, not data.',
      smooth: 'A spiky line and its smoothed version. Sketch, not data.',
      noisy: 'noisy',
      smoothed: 'smoothed',
      template: 'Three differently shaped heads and a common template with a grid. Sketch, not data.',
      common: 'common template',
      signal: 'Event blocks and the signal curve they predict. Sketch, not data.',
      events: 'expected signal',
      cardsA: 'Labelled cards with a fixed bar. Sketch, not data.',
      cardsB: 'The same cards with the labels shuffled. Sketch, not data.',
      music: 'Music',
      trivia: 'Trivia',
      train: 'train',
      test: 'test',
      model: 'model',
      sheet: 'A sheet with two underlined sentences, margin notes still to be written and an approval a person gives. Sketch, not data.',
      note: 'note',
      ok: 'a person decides',
    },
  },
};

export { es, en };
