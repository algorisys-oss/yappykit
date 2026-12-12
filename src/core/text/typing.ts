/**
 * Typing speed, scored the standard way: a "word" is five characters
 * including spaces, raw WPM counts everything typed, net WPM counts only the
 * characters typed correctly, and accuracy is correct over typed.
 */

export interface TypingScore {
  typed: number;
  correct: number;
  errors: number;
  /** Net words per minute, from correct characters. */
  wpm: number;
  rawWpm: number;
  /** Percent, one decimal. */
  accuracy: number;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function scoreTyping(target: string, typed: string, elapsedMs: number): TypingScore {
  const t = [...target];
  const y = [...typed];
  let correct = 0;
  for (let i = 0; i < y.length; i++) if (y[i] === t[i]) correct++;
  const minutes = elapsedMs / 60_000;
  const errors = y.length - correct;
  return {
    typed: y.length,
    correct,
    errors,
    wpm: minutes > 0 ? Math.round(correct / 5 / minutes) : 0,
    rawWpm: minutes > 0 ? round1(y.length / 5 / minutes) : 0,
    accuracy: y.length > 0 ? round1((correct / y.length) * 100) : 100,
  };
}

/** Two hundred of the most common English words, lower case, so the test measures typing rather than spelling. */
export const COMMON_WORDS = (
  'the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us is was are been has had were said did made find long down call may part more number sound place little very ask through great where help line turn much before move right too mean old same tell boy follow came show around form three small set put end does another home read hand large spell add land here must big high such went kind need house picture try again animal point mother world near build self earth father head stand own page should country found answer school grow study still learn plant cover food sun four between state keep eye never last let thought city tree cross farm hard start might story saw far sea draw left late run while press close night real life few north open seem together next white children begin got walk example ease paper group always music those both mark often letter until mile river car feet care second book carry took science eat room friend began idea fish mountain stop once base hear horse cut sure watch colour face wood main enough plain girl usual young ready above ever red list though feel talk bird soon body dog family direct pose leave song measure door product black short numeral class wind question happen complete ship area half rock order fire south problem piece told knew pass since top whole king space heard best hour better true during hundred five remember step early hold west ground interest reach fast verb sing listen six table travel less morning ten simple several vowel toward war lay against pattern slow centre love person money serve appear road map rain rule govern pull cold notice voice unit power town fine certain fly fall lead cry dark machine note wait plan figure star box noun field rest correct able pound done beauty drive stood contain front teach week final gave green oh quick develop ocean warm free minute strong special mind behind clear tail produce fact street inch multiply nothing course stay wheel full force blue object decide surface deep moon island foot system busy test record boat common gold possible plane stead dry wonder laugh thousand ago ran check game shape equate hot miss brought heat snow tire bring yes distant fill east paint language among'
).split(' ');

export function practiceText(words: number, random: () => number = Math.random): string {
  const out: string[] = [];
  for (let i = 0; i < words; i++) {
    let w: string;
    // No word twice in a row: it reads as a typo and trips the typist.
    do w = COMMON_WORDS[Math.floor(random() * COMMON_WORDS.length)]!;
    while (out.length > 0 && w === out[out.length - 1]);
    out.push(w);
  }
  return out.join(' ');
}
