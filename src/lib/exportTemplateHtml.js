// Guscio HTML/CSS dell'export di viaggio.
//
// Sta in un modulo JS e viene importato dalla funzione serverless export.js:
// Netlify impacchetta con esbuild solo i moduli importati, quindi un file .html
// letto a runtime con readFileSync non arriverebbe mai sul server. Il template
// è comunque facilmente modificabile da qui, una stringa per volta.
//
// Per aggiungere un nuovo template:
//   1. Aggiungi un entry in TEMPLATES con la chiave scelta
//   2. Usa gli stessi placeholder {{...}} (TITLE, COVER_STYLE, ecc.)
//   3. Passa ?template=<chiave> nella URL di export per attivarlo

// Template "waves" — design alternativo con hero a tutata pagina, sezione overview,
// route schematic e stile più editorial. Il contenuto è inline come stringa JS
// per compatibilità con esbuild (serverless Netlify) che non supporta ?raw imports.
const WAVES = `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{{TITLE}}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">

<style>
  :root{
    --cream:#FFFFFF;
    --cream-deep:#F4F4F4;
    --paper:#FFFFFF;
    --ink:#1A1A1A;
    --ink-soft:#555555;
    --ink-faint:#999999;
    --line:#E5E5E5;
    --lagoon:#2E6E67;
    --lagoon-deep:#1C433F;
    --lagoon-pale:#E8F4F1;
    --gold:#B08349;
    --radius:2px;
    --measure:62ch;
  }

  *{box-sizing:border-box;}
  html{scroll-behavior:smooth;}
  body{
    margin:0;
    background:#E8E4DC;
    color:var(--ink);
    font-family:'Jost', sans-serif;
    font-weight:300;
    -webkit-font-smoothing:antialiased;
  }

  .sheet{
    max-width:960px;
    margin:40px auto;
    background:var(--paper);
    box-shadow:0 30px 70px rgba(20,20,15,0.18);
    overflow:hidden;
  }

  .serif{font-family:'Playfair Display', serif;}

  .wrap{
    max-width:640px;
    margin:0 auto;
    padding:0 32px;
    text-align:center;
  }

  .label{
    font-family:'Jost', sans-serif;
    font-size:12px;
    letter-spacing:.22em;
    text-transform:uppercase;
    color:var(--lagoon-deep);
    font-weight:500;
  }

  .label::before{
    content:'';
    display:inline-block;
    width:22px;
    height:1px;
    background:var(--gold);
    margin-right:10px;
    vertical-align:middle;
  }

  .hero{
    position:relative;
    min-height:88vh;
    display:flex;
    flex-direction:column;
    justify-content:flex-end;
    background:
      radial-gradient(120% 90% at 15% -10%, #3C8079 0%, transparent 55%),
      linear-gradient(160deg, var(--lagoon-deep) 0%, var(--lagoon) 60%, #3E827A 100%);
    color:#F4EFE1;
    overflow:hidden;
    padding-bottom:0;
  }
  .hero.has-cover{
    background:
      linear-gradient(180deg, rgba(28,67,63,.15) 0%, rgba(28,67,63,.82) 100%),
      var(--cover-url) center/cover no-repeat;
  }


  .hero-body{
    position:relative;
    z-index:2;
    max-width:960px;
    margin:0 auto;
    width:100%;
    padding:120px 32px 64px;
    text-align:center;
  }

  .hero-eyebrow{
    font-size:13px;
    letter-spacing:.3em;
    text-transform:uppercase;
    color:#C9E2DB;
    margin-bottom:22px;
  }

  .hero-title{
    font-size:clamp(48px, 9vw, 104px);
    line-height:.98;
    font-weight:400;
    letter-spacing:.01em;
    margin:0;
  }

  .hero-sub{
    font-family:'Playfair Display', serif;
    font-style:italic;
    font-weight:400;
    font-size:clamp(18px, 2.6vw, 26px);
    color:#DCEAE5;
    margin:18px 0 0;
  }

  .hero-dates{
    margin-top:34px;
    font-size:13px;
    letter-spacing:.28em;
    text-transform:uppercase;
    color:#BFDAD3;
  }

  .hero-meta{
    margin-top:46px;
    display:flex;
    justify-content:center;
    gap:0;
    flex-wrap:wrap;
    border-top:1px solid rgba(244,239,225,.25);
    padding-top:26px;
  }

  .hero-meta div{
    padding:0 26px;
    border-right:1px solid rgba(244,239,225,.25);
    text-align:left;
  }
  .hero-meta div:last-child{border-right:none;}

  .hero-meta .mval{
    font-family:'Playfair Display', serif;
    font-size:22px;
    font-weight:400;
  }
  .hero-meta .mkey{
    font-size:11px;
    letter-spacing:.18em;
    text-transform:uppercase;
    color:#B7D4CC;
    margin-top:2px;
  }

  .wave{
    position:relative;
    z-index:2;
    display:block;
    width:100%;
    height:90px;
    margin-top:40px;
  }

  section{padding:72px 0;}
  section + section{border-top:1px solid var(--line);}

  .section-head{margin-bottom:44px;}
  .section-title{
    font-family:'Playfair Display', serif;
    font-weight:400;
    font-size:clamp(30px, 4vw, 42px);
    margin:14px 0 0;
  }

  .lede{
    max-width:var(--measure);
    font-size:17px;
    line-height:1.75;
    color:var(--ink-soft);
    font-weight:300;
    text-align:left;
    margin:0 auto;
  }

  /* Category breakdown */
  .cat-breakdown{margin-bottom:44px;display:flex;flex-direction:column;gap:16px;max-width:480px;margin-left:auto;margin-right:auto;text-align:left;}
  .cat-row-item{display:flex;align-items:center;gap:14px;}
  .cat-row-icon{width:22px;height:22px;flex-shrink:0;}
  .cat-row-icon svg{width:100%;height:100%;}
  .cat-row-label{width:120px;flex-shrink:0;font-size:13.5px;font-weight:500;color:var(--ink);}
  .cat-row-bar{flex:1;height:7px;border-radius:6px;background:var(--line);overflow:hidden;}
  .cat-row-bar span{display:block;height:100%;}
  .cat-row-pct{width:38px;flex-shrink:0;text-align:right;font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--ink-faint);}

  .daystrip{
    margin-top:40px;
    display:flex;
    gap:0;
    overflow-x:auto;
    padding-bottom:10px;
    scrollbar-width:thin;
  }
  .daychip{
    flex:0 0 auto;
    width:132px;
    padding:0 18px 0 0;
    position:relative;
  }
  .daychip::after{
    content:'';
    position:absolute;
    top:9px; left:0; right:18px;
    height:1px;
    background:var(--line);
  }
  .daychip:last-child::after{display:none;}
  .daychip .dn{
    width:19px;height:19px;
    border:1px solid var(--lagoon);
    border-radius:50%;
    display:flex;align-items:center;justify-content:center;
    font-size:9px;color:var(--lagoon-deep);
    background:var(--cream);
    position:relative;z-index:1;
    font-weight:500;
  }
  .daychip .dp{
    margin-top:14px;
    font-size:12.5px;
    line-height:1.4;
    color:var(--ink-soft);
    padding-right:14px;
  }

  /* Day-by-day itinerary */
  .day-row{
    display:grid;
    grid-template-columns:100px 1fr;
    gap:32px;
    padding:40px 0;
    position:relative;
    text-align:left;
  }
  .day-row + .day-row{border-top:1px solid var(--line);}

  .day-rail{position:relative;}
  .day-num{
    font-family:'Playfair Display', serif;
    font-size:42px;
    font-weight:400;
    color:var(--lagoon-deep);
    line-height:1;
  }
  .day-date{
    margin-top:10px;
    font-size:11px;
    letter-spacing:.14em;
    text-transform:uppercase;
    color:var(--ink-faint);
  }

  .day-place{
    font-family:'Playfair Display', serif;
    font-style:italic;
    font-size:22px;
    font-weight:400;
    margin:0 0 6px;
  }

  /* Immagini delle giornate: testo e foto affiancati, con limiti di dimensione
     per evitare che l'immagine occupi tutta la pagina o si deformi. */
  .tl-content.has-image{
    display:flex;
    gap:24px;
    align-items:flex-start;
  }
  .tl-content.has-image.img-left{flex-direction:row-reverse;}
  .tl-text{flex:1;min-width:0;}
  .tl-image{
    flex:0 0 auto;
    width:220px;
    max-width:45%;
  }
  .tl-image img{
    display:block;
    width:100%;
    max-width:100%;
    height:auto;
    max-height:170px;
    object-fit:cover;
    border-radius:var(--radius);
    border:1px solid var(--line);
  }

  .day-tags{
    display:none !important;
  }
  .tl-date{
    font-family:'IBM Plex Mono', monospace;
    font-size:10px;
    font-weight:500;
    letter-spacing:.08em;
    text-transform:uppercase;
    color:var(--ink-faint) !important;
    margin:0 0 6px;
  }
  .acts{
    list-style:none;
    margin:6px 0 0;
    padding:0;
  }
  .tag{
    font-size:10.5px;
    letter-spacing:.12em;
    text-transform:uppercase;
    color:var(--lagoon-deep);
    margin:10px;
    padding:4px 10px;
    border-radius:20px;
    background:var(--lagoon-pale);
  }

  .day-activities{list-style:none !important;list-style-type:none !important;margin:0;padding:0;padding-left:0 !important;}
  .day-activities li{
    display:flex;
    gap:12px;
    align-items:flex-start;
    padding:9px 0;
    font-size:15px;
    line-height:1.55;
    color:var(--ink);
    border-top:1px solid var(--cream-deep);
    list-style:none !important;
    margin-left:0 !important;
  }
  .day-activities li:first-child{border-top:none;}
  .day-activities .icon{
    flex:0 0 auto;
    width:16px;height:16px;
    margin-top:3px;
    color:var(--lagoon);
  }
  .day-activities .icon svg{width:100%;height:100%;display:block;}

  .day-stay{
    margin-top:20px;
    padding-top:16px;
    border-top:1px dashed var(--line);
    font-size:12.5px;
    letter-spacing:.06em;
    color:var(--ink-soft);
    display:flex;
    align-items:center;
    gap:8px;
  }
  .day-stay .icon{width:14px;height:14px;color:var(--gold);}
  .day-stay .icon svg{width:100%;height:100%;}

  @media (max-width:640px){
    .day-row{grid-template-columns:1fr;gap:14px;}
    .day-rail{display:flex;align-items:baseline;gap:12px;}
    .tl-content.has-image,
    .tl-content.has-image.img-left{flex-direction:column;}
    .tl-image{width:100%;max-width:100%;}
    .tl-image img{max-height:220px;}
  }

  .extras-stack{display:flex;flex-direction:column;text-align:left;}

  .extra-block{max-width:520px;margin-left:auto;margin-right:auto;}
  .extra-block + .extra-block{margin-top:40px;}
  .extra-title{
    font-family:'Playfair Display', serif;
    font-size:20px;
    margin:0 0 20px;
  }

  table.costs{width:100%;border-collapse:collapse;}
  table.costs tr{border-top:1px solid var(--line);}
  table.costs tr:first-child{border-top:none;}
  table.costs td{padding:13px 0;font-size:14px;vertical-align:top;}
  table.costs td.desc{color:var(--ink);padding-right:18px;}
  table.costs td.val{
    color:var(--lagoon-deep);
    text-align:right;
    white-space:nowrap;
    font-family:'Playfair Display', serif;
    font-size:15px;
  }

  ul.checklist{list-style:none;margin:0;padding:0;}
  ul.checklist li{
    display:flex;gap:12px;align-items:flex-start;
    font-size:14px;line-height:1.6;color:var(--ink-soft);
    padding:10px 0;border-top:1px solid var(--cream-deep);
  }
  ul.checklist li:first-child{border-top:none;}
  ul.checklist .box{
    flex:0 0 auto;width:13px;height:13px;margin-top:3px;
    border:1px solid var(--gold);border-radius:3px;
  }

  .tips-box{
    margin-top:56px;
    padding:28px 30px;
    background:var(--paper);
    border-left:2px solid var(--lagoon);
    font-size:13.5px;
    line-height:1.75;
    color:var(--ink-soft);
  }
  .tips-box b{color:var(--ink);font-weight:500;}

  footer{
    padding:56px 0 70px;
    text-align:center;
  }
  footer .fmark{
    font-family:'Playfair Display', serif;
    font-style:italic;
    font-size:20px;
    margin-bottom:10px;
  }
  footer .fsrc{
    font-size:12px;
    color:var(--ink-faint);
  }
  footer .fsrc a{color:var(--lagoon-deep);}

  .map-frame{
    max-width:700px;
    margin:0 auto 40px;
    border-radius:12px;
    overflow:hidden;
    border:1px solid var(--line);
  }
  .map-frame svg{display:block;width:100%;height:auto;}

  @media (max-width:640px){
    .wrap{padding:0 20px;}
    .hero-meta{gap:0;}
    .hero-meta div{padding:0 16px;}
  }

  @media (max-width:940px){
    body{background:var(--paper);}
    .sheet{margin:0;box-shadow:none;max-width:none;}
  }

  @media print {
    body { background: #fff; }
    .sheet { margin: 0; box-shadow: none; max-width: none; }
    .hero { min-height: auto; padding: 40px 0 0; }
    section { padding: 48px 0; }
    .day-row, .extra-block { break-inside: avoid; }
  }
</style>
</head>
<body>
<div class="sheet">

<header class="hero" style="{{COVER_STYLE}}">
  <div class="hero-body">
    <div class="hero-eyebrow">{{HERO_EYEBROW}}</div>
    <h1 class="hero-title serif">{{TITLE}}</h1>
    <p class="hero-sub">{{HERO_SUB}}</p>
    <div class="hero-dates">{{COVER_SUB}}</div>
  </div>
  <svg class="wave" viewBox="0 0 1200 90" preserveAspectRatio="none">
    <path d="M0,40 C150,90 350,0 600,40 C850,80 1050,10 1200,40 L1200,90 L0,90 Z" fill="#FFFFFF"></path>
  </svg>
</header>

<section id="overview">
  <div class="wrap">
    <div class="section-head">
      <div class="label">Panoramica</div>
      <h2 class="section-title serif">{{OVERVIEW_TITLE}}</h2>
    </div>
    <p class="lede">{{OVERVIEW_DESC}}</p>
    {{STYLE_BREAKDOWN}}
    <div class="daystrip">{{DAYSTRIP}}</div>
  </div>
</section>

<section id="itinerary">
  <div class="wrap">
    <div class="section-head">
      <div class="label">Giorno per giorno</div>
      <h2 class="section-title serif">Il programma</h2>
    </div>
    <div>{{DAYS}}</div>
  </div>
</section>

<section id="extras">
  <div class="wrap">
    <div class="section-head">
      <div class="label">Da sapere</div>
      <h2 class="section-title serif">Costi, note &amp; bagaglio</h2>
    </div>
    <div class="extras-stack">{{WAVES_EXTRAS}}</div>
    <div class="tips-box"{{TIPS_STYLE}}>{{TIPS}}</div>
  </div>
</section>

{{MAP_SECTION}}

<footer>
  <div class="fmark serif">{{TITLE}}</div>
  <div class="fsrc">{{FOOTER_SRC}}</div>
</footer>

</div>
</body>
</html>`;

