// Textos de «Lee con ayuda». Todo es esquema: definiciones [POR VERIFICAR] contra claims.md y glosario.json;
// cifras = marcadores, sin datos reales. Los scripts existen en codi_matlab/, pero que cada uno sea el
// origen de su cifra está por verificar.
export type Evidence = 'full' | 'half' | 'none';
type Part = string | { term: string } | { fig: string };

const es = {
  kicker: 'Profundiza · Lee con ayuda',
  title: 'Lee con ayuda',
  lede: 'El texto a la izquierda, la ayuda a la derecha. Los términos con subrayado punteado tienen definición; las cifras dicen de dónde salen.',
  back: 'Volver a Profundiza',
  backHref: '/profundiza/',
  verify: '[POR VERIFICAR]',
  draft: '[POR REDACTAR]',
  schematic: 'esquema, no dato',
  article: {
    label: 'Texto del artículo',
    tag: '[Sección del artículo] · Resultados · texto de ejemplo',
    heading: '[Título provisional de la sección]',
    paragraphs: [
      [
        'Entrenamos un modelo con los datos de una tarea y lo probamos en la otra. Esa ',
        { term: 'decoding' },
        ' dice si algo de la señal se comparte entre música y trivia.',
      ],
      [
        'Para saber qué saldría solo por azar hicimos una ',
        { term: 'permutation' },
        ' de las etiquetas. La medida fue ',
        { fig: 'f1' },
        '. Tras la ',
        { term: 'correction' },
        ', queda ',
        { fig: 'f2' },
        '.',
      ],
      [
        'Miramos cada ',
        { term: 'voxel' },
        ' y, aparte, una ',
        { term: 'roi' },
        ' elegida antes de ver los datos.',
      ],
    ] as Part[][],
    chartLabel:
      'Histograma de puntos apilados con diferencias que salen solo por azar y una marca fija con lo que vimos. Esquema, no dato.',
    chartNote: 'esquema, no dato: forma ilustrativa del azar',
    limits: '[Párrafo provisional sobre los límites del resultado.]',
  },
  terms: {
    decoding: {
      label: 'decodificación entre tareas',
      short: 'Entrenar un modelo con una tarea y ver si acierta en la otra.',
      daily: 'Como aprender con una canción y examinarse con una pregunta de trivia.',
    },
    permutation: {
      label: 'permutación',
      short: 'Barajar las etiquetas muchas veces para ver qué sale solo por azar.',
      daily: 'Como barajar las cartas de música y trivia y volver a medir.',
    },
    correction: {
      label: 'corrección por comparaciones múltiples',
      short: 'Subir el listón cuando se hacen muchas pruebas a la vez, para que el azar no pase por hallazgo.',
      daily: 'Como pedir más pruebas cuantas más puertas pruebas.',
    },
    voxel: {
      label: 'vóxel',
      short: 'Cada cubito del cerebro que mide el escáner.',
      daily: 'Como el píxel de una foto, pero con volumen.',
    },
    roi: {
      label: 'ROI',
      short: 'Región de interés: zona elegida antes de ver los datos para mirarla aparte.',
      daily: 'Como decidir antes de lanzar dónde irá la diana.',
    },
  },
  figures: {
    f1: {
      label: '[CIFRA 1]',
      claim: '[ID de claims.md]',
      script: 'codi_matlab/p06_decoding.m',
      output: '[ruta del CSV]',
      limit: '[POR REDACTAR]',
      evidence: 'half' as Evidence,
    },
    f2: {
      label: '[CIFRA 2]',
      claim: '[ID de claims.md]',
      script: 'codi_matlab/p05_permutations.m',
      output: '[ruta del CSV]',
      limit: '[POR REDACTAR]',
      evidence: 'half' as Evidence,
    },
  },
  panel: {
    label: 'Ayuda del texto',
    emptyTitle: 'Elige un término o una cifra',
    emptyText:
      'Pasa el cursor o enfoca con Tab un término punteado: aparece su definición corta. Pulsa para fijarla aquí.',
    keys: [
      ['Tab', 'entra en el texto'],
      ['← →', 'cambia de término'],
      ['Esc', 'lo deja'],
    ] as [string, string][],
    glossary: 'Glosario',
    figure: 'Cifra con su origen',
    daily: 'En la vida diaria',
    id: 'ID',
    evidence: 'Evidencia',
    script: 'Script',
    output: 'Salida',
    limit: 'Límite',
    placeholder: 'Valor, ID y ruta: de ejemplo, no son datos.',
  },
  evidence: {
    full: 'completa',
    half: 'por verificar',
    none: 'sin origen: no puede publicarse',
  },
  origin: {
    title: 'De dónde sale cada cifra',
    lede: 'La misma información, en una tabla que acompaña al texto. Una cifra sin origen no se publica: su fila queda vacía y lo dice.',
    caption: 'Origen de cada cifra del texto de ejemplo',
    cols: { fig: 'Cifra', id: 'ID', script: 'Script de origen', evidence: 'Evidencia' },
    fig3: '[CIFRA 3]',
    unassigned: '[ID sin asignar]',
    noScript: '[sin script identificado]',
    legend: 'Marcador de evidencia',
  },
};

