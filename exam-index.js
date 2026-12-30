// Editorial references from the G1–G15 table in part 4. Each tuple is
// independent so a year never inherits a role or organisation from another exam.
const examIndex = (() => {
  const refs = {
    'qb1-gap-q1': [[2026,'AP','BSCS']],
    'qb1-gap-q2': [[2021,'ASA','JBL']],
    'qb1-gap-q3': [[2026,'AP','BSCS']],
    'qb1-gap-q4': [[2021,'ASA'],[2022,'ADA']],
    'qb2-gap-q1': [[2016,'AP'],[2024,'SO IT']],
    'qb4-gap-q1': [[2026,'ADA','Sonali']],
    'qb5-gap-q1': [[2021,'ANE'],[2021,'ASA'],[2022,'SO IT']],
    'qb8-gap-q1': [[2024,'SO IT','BIBM']],
    'qb8-gap-q2': [[2025,'Officer IT','BIBM']],
    'qb8-gap-q3': [[2026,'AP','BSCS']],
    'qb11-gap-q1': [[2026,'AP','BSCS']],
    'qb11-gap-q2': [[2026,'AP'],[2026,'ADA','Sonali']],
    'qb14-gap-q1': [[2026,'AP','BSCS']],
    'qb14-gap-q2': [[2023,'Officer IT']],
    'qb8-gap-q4': [[2026,'AD ICT','BB']]
  };
  function lookup(id, tag) {
    if (refs[id]) return refs[id];
    const digits = tag.replace(/[০-৯]/g,c=>'০১২৩৪৫৬৭৮৯'.indexOf(c));
    return [...new Set(digits.match(/20[0-9]{2}/g))].map(y=>[Number(y)]);
  }
  function match(rows, filters) {
    return rows.some(row=>filters.every((value,i)=>value==='all'||String(row[i])===value));
  }
  return {lookup,match,refs};
})();