// Template "luxury" — design editoriale chiaro, con hero a cupola, percorso,
// mappa astratta, budget e sezione extra. La copertina viene ritagliata a cupola.
const LUXURY = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Tucano Travel — {{TITLE}}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Hanken+Grotesk:wght@300;400;500&display=swap" rel="stylesheet">
<style>
:root{--bg:#f6f1e8;--ink:#1c1a17;--mute:#7a7266;--line:#d9d0c0;--gold:#9c7f4d;--deep:#ece4d3;--serif:'Cormorant Garamond',Georgia,serif;--sans:'Hanken Grotesk',system-ui,sans-serif;
box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
html{scroll-padding-top:env(safe-area-inset-top,0px)}
*,*:before,*:after{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--sans);font-weight:300;line-height:1.6;-webkit-font-smoothing:antialiased}
.lbl{font-size:10.5px;letter-spacing:.3em;text-transform:uppercase;font-weight:400;color:var(--gold)}
.wrap{max-width:1180px;margin:auto;padding:0 clamp(22px,5vw,64px)}
/* hero */
.hero{background:var(--deep);color:var(--ink);position:relative;overflow:hidden;min-height:min(100svh,860px);display:flex;flex-direction:column}
.hero .wrap{width:100%;flex:1;display:flex;flex-direction:column}
.bar{display:flex;justify-content:space-between;align-items:center;padding:30px 0;border-bottom:1px solid var(--line)}
.bar b{font-weight:400;letter-spacing:.34em;font-size:11px;text-transform:uppercase}
.bar span{font-size:10.5px;letter-spacing:.3em;text-transform:uppercase;opacity:.6}
.hero-body{flex:1;display:grid;grid-template-columns:1.2fr .8fr;align-items:center;gap:30px;padding:60px 0 50px;position:relative;z-index:1}
.hero-body>*{min-width:0}
h1{font-family:var(--serif);font-weight:300;font-size:clamp(60px,10.5vw,152px);line-height:.9;letter-spacing:-.02em;margin:22px 0 28px}
h1 i{font-weight:300;color:var(--gold)}
.lead{font-family:var(--serif);font-size:clamp(19px,2vw,24px);line-height:1.4;max-width:430px;opacity:.82;font-weight:300}
.art{justify-self:end;width:min(100%,360px)}
.art-arch{position:relative;width:100%;aspect-ratio:260/340;margin:0;overflow:hidden;border-radius:50% 50% 0 0 / 38.24% 38.24% 0 0;background:linear-gradient(160deg,#ece4d3,#d9cbb4);box-shadow:inset 0 0 0 1px var(--gold)}
.art-arch img{position:absolute;inset:0;z-index:1;display:block;width:100%;height:100%;object-fit:cover}
.art-fallback{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:var(--serif);font-size:clamp(22px,3vw,32px);line-height:1.05;color:var(--ink);opacity:.8}
.art-fallback em{color:var(--gold);font-style:italic}
.meta{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--line)}
.meta div{padding:26px 0 34px}.meta div+div{padding-left:28px;border-left:1px solid var(--line)}
.meta b{display:block;font-family:var(--serif);font-weight:300;font-size:clamp(24px,3vw,36px);line-height:1.1}
.meta small{font-size:10px;letter-spacing:.26em;text-transform:uppercase;opacity:.55}
/* sections */
section{padding:clamp(70px,11vw,140px) 0 0}
.sh{display:grid;grid-template-columns:1fr 1fr;gap:30px;align-items:end;margin-bottom:clamp(36px,5vw,64px)}
h2{font-family:var(--serif);font-weight:300;font-size:clamp(40px,6vw,76px);line-height:1;margin:16px 0 0;letter-spacing:-.015em}
h2 i{color:var(--gold)}
.sh p{margin:0;color:var(--mute);font-size:14px;max-width:360px;justify-self:end}
/* route */
.route{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));border-top:1px solid var(--ink)}
.stop{padding:22px 22px 34px 0;border-right:1px solid var(--line)}
.stop+.stop{padding-left:22px}.stop:last-child{border-right:0}
.stop .n{font-family:var(--serif);font-style:italic;color:var(--gold);font-size:20px}
.stop h3{font-family:var(--serif);font-weight:400;font-size:28px;line-height:1.05;margin:40px 0 8px}
.stop p{margin:0;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--mute)}
/* itinerary */
.day{display:grid;grid-template-columns:minmax(150px,230px) 1fr;gap:clamp(20px,5vw,70px);padding:38px 0;border-top:1px solid var(--line)}
.day:last-child{border-bottom:1px solid var(--line)}
.dl{position:sticky;top:24px;align-self:start}
.dl .no{font-family:var(--serif);font-weight:300;font-size:clamp(64px,8vw,104px);line-height:.85;letter-spacing:-.03em}
.dl small{display:block;margin-top:12px;font-size:10.5px;letter-spacing:.26em;text-transform:uppercase;color:var(--mute)}
.dr h3{font-family:var(--serif);font-weight:400;font-size:clamp(28px,3.4vw,40px);line-height:1.1;margin:0 0 18px}
.dr ul{list-style:none;margin:0;padding:0;max-width:640px}
.dr li{padding:10px 0 10px 28px;position:relative;font-size:14.5px;border-top:1px solid color-mix(in srgb,var(--line) 55%,transparent)}
.dr li:first-child{border-top:0}
.dr li:before{content:"";position:absolute;left:0;top:21px;width:14px;height:1px;background:var(--gold)}
.cat{margin-top:16px;font-family:var(--serif);font-style:italic;font-size:17px;color:var(--gold)}
.dr .stay{margin-top:14px;display:flex;gap:12px;align-items:baseline;font-size:13px;color:var(--mute)}
.dr .stay span{font-size:9.5px;letter-spacing:.24em;text-transform:uppercase;color:var(--gold)}
.muted{margin:0;font-size:14px;color:var(--mute)}
/* map */
.mapgrid{display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(24px,5vw,70px);align-items:start}
.mapbox{border:1px solid var(--line);padding:10px}
.mapbox svg{display:block;width:100%}
.tm-root{font-family:var(--sans)}
.pl div.p{display:grid;grid-template-columns:44px 1fr;align-items:baseline;gap:6px;padding:18px 0;border-top:1px solid var(--line)}
.pl div.p:last-child{border-bottom:1px solid var(--line)}
.pl i{font-family:var(--serif);color:var(--gold);font-size:19px}
.pl strong{font-family:var(--serif);font-weight:400;font-size:24px}.pl small{display:block;color:var(--mute);font-size:12px;letter-spacing:.04em}
.note{font-size:12.5px;color:var(--mute);max-width:560px;margin:26px 0 0}
/* budget */
.bud{display:grid;grid-template-columns:1fr 1fr;gap:clamp(30px,6vw,90px);align-items:end}
.fig{font-family:var(--serif);font-weight:300;font-size:clamp(84px,14vw,190px);line-height:.85;letter-spacing:-.04em;margin:18px 0 22px}
.fig sup{font-size:.34em;vertical-align:top;position:relative;top:.25em;margin-right:6px;color:var(--gold)}
.bud p{margin:0;color:var(--mute);font-size:14px;max-width:360px}
.tb div{display:flex;justify-content:space-between;align-items:baseline;gap:14px;padding:22px 0;border-top:1px solid var(--line)}
.tb div:last-child{border-bottom:1px solid var(--ink);border-top-color:var(--ink)}
.tb span{font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:var(--mute)}
.tb b{font-family:var(--serif);font-weight:400;font-size:clamp(22px,2.6vw,30px)}
/* extras */
.xgrid{display:grid;grid-template-columns:1fr 1fr;gap:clamp(26px,5vw,70px);align-items:start}
.xblock{border-top:1px solid var(--ink);padding-top:20px}
.xblock h3{font-family:var(--serif);font-weight:400;font-size:clamp(22px,2.2vw,28px);line-height:1.1;margin:0 0 16px}
.xlist{list-style:none;margin:0;padding:0}
.xlist li{display:flex;gap:12px;align-items:flex-start;padding:11px 0;border-top:1px solid color-mix(in srgb,var(--line) 55%,transparent);font-size:14px}
.xlist li:first-child{border-top:0;padding-top:0}
.xlist .chk{flex:0 0 auto;width:12px;height:12px;margin-top:5px;border:1px solid var(--gold)}
.xlist .chk.done{background:var(--gold)}
.xflights{display:flex;flex-direction:column}
.xflight{padding:14px 0;border-top:1px solid color-mix(in srgb,var(--line) 55%,transparent)}
.xflight:first-child{border-top:0;padding-top:0}
.xflight-meta{font-size:9.5px;letter-spacing:.24em;text-transform:uppercase;color:var(--mute);margin-bottom:6px}
.xflight-route{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;font-family:var(--serif);font-size:21px;line-height:1.2}
.xflight-route strong{font-weight:400}
.xflight-route em{font-style:normal;font-family:var(--sans);font-size:11px;letter-spacing:.1em;color:var(--mute);margin-left:6px}
.xarrow{color:var(--gold)}
.xquote{margin:clamp(36px,6vw,64px) 0 0;padding:28px 0 0;border-top:1px solid var(--line);max-width:760px}
.xquote p{font-family:var(--serif);font-size:clamp(20px,2.2vw,27px);line-height:1.35;margin:14px 0 0;font-weight:300;color:var(--ink)}
footer{margin-top:clamp(80px,12vw,150px);background:var(--deep);color:var(--ink);padding:70px 0 60px;text-align:center}
footer .t{font-family:var(--serif);font-weight:300;font-style:italic;font-size:clamp(40px,7vw,84px);line-height:1}
footer p{margin:22px 0 0;font-size:10.5px;letter-spacing:.3em;text-transform:uppercase;opacity:.55}
footer .rule{width:1px;height:46px;background:var(--gold);margin:0 auto 28px}
@media(max-width:820px){
.hero-body,.sh,.mapgrid,.bud,.xgrid{grid-template-columns:1fr}.art{justify-self:start;width:210px;order:-1}.hero-body{padding-top:36px}
.sh p{justify-self:start}.day{grid-template-columns:1fr;gap:16px}.dl{position:static;display:flex;align-items:baseline;gap:16px}.dl small{margin:0}
.dl .no{font-size:64px}.meta div+div{padding-left:16px}.meta div{padding:20px 0 26px}.bar span{display:none}
.route{grid-template-columns:1fr 1fr}.stop{border-bottom:1px solid var(--line)}.stop:nth-child(even){border-right:0;padding-left:22px}.stop:nth-child(odd){padding-left:0}
}
@media print{.hero{min-height:0}.dl{position:static}.day,.xblock{break-inside:avoid}footer{margin-top:40px}}
</style>
</head>
<body>
<header class="hero">
 <div class="wrap">
  <div class="bar"><b>Tucano Travel</b><span>{{LUXURY_BAR_RIGHT}}</span></div>
  <div class="hero-body">
   <div>
    <span class="lbl">{{LUXURY_EYEBROW}}</span>
    <h1>{{LUXURY_TITLE}}</h1>
    {{LUXURY_LEAD}}
   </div>
   <div class="art">
    {{LUXURY_HERO_ART}}
   </div>
  </div>
  <div class="meta">
   <div><b>{{LUXURY_META_DATES}}</b><small>Le date del viaggio</small></div>
   <div><b>{{LUXURY_META_DURATION}}</b><small>Giorni di viaggio</small></div>
   <div><b>{{LUXURY_META_COUNTRY}}</b><small>{{LUXURY_META_COUNTRY_LABEL}}</small></div>
  </div>
 </div>
