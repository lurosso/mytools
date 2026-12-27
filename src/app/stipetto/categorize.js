// Indovina la categoria di una spesa dal nome del negozio o dal codice MCC della carta.
// Usato sia dall'app (import CSV) sia dal server di casa (sync Revolut).

const MCC = [
  ['food', [[5411, 5499], [5811, 5814]]],
  ['go', [[3000, 3299], [4011, 4131], [4411, 4411], [4457, 4457], [4511, 4582], [4784, 4789], [5511, 5599], [7511, 7549]]],
  ['fun', [[5815, 5818], [7832, 7841], [7911, 7999], [5733, 5733], [5945, 5945]]],
  ['health', [[5122, 5122], [5912, 5912], [5975, 5976], [8011, 8099]]],
  ['home', [[4812, 4900], [6513, 6513], [5200, 5261], [5712, 5722], [7210, 7217]]],
  ['shop', [[5300, 5399], [5600, 5699], [5700, 5799], [5900, 5999], [5000, 5199]]],
];

const WORDS = [
  ['food', /\b(esselunga|conad|coop|carrefour|lidl|eurospin|pam|despar|aldi|penny|iper|bennet|tigros|crai|sigma|todis|famila|md discount|naturasi|mcdonald|burger ?king|kfc|old wild west|roadhouse|deliveroo|glovo|just ?eat|uber ?eats|pizz\w*|ristor\w*|trattoria|osteria|bistrot|bar|caff[eè]\w*|cafe|panific\w*|pasticc\w*|gelat\w*|sushi|kebab|starbucks|autogrill|supermerc\w*|alimentari|macelleria|forno)\b/i],
  ['go', /\b(trenitalia|italo|atm|atac|gtt|tper|trenord|uber|bolt|free ?now|it ?taxi|taxi|eni ?station|enilive|q8|esso|tamoil|shell|agip|ip ?station|benzina|carburant\w*|telepass|autostrad\w*|parchegg\w*|parking|easypark|ryanair|easyjet|wizz|ita airways|volotea|flixbus|itabus|lime|dott|tier|bird|enjoy|share ?now)\b/i],
  ['fun', /\b(netflix|spotify|disney|prime ?video|dazn|now ?tv|sky|playstation|xbox|steam|nintendo|epic ?games|cinema|uci|the ?space|ticketone|ticketmaster|twitch|youtube|google ?play|apple\.com|discoteca|concert\w*|museo|teatro|bowling)\b/i],
  ['shop', /\b(amazon|amzn|zalando|shein|temu|aliexpress|ikea|decathlon|zara|h&m|primark|mediaworld|unieuro|euronics|apple ?store|ebay|vinted|subito|douglas|sephora|kiko|tigot[aà]|acqua ?& ?sapone|ovs|pull ?& ?bear|bershka|stradivarius|foot ?locker|nike|adidas|calzedonia|intimissimi|libreria|feltrinelli|mondadori)\b/i],
  ['home', /\b(enel|a2a|hera|iren|edison|plenitude|tim|vodafone|windtre|wind ?tre|iliad|fastweb|ho\. ?mobile|very ?mobile|affitto|condominio|leroy ?merlin|bricoman|brico|obi|lavanderia)\b/i],
  ['health', /\b(farmaci\w*|pharma\w*|parafarmac\w*|ospedale|medic\w*|dentist\w*|ottic\w*|asl|clinica|analisi|fisioterap\w*|palestra|gym|mcfit|virgin ?active)\b/i],
];

export function guessCategory(text = '', mcc = null) {
  const code = Number(mcc);
  if (code) {
    for (const [cat, ranges] of MCC) if (ranges.some(([a, b]) => code >= a && code <= b)) return cat;
  }
  for (const [cat, re] of WORDS) if (re.test(text)) return cat;
  return 'other';
}

/** Rende leggibile il nome di un negozio: "AMAZON.IT*AB12CD" → "Amazon.it" */
export function tidyMerchant(s = '') {
  let t = String(s).replace(/\s+/g, ' ').replace(/[*#]\s*[A-Z0-9]{4,}.*$/i, '').trim();
  if (t && t === t.toUpperCase()) t = t.toLowerCase().replace(/(^|[\s&'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
  return t.slice(0, 120);
}
