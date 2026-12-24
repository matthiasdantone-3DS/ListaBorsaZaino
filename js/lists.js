const SCENARIOS = [
  { id: 'scuola', title: 'Scuola', icon: '📚', desc: 'Zaino per le lezioni' },
  { id: 'palestra', title: 'Palestra', icon: '🏋️', desc: 'Borsa per l\'allenamento' },
  { id: 'gita', title: 'Gita di un giorno', icon: '🌄', desc: 'Zaino per gita giornaliera' },
  { id: 'weekend', title: 'Weekend', icon: '🧳', desc: 'Borsa per 2-3 giorni' },
  { id: 'arco', title: 'Tiro con l\'arco', icon: '🏹', desc: 'Attrezzatura e accessori' }
];

const TEMPLATES = {
  scuola: {
    title: 'Scuola',
    items: [
      'Astuccio (penne, matite, gomma, righello)',
      'Quaderni',
      'Libri di testo',
      'Diario / agenda',
      'Calcolatrice',
      'Merenda',
      'Bottiglia d\'acqua',
      'Chiavi di casa',
      'Telefono carico',
      'Caricabatterie',
      'Fazzoletti',
      'Ombrello (se piove)'
    ]
  },
  palestra: {
    title: 'Palestra',
    items: [
      'Abbigliamento sportivo',
      'Scarpe da ginnastica',
      'Asciugamano',
      'Bottiglia d\'acqua',
      'Lucchetto per armadietto',
      'Cuffie',
      'Shampoo e bagnoschiuma',
      'Deodorante',
      'Cambio vestiti puliti',
      'Ciabatte doccia',
      'Borsa per scarpe sporche'
    ]
  },
  gita: {
    title: 'Gita di un giorno',
    items: [
      'Pranzo al sacco',
      'Snack',
      'Bottiglia d\'acqua',
      'Giacca a vento',
      'Cappello',
      'Crema solare',
      'Repellente zanzare',
      'Telefono carico',
      'Power bank',
      'Documenti / carta d\'identità',
      'Soldi / carta',
      'Fazzoletti',
      'Bende / cerotti'
    ]
  },
  weekend: {
    title: 'Weekend',
    items: [
      'Abbigliamento per 2-3 giorni',
      'Biancheria intima',
      'Pigiama',
      'Spazzolino e dentifricio',
      'Shampoo e sapone',
      'Caricabatterie telefono',
      'Power bank',
      'Documenti',
      'Carta / contanti',
      'Medicinali personali',
      'Ombrello',
      'Libro o intrattenimento'
    ]
  },
  arco: {
    title: 'Tiro con l\'arco',
    items: [
      'Arco',
      'Frecce (almeno 12)',
      'Faretra',
      'Protezione braccio',
      'Guanto / tab',
      'Mirino',
      'Stabilizzatore',
      'Cera per corda',
      'Bersaglio',
      'Piedistallo / supporto',
      'Bottiglia d\'acqua',
      'Snack',
      'Occhiali da sole',
      'Cappello',
      'Giacca leggera',
      'Telometro (se disponibile)'
    ]
  }
};

// Build item objects from template strings
function templateItems(scenarioId) {
  return TEMPLATES[scenarioId].items.map((t, i) => ({
    id: scenarioId + '_' + i,
    text: t,
    checked: false
  }));
}