</header>

<main class="wrap">
{{LUXURY_ROUTE_SECTION}}

 <section>
  <div class="sh"><div><span class="lbl">Giorno per giorno</span><h2>La nostra <i>avventura</i></h2></div><p>Le tappe e le attività dell'itinerario, senza fretta.</p></div>
  <div>{{LUXURY_DAYS}}</div>
 </section>

{{LUXURY_MAP_SECTION}}
{{LUXURY_BUDGET_SECTION}}
{{LUXURY_EXTRAS_SECTION}}
</main>

<footer><div class="rule"></div><div class="t">Tucano Travel.</div><p>{{LUXURY_FOOTER_LINE}}</p></footer>
</body>
</html>
`;

// Template "fun" — design colorato e giocoso con arco in copertina, marquee,
// tappe illustrate, mappa puntinata, budget e sezione extra.
const FUN = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Tucano Travel — {{TITLE}}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<style>
:root{--bg:#fbf1df;--ink:#1b1a17;--mute:#6b6458;--card:#fffaf0;--sun:#ffc531;--pap:#ff6b35;--lime:#d6ef5c;--sea:#9fe0e6;--pink:#ffb3c7;--lil:#cdbcff;--teal:#16807f;
--sans:'Bricolage Grotesque',system-ui,sans-serif;--serif:'Instrument Serif',Georgia,serif;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
@media(prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#17150f;--ink:#f6ecd9;--mute:#b3a994;--card:#26231a}}
:root[data-theme="dark"]{--bg:#17150f;--ink:#f6ecd9;--mute:#b3a994;--card:#26231a}
html{scroll-behavior:smooth;scroll-padding-top:env(safe-area-inset-top,0px)}
*,*:before,*:after{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--sans);overflow-x:hidden;
background-image:radial-gradient(circle,#0000001a 1.2px,transparent 1.4px);background-size:22px 22px}
a{color:inherit}
.wrap{max-width:1240px;margin:auto;padding:18px clamp(14px,3vw,34px) 70px}
nav.top{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:18px}
.logo{font-weight:800;letter-spacing:-.02em;font-size:20px}.logo i{font-family:var(--serif);font-weight:400;color:var(--pap)}
/* hero */
.hero{display:grid;grid-template-columns:1.25fr .75fr;gap:clamp(14px,3vw,40px);align-items:center;position:relative;padding:clamp(10px,3vw,30px) 0}
.hero>*{min-width:0}
.kicker{display:inline-block;background:var(--lime);color:#1b1a17;border:2px solid var(--ink);padding:6px 14px;border-radius:99px;font-weight:600;font-size:13px;transform:rotate(-2deg)}
h1{margin:18px 0 6px;font-weight:800;font-size:clamp(56px,11.5vw,168px);line-height:.82;letter-spacing:-.06em}
h1 em{font-family:var(--serif);font-weight:400;font-style:italic;color:var(--pap);letter-spacing:-.02em;font-size:.8em;margin:0 .06em}
h1 .o{-webkit-text-stroke:2px var(--ink);color:transparent}
.lead{font-family:var(--serif);font-size:clamp(20px,2.3vw,28px);line-height:1.2;max-width:480px;margin:18px 0 22px}
.chips{display:flex;flex-wrap:wrap;gap:10px}
.chip{border:2px solid var(--ink);border-radius:18px;padding:10px 16px;color:#1b1a17;box-shadow:4px 4px 0 var(--ink)}
.chip b{display:block;font-size:22px;letter-spacing:-.03em}.chip small{font-size:11px;font-weight:600;opacity:.75}
.chip:nth-child(1){background:var(--pink);transform:rotate(-2deg)}.chip:nth-child(2){background:var(--sea);transform:rotate(1.5deg)}.chip:nth-child(3){background:var(--sun);transform:rotate(-1deg)}
.art{position:relative;justify-self:center;width:min(100%,380px)}
.art .arch{position:relative;width:100%;aspect-ratio:300/380;border:3px solid var(--ink);border-radius:999px 999px 28px 28px;box-shadow:8px 8px 0 var(--ink);background:linear-gradient(160deg,var(--sun),var(--pink));overflow:hidden}
.art .arch img{position:absolute;inset:0;z-index:1;display:block;width:100%;height:100%;object-fit:cover}
.arch-fallback{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font:800 clamp(26px,4vw,40px)/.95 var(--sans);letter-spacing:-.04em;color:#1b1a17}
.arch-fallback em{font-family:var(--serif);font-weight:400;color:var(--pap)}
.badge{position:absolute;left:-34px;bottom:34px;width:128px;z-index:3;animation:spin 22s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.sticker{position:absolute;z-index:3;font-size:44px;filter:drop-shadow(3px 3px 0 var(--ink))}
@media(prefers-reduced-motion:reduce){.badge{animation:none}}
/* marquee */
.marq{margin:46px -40px 0;background:var(--ink);color:var(--bg);padding:14px 0;transform:rotate(-1.2deg);overflow:hidden;white-space:nowrap}
.marq div{display:inline-block;animation:mq 30s linear infinite;font:800 26px var(--sans);letter-spacing:-.02em}
.marq span{font-family:var(--serif);font-style:italic;font-weight:400;color:var(--sun);margin:0 18px}
@keyframes mq{to{transform:translateX(-50%)}}
/* sections */
section{margin-top:78px}
.sh{display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap;margin-bottom:26px}
h2{margin:0;font-size:clamp(40px,7vw,86px);line-height:.88;letter-spacing:-.055em;font-weight:800}
h2 em{font-family:var(--serif);font-weight:400;color:var(--pap);letter-spacing:-.02em}
.sh p{margin:0;max-width:320px;color:var(--mute);font-size:14px;line-height:1.5}
/* route */
.rail{display:flex;gap:16px;overflow-x:auto;padding:10px 4px 26px;scroll-snap-type:x mandatory}
.stop{flex:0 0 190px;scroll-snap-align:start;border:2px solid var(--ink);border-radius:999px 999px 24px 24px;padding:70px 20px 26px;min-height:290px;color:#1b1a17;box-shadow:5px 5px 0 var(--ink);text-align:center;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px}
.stop:nth-child(4n+1){background:var(--sun)}.stop:nth-child(4n+2){background:var(--pink)}.stop:nth-child(4n+3){background:var(--lime)}.stop:nth-child(4n){background:var(--sea)}
.stop:nth-child(even){margin-top:34px}
.stop .n{font:italic 64px/1 var(--serif)}.stop h3{margin:0;font-size:21px;letter-spacing:-.03em;line-height:1}.stop p{margin:0;font-size:12px;font-weight:600;opacity:.75}
/* days */
.mason{columns:3 300px;column-gap:18px}
.day{break-inside:avoid;margin:0 0 18px;border:2px solid var(--ink);border-radius:28px;padding:18px 22px 20px;color:#1b1a17;box-shadow:5px 5px 0 var(--ink);position:relative;transition:transform .2s}
.day:hover{transform:rotate(-.8deg) translateY(-3px)}
.day.cultura{background:var(--sun)}.day.natura{background:var(--lime)}.day.mare{background:var(--sea)}.day.citta{background:var(--pink)}.day.trasferimento{background:var(--lil)}.day.animali{background:var(--lime)}.day.avventura{background:var(--pink)}.day.none{background:var(--card);color:var(--ink)}
.dn{display:flex;align-items:baseline;gap:10px;margin:0}
.dn b{font-size:54px;line-height:.8;letter-spacing:-.07em;font-weight:800;-webkit-text-stroke:2px currentColor;color:transparent}
.dn span{font:600 12px var(--sans);text-transform:uppercase;letter-spacing:.1em}
.day h3{font:400 30px/1 var(--serif);margin:8px 0 12px;letter-spacing:-.01em}
.day ul{list-style:none;padding:0;margin:0;display:grid;gap:8px;font-size:13.5px;line-height:1.4}
.day li{padding-left:20px;position:relative}.day li:before{content:"✦";position:absolute;left:0;top:0;font-size:12px}
.day .stay{margin:14px 0 0;display:flex;gap:8px;align-items:baseline;font-size:12.5px;line-height:1.4;font-weight:600;opacity:.8}
.day .stay span{font-size:9.5px;letter-spacing:.18em;text-transform:uppercase;opacity:.7}
.muted{margin:0;font-size:13.5px;opacity:.75}
.tg{display:flex;gap:6px;flex-wrap:wrap;margin-top:16px}
.tg i{font:600 10.5px var(--sans);font-style:normal;text-transform:uppercase;letter-spacing:.08em;border:1.5px solid currentColor;border-radius:99px;padding:4px 10px}
/* map */
.mapbox{display:grid;grid-template-columns:1.1fr .9fr;gap:18px}
.mapcard{background:var(--sea);border:2px solid var(--ink);border-radius:32px;box-shadow:6px 6px 0 var(--ink);overflow:hidden;position:relative;color:#1b1a17}
.mapcard svg{display:block;width:100%}
.tm-root{font-family:var(--sans)}
.list{display:grid;gap:10px;align-content:start}
.list a{display:flex;align-items:center;gap:14px;text-decoration:none;background:var(--card);border:2px solid var(--ink);border-radius:20px;padding:12px 16px;transition:.15s}
.list a:hover{background:var(--sun);color:#1b1a17;transform:translateX(5px)}
.list b{width:38px;height:38px;border-radius:50%;background:var(--pap);color:#1b1a17;border:2px solid var(--ink);display:grid;place-items:center;flex:none;font-size:15px}
.list strong{font-size:15px;display:block}.list small{color:var(--mute);font-size:12px}
.list a:hover small{color:#1b1a17}
/* budget */
.bud{display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:stretch}
.big{background:var(--pap);color:#1b1a17;border:2px solid var(--ink);border-radius:36px;padding:clamp(24px,4vw,44px);box-shadow:6px 6px 0 var(--ink);display:flex;flex-direction:column;justify-content:space-between;gap:30px;transform:rotate(-1deg)}
.big small{font-weight:600;font-size:13px;text-transform:uppercase;letter-spacing:.1em}
.big strong{font-size:clamp(70px,13vw,150px);line-height:.85;letter-spacing:-.07em;font-weight:800}
.big p{margin:0;font-size:14px;line-height:1.45;max-width:340px}
.rows{display:grid;gap:12px}
.row{border:2px solid var(--ink);border-radius:24px;padding:18px 22px;display:flex;justify-content:space-between;align-items:center;gap:14px;color:#1b1a17;box-shadow:4px 4px 0 var(--ink)}
.row:nth-child(4n+1){background:var(--lime)}.row:nth-child(4n+2){background:var(--sea)}.row:nth-child(4n+3){background:var(--sun)}.row:nth-child(4n){background:var(--pink)}
.row span{font:400 22px var(--serif)}.row b{font-size:20px;letter-spacing:-.03em;text-align:right}
.note{font-size:12.5px;color:var(--mute);line-height:1.55;margin-top:20px;max-width:640px}
/* extras */
.xgrid{display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:start}
.xcard{border:2px solid var(--ink);border-radius:28px;background:var(--card);color:var(--ink);box-shadow:5px 5px 0 var(--ink);padding:24px}
.xcard h3{font:400 30px/1 var(--serif);margin:0 0 16px;letter-spacing:-.01em}
.xlist{list-style:none;padding:0;margin:0;display:grid;gap:9px;font-size:13.5px;line-height:1.4}
.xlist li{display:flex;gap:10px;align-items:flex-start}
.xlist .chk{flex:0 0 auto;width:14px;height:14px;margin-top:2px;border:2px solid var(--ink);border-radius:4px;background:var(--card)}
.xlist .chk.done{background:var(--lime)}
.xlist .dot{flex:0 0 auto;width:7px;height:7px;margin-top:7px;border-radius:50%;background:var(--pap)}
.xflights{display:flex;flex-direction:column;gap:12px}
.xflight{padding:12px 0;border-top:2px solid color-mix(in srgb,var(--ink) 15%,transparent)}
.xflight:first-child{border-top:0;padding-top:0}
.xflight-meta{font:600 10.5px var(--sans);text-transform:uppercase;letter-spacing:.08em;opacity:.65;margin-bottom:6px}
.xflight-route{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;font-size:18px;font-weight:600}
.xflight-route strong{font-weight:700}
.xflight-route em{font-style:normal;font-size:11px;font-weight:600;opacity:.65;margin-left:5px}
.xarrow{opacity:.6}
.xquote{margin:26px 0 0;border:2px solid var(--ink);border-radius:28px;background:var(--lime);color:#1b1a17;box-shadow:5px 5px 0 var(--ink);padding:24px 26px;max-width:760px;transform:rotate(-.6deg)}
.xquote .xlbl{font:600 10.5px var(--sans);text-transform:uppercase;letter-spacing:.12em;opacity:.65}
.xquote p{font-family:var(--serif);font-size:clamp(20px,2.3vw,28px);line-height:1.2;margin:10px 0 0}
footer{margin-top:90px;text-align:center}
footer .t{font-size:clamp(50px,13vw,190px);font-weight:800;letter-spacing:-.07em;line-height:.85}
footer .t em{font-family:var(--serif);font-weight:400;color:var(--pap)}
footer p{color:var(--mute);font-size:12px;letter-spacing:.12em;text-transform:uppercase;margin-top:16px}
@media(max-width:820px){
.hero,.mapbox,.bud,.xgrid{grid-template-columns:1fr}.art{width:min(86%,320px)}.badge{left:-14px;width:100px}
.marq{margin:36px -20px 0}section{margin-top:60px}.stop{flex-basis:165px}.big{transform:none}.xquote{transform:none}
}
@media print{body{background:#fff}.marq,.badge,.sticker{display:none!important}.day,.xcard,.xquote{box-shadow:none}.mason{columns:2}}
</style>
</head>
<body>
<div class="wrap">
 <nav class="top"><div class="logo">tucano<i>travel</i></div></nav>

 <header class="hero" id="home">
  <div>
   <span class="kicker">{{FUN_KICKER}}</span>
   <h1>{{FUN_TITLE}}</h1>
   {{FUN_LEAD}}
   <div class="chips">
    <div class="chip"><b>{{FUN_DATE_RANGE}}</b><small>Le date del viaggio</small></div>
    <div class="chip"><b>{{FUN_DURATION}}</b><small>Tra cultura e natura</small></div>
    <div class="chip"><b>{{FUN_COUNTRIES}}</b><small>Un solo viaggio</small></div>
   </div>
  </div>
  <div class="art">
   {{FUN_HERO_ART}}
  </div>
 </header>

 <div class="marq"><div>{{FUN_MARQUEE}}</div></div>

 {{FUN_ROUTE_SECTION}}

 <section id="planner">
  <div class="sh"><h2>La nostra<br><em>avventura</em></h2><p>Giorno per giorno, tappa dopo tappa. Segui l’itinerario Tucano Planner.</p></div>
  <div class="mason">{{FUN_DAYS}}</div>
 </section>

 {{FUN_MAP_SECTION}}
 {{FUN_BUDGET_SECTION}}
 {{FUN_EXTRAS_SECTION}}

 <footer><div class="t">Tucano<br><em>Travel.</em></div><p>{{FUN_FOOTER_LINE}}</p></footer>
</div>
</body>
</html>
`;

