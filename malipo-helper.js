function parseMalipo(text) {
  const t = String(text).replace(/\s+/g, ' ');
  const kiasi = t.match(/Umepokea\s+TSh\s*([\d,]+)/i);
  const m = t.match(/kutoka\s+([^;]+);\s*(\d{9,15})\s+(.+?),\s*kumbukumbu/i);
  const k = t.match(/malipo\.?:\s*(\d+)/i);
  return {
    kiasi: kiasi ? parseInt(kiasi[1].replace(/,/g, '')) : null,
    mtandao: m ? m[1].trim() : null,
    namba: m ? m[2] : null,
    jina: m ? m[3].trim() : null,
    kumbukumbu: k ? k[1] : null,
  };
}

const tok = s => String(s).toUpperCase().replace(/[^A-Z ]/g, '').split(/\s+/).filter(Boolean);

function majinaYanafanana(aliyoandika, kwenyeMeseji) {
  const a = tok(aliyoandika), b = tok(kwenyeMeseji);
  if (a.length < 2) return false; // angalau majina mawili
  return a.filter(x => b.includes(x)).length >= 2;
}

// input = alichobandika mteja, meseziZaSimu = orodha ya meseji (maandishi) zilizoingia kwenye simu yako
function hakiki(input, meseziZaSimu, kiasiKinachotakiwa) {
  const orodha = meseziZaSimu.map(parseMalipo);
  const niMeseji = /umepokea/i.test(input);
  let zilizopatikana;

  if (niMeseji) {
    const p = parseMalipo(input);
    zilizopatikana = orodha.filter(s => p.kumbukumbu && s.kumbukumbu === p.kumbukumbu && s.kiasi === p.kiasi);
  } else {
    zilizopatikana = orodha.filter(s => s.jina && majinaYanafanana(input, s.jina));
  }

  if (kiasiKinachotakiwa)
    zilizopatikana = zilizopatikana.filter(s => s.kiasi >= kiasiKinachotakiwa);

  if (zilizopatikana.length === 1) return { hali: 'IMEIDHINISHWA', malipo: zilizopatikana[0] };
  if (zilizopatikana.length > 1) return { hali: 'UKAGUZI', sababu: 'Zinafanana zaidi ya moja' };
  return { hali: 'HAIJAPATIKANA' };
}

module.exports = { parseMalipo, majinaYanafanana, hakiki };
