// netlify/functions/ecb-rates.js
// Fetches the official ECB daily FX reference rates XML and returns
// a clean JSON object { date, rates: { EUR, USD, SEK, DKK, NOK } }

const ECB_URL =
  'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml';

const WANTED = new Set(['USD', 'SEK', 'DKK', 'NOK']);

exports.handler = async () => {
  try {
    const res = await fetch(ECB_URL);
    if (!res.ok) throw new Error(`ECB returned HTTP ${res.status}`);
    const xml = await res.text();

    // Parse date
    const dateMatch = xml.match(/time='(\d{4}-\d{2}-\d{2})'/);
    const date = dateMatch ? dateMatch[1] : new Date().toISOString().slice(0, 10);

    // Parse rates  — each currency looks like: currency='USD' rate='1.0823'
    const rates = { EUR: 1 };
    const re = /currency='([A-Z]{3})'\s+rate='([\d.]+)'/g;
    let m;
    while ((m = re.exec(xml)) !== null) {
      if (WANTED.has(m[1])) {
        rates[m[1]] = parseFloat(m[2]);
      }
    }

    // Verify all wanted currencies were found
    for (const c of WANTED) {
      if (!rates[c]) throw new Error(`Missing rate for ${c}`);
    }

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=3600',   // cache 1 hour — ECB updates once daily
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ date, rates }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: err.message }),
    };
  }
};