export type ReadMessages = typeof es;

const en: ReadMessages = {
  kicker: 'Go deeper · Read with help',
  title: 'Read with help',
  lede: 'Text on the left, help on the right. Terms with a dotted underline have a definition; figures say where they come from.',
  back: 'Back to Go deeper',
  backHref: '/en/profundiza/',
  verify: '[TO VERIFY]',
  draft: '[TO WRITE]',
  schematic: 'schematic, not data',
  article: {
    label: 'Article text',
    tag: '[Article section] · Results · sample text',
    heading: '[Provisional section title]',
    paragraphs: [
      [
        'We trained a model on the data from one task and tested it on the other. This ',
        { term: 'decoding' },
        ' tells us whether some of the signal is shared between music and trivia.',
      ],
      [
        'To know what would come out by chance alone, we ran a ',
        { term: 'permutation' },
        ' of the labels. The measure was ',
        { fig: 'f1' },
        '. After the ',
        { term: 'correction' },
        ', it is ',
        { fig: 'f2' },
        '.',
      ],
      [
        'We looked at every ',
        { term: 'voxel' },
        ' and, separately, at an ',
        { term: 'roi' },
        ' chosen before seeing the data.',
      ],
    ],
    chartLabel:
      'Stacked-dot histogram of differences that arise by chance alone, with a fixed mark for what we saw. Schematic, not data.',
    chartNote: 'schematic, not data: illustrative shape of chance',
    limits: '[Provisional paragraph on the limits of the result.]',
  },
  terms: {
    decoding: {
      label: 'cross-task decoding',
      short: 'Training a model on one task and checking whether it gets the other right.',
      daily: 'Like learning with a song and being quizzed with a trivia question.',
    },
    permutation: {
      label: 'permutation',
      short: 'Shuffling the labels many times to see what comes out by chance alone.',
      daily: 'Like shuffling the music and trivia cards and measuring again.',
    },
    correction: {
      label: 'multiple-comparisons correction',
      short: 'Raising the bar when many tests are run at once, so chance does not pass for a finding.',
      daily: 'Like asking for more proof the more doors you try.',
    },
    voxel: {
      label: 'voxel',
      short: 'Each little cube of the brain that the scanner measures.',
      daily: 'Like a pixel in a photo, but with volume.',
    },
    roi: {
      label: 'ROI',
      short: 'Region of interest: an area chosen before seeing the data, to look at on its own.',
      daily: 'Like deciding where the target goes before you throw.',
    },
  },
  figures: {
    f1: {
      label: '[FIGURE 1]',
      claim: '[ID from claims.md]',
      script: 'codi_matlab/p06_decoding.m',
      output: '[CSV path]',
      limit: '[TO WRITE]',
      evidence: 'half',
    },
    f2: {
      label: '[FIGURE 2]',
      claim: '[ID from claims.md]',
      script: 'codi_matlab/p05_permutations.m',
      output: '[CSV path]',
      limit: '[TO WRITE]',
      evidence: 'half',
    },
  },
  panel: {
    label: 'Help for the text',
    emptyTitle: 'Choose a term or a figure',
    emptyText:
      'Hover or Tab to a dotted term: its short definition appears. Press to pin it here.',
    keys: [
      ['Tab', 'enters the text'],
      ['← →', 'switch term'],
      ['Esc', 'leaves it'],
    ],
    glossary: 'Glossary',
    figure: 'Figure and its origin',
    daily: 'In daily life',
    id: 'ID',
    evidence: 'Evidence',
    script: 'Script',
    output: 'Output',
    limit: 'Limit',
    placeholder: 'Value, ID and path: examples, not data.',
  },
  evidence: {
    full: 'complete',
    half: 'to verify',
    none: 'no origin: cannot be published',
  },
  origin: {
    title: 'Where each figure comes from',
    lede: 'The same information, as a table that goes with the text. A figure without an origin is not published: its row stays empty and says so.',
    caption: 'Origin of each figure in the sample text',
    cols: { fig: 'Figure', id: 'ID', script: 'Source script', evidence: 'Evidence' },
    fig3: '[FIGURE 3]',
    unassigned: '[ID unassigned]',
    noScript: '[no script identified]',
    legend: 'Evidence marker',
  },
};

export { es, en };