const CLASSIC = `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{TITLE}}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap');
  :root { --paper: #FBF9F4; --ink: #22303B; --muted: #7A7B72; --gold: #C9A24B; --rule: #E7E2D6; }
  * { box-sizing: border-box; }
  body { font-family: 'Inter', sans-serif; color: var(--ink); background: #DEDAD0; margin: 0; }
  .sheet { max-width: 880px; margin: 44px auto; background: var(--paper); box-shadow: 0 30px 70px rgba(20,20,15,0.2); overflow: hidden; }
  .cover {
    min-height: 340px; display: flex; align-items: flex-end; padding: 48px 48px 40px;
  }
  .cover-eyebrow { font-family: 'IBM Plex Mono', monospace; font-size: 12px; letter-spacing: .16em; text-transform: uppercase; color: rgba(255,255,255,0.75); margin: 0 0 10px; }
  .cover h1 { font-family: 'Fraunces', serif; font-weight: 600; font-size: 42px; color: #fff; margin: 0 0 8px; line-height: 1.1; }
  .cover-sub { font-family: 'Inter', sans-serif; font-size: 14px; color: rgba(255,255,255,0.88); margin: 0; letter-spacing: .01em; }
  .wrap { padding: 44px 48px 70px; }
  .section-label { font-family: 'IBM Plex Mono', monospace; font-size: 11.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); margin: 0 0 26px; padding-bottom: 12px; border-bottom: 1px solid var(--rule); }
  .timeline { margin-bottom: 46px; }
  .tl-item { display: flex; gap: 22px; margin-bottom: 30px; break-inside: avoid; }
  .tl-rail { width: 14px; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; }
  .tl-node { width: 13px; height: 13px; border-radius: 50%; box-shadow: 0 0 0 4px var(--paper), 0 0 0 5px var(--rule); margin-top: 5px; flex-shrink: 0; }
  .tl-line { width: 2px; flex: 1; background: var(--rule); margin-top: 6px; }
  .tl-item:last-child .tl-line { display: none; }
  .tl-content { flex: 1; padding-bottom: 4px; }
  .tl-content.has-image { display: flex; gap: 22px; align-items: flex-start; }
  .tl-content.has-image.img-left { flex-direction: row-reverse; }
  .tl-text { flex: 1; min-width: 0; }
  .tl-image { width: 190px; flex-shrink: 0; }
  .tl-image img { width: 100%; height: 132px; object-fit: cover; border-radius: 12px; box-shadow: 0 10px 24px rgba(34,48,59,0.16); display: block; }
  .tl-date { font-family: 'IBM Plex Mono', monospace; font-size: 10.5px; font-weight: 500; text-transform: uppercase; letter-spacing: .08em; margin: 0 0 6px; }
  .tl-text h3 { font-family: 'Fraunces', serif; font-size: 20px; font-weight: 600; margin: 0 0 8px; color: var(--ink); }
  .tags { margin-bottom: 8px; }
  .tag { display: inline-block; font-size: 10px; text-transform: uppercase; letter-spacing: .05em; font-weight: 600; padding: 3px 10px; border-radius: 20px; margin: 0 5px 5px 0; }
  .acts { margin: 6px 0 0; padding: 0; list-style: none; }
  .acts li { position: relative; padding-left: 17px; margin-bottom: 6px; font-size: 14px; line-height: 1.5; }
  .acts li::before { content: ''; position: absolute; left: 0; top: 7px; width: 6px; height: 6px; border-radius: 50%; background: var(--gold); }
  .stay { display: inline-flex; align-items: center; margin-top: 10px; padding: 7px 13px; background: rgba(31,58,77,0.06); border-radius: 10px; font-size: 13px; color: var(--ink); }
  .muted { font-size: 13.5px; color: var(--muted); margin: 4px 0 0; }
  .cat-breakdown { margin-bottom: 44px; display: flex; flex-direction: column; gap: 16px; }
  .cat-row-item { display: flex; align-items: center; gap: 14px; }
  .cat-row-icon { width: 22px; height: 22px; flex-shrink: 0; }
  .cat-row-icon svg { width: 100%; height: 100%; }
  .cat-row-label { width: 120px; flex-shrink: 0; font-size: 13.5px; font-weight: 500; color: var(--ink); }
  .cat-row-bar { flex: 1; height: 7px; border-radius: 6px; background: var(--rule); overflow: hidden; }
  .cat-row-bar span { display: block; height: 100%; }
  .cat-row-pct { width: 38px; flex-shrink: 0; text-align: right; font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--muted); }
  .info-stack { display: flex; flex-direction: column; }
  .flight-top { margin-bottom: 44px; }
  .info-card {
    padding: 28px 4px; border-bottom: 1px solid var(--rule); break-inside: avoid;
  }
  .info-stack .info-card:last-child { border-bottom: none; }
  .info-card-head { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
  .info-icon { width: 24px; height: 24px; flex-shrink: 0; }
  .info-icon svg { width: 100%; height: 100%; }
  .info-card-title { font-family: 'Fraunces', serif; font-size: 16.5px; font-weight: 600; margin: 0; color: var(--ink); }
  .cost-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
  .cost-table td { padding: 6px 0; border-bottom: 1px solid #F1EFE6; }
  .cost-table td.val { text-align: right; white-space: nowrap; padding-left: 12px; }
  .flight-card .info-card-head { justify-content: center; }
  .flight-row { padding: 14px 0; border-bottom: 1px solid #F1EFE6; text-align: center; }
  .flight-row:last-child { border-bottom: none; }
  .flight-meta { font-family: 'IBM Plex Mono', monospace; font-size: 10.5px; color: var(--muted); margin: 0 0 6px; text-transform: uppercase; letter-spacing: .06em; }
  .flight-route-row { font-family: 'IBM Plex Mono', monospace; font-size: 14.5px; display: flex; align-items: center; justify-content: center; gap: 10px; }
  .flight-route-row .arrow { color: var(--muted); }
  .cost-total { display: flex; justify-content: space-between; margin-top: 12px; padding: 10px 14px; background: rgba(201,162,75,0.14); border-radius: 8px; font-family: 'Fraunces', serif; font-weight: 600; font-size: 14.5px; }
  .map-frame { max-width: 560px; margin: 0 auto 44px; var(--rule); border-radius: 16px; overflow: hidden; break-inside: avoid; }
  .map-frame svg { display: block; width: 100%; height: auto; }
.tm-root {
  --map-sea: #F4F8FA;
  --map-land: #E8D5BF;
  --map-coast: rgba(140, 155, 145, 0.35);

  --map-lake: rgba(155, 195, 215, 0.45);
  --map-lake-label: #7EA4B8;

  --map-border: rgba(160, 145, 130, 0.40);
  --map-border-disputed: rgba(180, 150, 110, 0.35);

  --map-city-dot: #9A7A64;
  --map-city-label: #7A6455;

  --map-route: #5A8A9E;
  --map-route-casing: rgba(255, 255, 255, 0.90);
  --map-route-dash: 8 5;

  --map-marker-ring: #5A8A9E;
  --map-marker-bg: #FFFFFF;
  --map-marker-text: #3A6A7E;

  --map-label: #3A5A66;

  --map-line-w: 3;
  --map-marker-r: 10;

  font-family: var(--font-mono);
}
  footer { border-top: 1px solid var(--rule); margin-top: 50px; padding-top: 18px; text-align: center; }
  footer p { font-family: 'IBM Plex Mono', monospace; font-size: 10.5px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin: 0; }
  @media (max-width: 940px) {
    body { background: var(--paper); }
    .sheet { margin: 0; box-shadow: none; max-width: none; }
  }
  @media (max-width: 620px) {
    .cover { padding: 34px 26px 30px; min-height: 260px; }
    .cover h1 { font-size: 30px; }
    .wrap { padding: 32px 22px 50px; }
    .tl-content.has-image, .tl-content.has-image.img-left { flex-direction: column; }
    .tl-image { width: 100%; }
    .tl-image img { height: 170px; }
    .cat-row-label { width: 90px; font-size: 12.5px; }
    .info-card { padding: 22px 0; }
  }
  @media print {
    body { background: #fff; }
    .sheet { margin: 0; box-shadow: none; max-width: none; }
    .cover { break-after: avoid; }
    .tl-item, .info-card { break-inside: avoid; }
  }
</style>
</head>
<body>
  <div class="sheet">
    <div class="cover" style="{{COVER_STYLE}}">
      <div>
        <p class="cover-eyebrow">Itinerario di viaggio</p>
        <h1>{{TITLE}}</h1>
        {{COVER_SUB}}
      </div>
    </div>
    <div class="wrap">
      {{STYLE_BREAKDOWN}}
      {{FLIGHTS}}
      <p class="section-label">Programma</p>
      <div class="timeline">
        {{DAYS}}
      </div>
      {{EXTRAS}}
      {{MAP}}
      <footer><p>{{TITLE}} — documento di viaggio</p></footer>
    </div>
  </div>
</body>
</html>`;

export const TEMPLATES = {
  classic: {
    name: "Classico",
    description: "Timeline editoriale con copertina, schede e mappa.",
    html: CLASSIC,
  },
  waves: {
    name: "Waves",
    description: "Hero a tutta pagina, panoramica e mappa del percorso.",
    html: WAVES,
  },
  luxury: {
    name: "Luxury",
    description: "Editoriale chiaro con copertina a cupola, percorso e budget.",
    html: LUXURY,
  },
  fun: {
    name: "Fun",
    description: "Colorato e giocoso, con copertina ad arco, tappe illustrate e mappa.",
    html: FUN,
  },
};

// Backward compatibility: export vecchio nome
export const EXPORT_TEMPLATE = CLASSIC;