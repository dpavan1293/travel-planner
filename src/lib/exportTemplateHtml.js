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
  .section-title i{font-style:italic;color:var(--lagoon);}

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

  /* volo & note */
  .vfly{display:flex;gap:18px;align-items:stretch;justify-content:center;margin-top:34px;text-align:left}
  .vfly .tk{flex:1 1 0;min-width:0;background:var(--paper);border:1px solid var(--line);border-radius:6px;display:flex;flex-direction:column}
  .vfly .tk .top{padding:24px 26px 20px}
  .vfly .tk .tag{font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);font-weight:500}
  .vfly .tk .date{font-family:'Playfair Display',serif;font-size:clamp(34px,4vw,48px);font-weight:400;line-height:1;margin:14px 0 8px;color:var(--lagoon-deep)}
  .vfly .tk .route{font-family:'Playfair Display',serif;font-size:19px;color:var(--ink)}
  .vfly .tk .arr{margin:8px 0 0;font-size:12.5px;color:var(--ink-soft)}
  .vfly .tk .perf{border-top:1px dashed var(--gold);margin:0 22px}
  .vfly .tk .bot{padding:16px 26px 22px;display:grid;gap:8px;margin-top:auto}
  .vfly .tk .kv{display:flex;justify-content:space-between;gap:12px;font-size:12.5px;padding-bottom:8px;border-bottom:1px solid var(--cream-deep)}
  .vfly .tk .kv:last-child{border:0;padding:0}
  .vfly .tk .kv span{font-size:9.5px;letter-spacing:.18em;text-transform:uppercase;color:var(--ink-faint)}
  .vfly .tk .kv b{font-weight:400;color:var(--ink);text-align:right}
  .nlist{list-style:none;margin:34px auto 0;padding:0;text-align:left;max-width:620px}
  .nlist>li{display:grid;grid-template-columns:44px 1fr;gap:12px;padding:20px 0;border-top:1px solid var(--line)}
  .nlist>li:last-child{border-bottom:1px solid var(--line)}
  .nlist>li>i{font-family:'Playfair Display',serif;font-style:italic;font-size:20px;color:var(--gold)}
  .nlist h3{font-family:'Playfair Display',serif;font-size:21px;font-weight:400;margin:0 0 8px;color:var(--lagoon-deep)}
  .nlist ul{list-style:none;margin:0;padding:0;display:grid;gap:6px}
  .nlist ul li{display:flex;gap:10px;padding:0;border:0;font-size:14px;color:var(--ink-soft);line-height:1.55}
  .nlist ul li:before{content:'';flex:0 0 auto;width:5px;height:5px;border-radius:50%;background:var(--gold);margin-top:8px}
  .nlist p{margin:0;font-size:14px;color:var(--ink-soft);line-height:1.6}
  @media(max-width:640px){.vfly{flex-direction:column}.vfly .tk{flex:0 0 auto;width:100%}}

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

{{WAVES_VOLO_SECTION}}
{{WAVES_EXTRAS_SECTION}}
{{WAVES_NOTE_SECTION}}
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
<title>{{BRAND_NAME}} — {{TITLE}}</title>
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
/* volo & note */
.vfly{display:flex;gap:20px;align-items:stretch;margin-top:clamp(32px,5vw,58px)}
.vfly .tk{flex:1 1 0;min-width:0;background:#fffdf8;border:1px solid var(--line);border-radius:4px;display:flex;flex-direction:column}
.vfly .tk .top{padding:26px 28px 22px}
.vfly .tk .tag{font-size:9.5px;letter-spacing:.28em;text-transform:uppercase;color:var(--gold)}
.vfly .tk .date{font-family:var(--serif);font-weight:300;font-size:clamp(40px,5vw,62px);line-height:1;margin:18px 0 8px;letter-spacing:-.02em}
.vfly .tk .route{font-family:var(--serif);font-weight:300;font-size:22px}
.vfly .tk .arr{margin:8px 0 0;font-size:12.5px;color:var(--mute)}
.vfly .tk .perf{border-top:1px dashed var(--gold);margin:0 24px}
.vfly .tk .bot{padding:18px 28px 24px;display:grid;gap:8px;margin-top:auto}
.vfly .tk .kv{display:flex;justify-content:space-between;gap:12px;padding-bottom:8px;border-bottom:1px solid var(--line);font-size:13px}
.vfly .tk .kv:last-child{border:0;padding:0}
.vfly .tk .kv span{font-size:9.5px;letter-spacing:.24em;text-transform:uppercase;color:var(--mute)}
.vfly .tk .kv b{font-family:var(--serif);font-weight:400;font-size:17px;text-align:right}
.nlist{list-style:none;margin:0;padding:0}
.nlist>li{display:grid;grid-template-columns:52px 1fr;gap:14px;padding:22px 0;border-top:1px solid var(--line)}
.nlist>li:last-child{border-bottom:1px solid var(--ink)}
.nlist>li>i{font-family:var(--serif);font-style:italic;font-size:24px;color:var(--gold)}
.nlist h3{font-family:var(--serif);font-weight:400;font-size:clamp(22px,2.4vw,30px);line-height:1.1;margin:0 0 10px}
.nlist ul{list-style:none;margin:0;padding:0;max-width:640px}
.nlist ul li{position:relative;padding:8px 0 8px 22px;font-size:14px;border-top:1px solid color-mix(in srgb,var(--line) 55%,transparent)}
.nlist ul li:first-child{border-top:0}
.nlist ul li:before{content:"";position:absolute;left:0;top:19px;width:12px;height:1px;background:var(--gold)}
@media(max-width:820px){.vfly{flex-direction:column}.vfly .tk{flex:0 0 auto;width:100%}}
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
  <div class="bar"><b>{{BRAND_NAME}}</b><span>{{LUXURY_BAR_RIGHT}}</span></div>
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
{{LUXURY_VOLO_SECTION}}
{{LUXURY_NOTE_SECTION}}
</main>

<footer><div class="rule"></div><div class="t">{{BRAND_NAME}}.</div><p>{{LUXURY_FOOTER_LINE}}</p></footer>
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
<title>{{BRAND_NAME}} — {{TITLE}}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<style>
:root{--bg:#fbf1df;--ink:#1b1a17;--mute:#6b6458;--card:#fffaf0;--sun:#ffc531;--pap:#ff6b35;--lime:#d6ef5c;--sea:#9fe0e6;--pink:#ffb3c7;--lil:#cdbcff;--teal:#16807f;
--sans:'Bricolage Grotesque',system-ui,sans-serif;--serif:'Instrument Serif',Georgia,serif;--tk-shadow:5px 5px 0 var(--ink);box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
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
.stop.has-photo{color:#fffaf2;background-color:#6b6258}
.stop.has-photo p{opacity:.9;text-shadow:0 1px 8px rgba(0,0,0,.35)}
.stop.has-photo h3,.stop.has-photo .n{text-shadow:0 1px 10px rgba(0,0,0,.35)}
/* days */
.mason{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;align-items:start}
.mason .day{margin:0}
.day{break-inside:avoid;margin:0 0 18px;border:2px solid var(--ink);border-radius:28px;padding:18px 22px 20px;color:#1b1a17;box-shadow:5px 5px 0 var(--ink);position:relative;transition:transform .2s}
.day:hover{transform:rotate(-.8deg) translateY(-3px)}
.day.cultura{background:var(--sun)}.day.natura{background:var(--lime)}.day.mare{background:var(--sea)}.day.citta{background:var(--pink)}.day.trasferimento{background:var(--lil)}.day.animali{background:var(--lime)}.day.avventura{background:var(--pink)}.day.none{background:var(--card);color:var(--ink)}
.dn{display:flex;align-items:baseline;gap:10px;margin:0}
.dn b{font-size:54px;line-height:.8;letter-spacing:-.07em;font-weight:800;-webkit-text-stroke:2px currentColor;color:transparent}
.dn span{font:600 12px var(--sans);text-transform:uppercase;letter-spacing:.1em}
.day-count{position:absolute;top:14px;right:16px;min-width:30px;height:30px;padding:0 6px;border-radius:999px;border:2px solid currentColor;display:inline-flex;align-items:center;justify-content:center;font:800 12px var(--sans);line-height:1;background:rgba(255,250,240,.35)}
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
/* volo & note */
.vfly{display:flex;gap:18px;align-items:stretch;margin-top:26px}
.vfly .tk{flex:1 1 0;min-width:0;border:2px solid var(--ink);border-radius:26px;background:var(--sun);color:#1b1a17;box-shadow:var(--tk-shadow);display:flex;flex-direction:column;overflow:hidden}
.vfly .tk:nth-child(4n+2){background:var(--sea)}.vfly .tk:nth-child(4n+3){background:var(--lime)}.vfly .tk:nth-child(4n+4){background:var(--pink)}
.vfly .tk .top{padding:22px 24px 18px}
.vfly .tk .tag{font:600 10.5px var(--sans);text-transform:uppercase;letter-spacing:.1em;opacity:.7}
.vfly .tk .date{font:800 clamp(38px,5vw,58px)/1 var(--sans);letter-spacing:-.05em;margin:14px 0 8px}
.vfly .tk .route{font:400 21px/1.15 var(--serif)}
.vfly .tk .arr{margin:8px 0 0;font-size:12.5px;opacity:.75}
.vfly .tk .perf{border-top:2px dashed color-mix(in srgb,#1b1a17 45%,transparent);margin:0 18px}
.vfly .tk .bot{padding:16px 24px 20px;display:grid;gap:8px;margin-top:auto}
.vfly .tk .kv{display:flex;justify-content:space-between;gap:12px;font-size:13px;padding-bottom:8px;border-bottom:1px solid color-mix(in srgb,#1b1a17 18%,transparent)}
.vfly .tk .kv:last-child{border:0;padding:0}
.vfly .tk .kv span{font:600 10px var(--sans);text-transform:uppercase;letter-spacing:.1em;opacity:.65}
.vfly .tk .kv b{font-weight:700;text-align:right}
.nlist{list-style:none;margin:0;padding:0;display:grid;gap:14px}
.nlist>li{display:grid;grid-template-columns:54px 1fr;gap:14px;border:2px solid var(--ink);border-radius:24px;background:var(--card);color:var(--ink);box-shadow:var(--tk-shadow);padding:18px 22px}
.nlist>li>i{flex:none;width:44px;height:44px;border-radius:50%;border:2px solid var(--ink);display:grid;place-items:center;font:800 15px var(--sans);background:var(--sun);color:#1b1a17}
.nlist>li:nth-child(4n+2)>i{background:var(--pink)}.nlist>li:nth-child(4n+3)>i{background:var(--lime)}.nlist>li:nth-child(4n+4)>i{background:var(--sea)}
.nlist h3{font:400 26px/1.1 var(--serif);margin:0 0 10px;letter-spacing:-.01em}
.nlist ul{list-style:none;margin:0;padding:0;display:grid;gap:7px;font-size:13.5px;line-height:1.45}
.nlist ul li{display:flex;gap:10px;align-items:flex-start}
.nlist ul li:before{content:'';flex:0 0 auto;width:7px;height:7px;margin-top:7px;border-radius:50%;background:var(--pap)}
@media(max-width:820px){.vfly{flex-direction:column}.vfly .tk{flex:0 0 auto;width:100%}}
footer{margin-top:90px;text-align:center}
footer .t{font-size:clamp(50px,13vw,190px);font-weight:800;letter-spacing:-.07em;line-height:.85}
footer .t em{font-family:var(--serif);font-weight:400;color:var(--pap)}
footer p{color:var(--mute);font-size:12px;letter-spacing:.12em;text-transform:uppercase;margin-top:16px}
@media(max-width:1100px){.mason{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:820px){
.hero,.mapbox,.bud,.xgrid,.mason{grid-template-columns:1fr}.art{width:min(86%,320px)}.badge{left:-14px;width:100px}
.marq{margin:36px -20px 0}section{margin-top:60px}.stop{flex-basis:165px}.big{transform:none}.xquote{transform:none}
}
@media print{body{background:#fff}.marq,.badge,.sticker{display:none!important}.day,.xcard,.xquote{box-shadow:none}.mason{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>
</head>
<body>
<div class="wrap">
 <nav class="top"><div class="logo">{{BRAND_LOGO}}</div></nav>

 <header class="hero" id="home">
  <div>
   <span class="kicker">{{FUN_KICKER}}</span>
   <h1>{{FUN_TITLE}}</h1>
   {{FUN_LEAD}}
   <div class="chips">
    <div class="chip"><b>{{FUN_DATE_RANGE}}</b><small>Le date del viaggio</small></div>
    <div class="chip"><b>{{FUN_DURATION}}</b><small>Tra cultura e natura</small></div>
    <div class="chip"><b>{{FUN_COUNTRIES}}</b><small>Le tappe del viaggio</small></div>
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
 {{FUN_VOLO_SECTION}}
 {{FUN_NOTE_SECTION}}

 <footer><div class="t">{{BRAND_FOOTER_TITLE}}</div><p>{{FUN_FOOTER_LINE}}</p></footer>
</div>
</body>
</html>
`;


const FUN_LIGHT = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{{BRAND_NAME}} — {{TITLE}}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light;--tk-shadow:4px 4px 0 #1b1a1766;--bg:#fdf9ef;--ink:#1b1a17;--mute:#6b6458;--card:#fffaf0;--sun:#ffd96a;--pap:#ff7d52;--lime:#e4f3a4;--sea:#bdeaee;--pink:#ffcddb;--lil:#ddd1ff;--teal:#16807f;
--sans:'Bricolage Grotesque',system-ui,sans-serif;--serif:'Instrument Serif',Georgia,serif;--tk-shadow:5px 5px 0 var(--ink);box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
html{scroll-behavior:smooth;scroll-padding-top:env(safe-area-inset-top,0px)}
*,*:before,*:after{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--sans);overflow-x:hidden;
background-image:radial-gradient(circle,#0000000f 1.2px,transparent 1.4px);background-size:22px 22px}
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
.chip{border:2px solid var(--ink);border-radius:18px;padding:10px 16px;color:#1b1a17;box-shadow:3px 3px 0 #1b1a1766}
.chip b{display:block;font-size:22px;letter-spacing:-.03em}.chip small{font-size:11px;font-weight:600;opacity:.75}
.chip:nth-child(1){background:var(--pink);transform:rotate(-2deg)}.chip:nth-child(2){background:var(--sea);transform:rotate(1.5deg)}.chip:nth-child(3){background:var(--sun);transform:rotate(-1deg)}
.art{position:relative;justify-self:center;width:min(100%,380px)}
.art .arch{position:relative;width:100%;aspect-ratio:300/380;border:3px solid var(--ink);border-radius:999px 999px 28px 28px;box-shadow:6px 6px 0 #1b1a1766;background:linear-gradient(160deg,var(--sun),var(--pink));overflow:hidden}
.art .arch img{position:absolute;inset:0;z-index:1;display:block;width:100%;height:100%;object-fit:cover}
.arch-fallback{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font:800 clamp(26px,4vw,40px)/.95 var(--sans);letter-spacing:-.04em;color:#1b1a17}
.arch-fallback em{font-family:var(--serif);font-weight:400;color:var(--pap)}
.badge{position:absolute;left:-34px;bottom:34px;width:128px;z-index:3;animation:spin 22s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.sticker{position:absolute;z-index:3;font-size:44px;filter:drop-shadow(3px 3px 0 var(--ink))}
@media(prefers-reduced-motion:reduce){.badge{animation:none}}
/* marquee */
.marq{margin:46px -40px 0;background:var(--sun);color:var(--ink);border-block:2px solid var(--ink);padding:14px 0;transform:rotate(-1.2deg);overflow:hidden;white-space:nowrap}
.marq div{display:inline-block;animation:mq 30s linear infinite;font:800 26px var(--sans);letter-spacing:-.02em}
.marq span{font-family:var(--serif);font-style:italic;font-weight:400;color:var(--pap);margin:0 18px}
@keyframes mq{to{transform:translateX(-50%)}}
/* sections */
section{margin-top:78px}
.sh{display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap;margin-bottom:26px}
h2{margin:0;font-size:clamp(40px,7vw,86px);line-height:.88;letter-spacing:-.055em;font-weight:800}
h2 em{font-family:var(--serif);font-weight:400;color:var(--pap);letter-spacing:-.02em}
.sh p{margin:0;max-width:320px;color:var(--mute);font-size:14px;line-height:1.5}
/* route */
.rail{display:flex;gap:16px;overflow-x:auto;padding:10px 4px 26px;scroll-snap-type:x mandatory}
.stop{flex:0 0 190px;scroll-snap-align:start;border:2px solid var(--ink);border-radius:999px 999px 24px 24px;padding:70px 20px 26px;min-height:290px;color:#1b1a17;box-shadow:4px 4px 0 #1b1a1766;text-align:center;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px}
.stop:nth-child(4n+1){background:var(--sun)}.stop:nth-child(4n+2){background:var(--pink)}.stop:nth-child(4n+3){background:var(--lime)}.stop:nth-child(4n){background:var(--sea)}
.stop:nth-child(even){margin-top:34px}
.stop .n{font:italic 64px/1 var(--serif)}.stop h3{margin:0;font-size:21px;letter-spacing:-.03em;line-height:1}.stop p{margin:0;font-size:12px;font-weight:600;opacity:.75}
.stop.has-photo{color:#fffaf2;background-color:#6b6258}
.stop.has-photo p{opacity:.9;text-shadow:0 1px 8px rgba(0,0,0,.35)}
.stop.has-photo h3,.stop.has-photo .n{text-shadow:0 1px 10px rgba(0,0,0,.35)}
/* days */
.mason{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;align-items:start}
.mason .day{margin:0}
.day{break-inside:avoid;margin:0 0 18px;border:2px solid var(--ink);border-radius:28px;padding:18px 22px 20px;color:#1b1a17;box-shadow:4px 4px 0 #1b1a1766;position:relative;transition:transform .2s}
.day:hover{transform:rotate(-.8deg) translateY(-3px)}
.day.cultura,.day.natura,.day.mare,.day.citta,.day.trasferimento,.day.animali,.day.avventura,.day.none{background:var(--card);color:var(--ink)}
.dn{display:flex;align-items:baseline;gap:10px;margin:0}
.dn b{font-size:54px;line-height:.8;letter-spacing:-.07em;font-weight:800;-webkit-text-stroke:2px currentColor;color:transparent}
.dn span{font:600 12px var(--sans);text-transform:uppercase;letter-spacing:.1em}
.day-count{position:absolute;top:14px;right:16px;min-width:30px;height:30px;padding:0 6px;border-radius:999px;border:2px solid currentColor;display:inline-flex;align-items:center;justify-content:center;font:800 12px var(--sans);line-height:1;background:rgba(255,250,240,.35)}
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
.mapcard{background:var(--sea);border:2px solid var(--ink);border-radius:32px;box-shadow:5px 5px 0 #1b1a1766;overflow:hidden;position:relative;color:#1b1a17}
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
.big{background:var(--pap);color:#1b1a17;border:2px solid var(--ink);border-radius:36px;padding:clamp(24px,4vw,44px);box-shadow:5px 5px 0 #1b1a1766;display:flex;flex-direction:column;justify-content:space-between;gap:30px;transform:rotate(-1deg)}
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
.xcard{border:2px solid var(--ink);border-radius:28px;background:var(--card);color:var(--ink);box-shadow:4px 4px 0 #1b1a1766;padding:24px}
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
.xquote{margin:26px 0 0;border:2px solid var(--ink);border-radius:28px;background:var(--lime);color:#1b1a17;box-shadow:4px 4px 0 #1b1a1766;padding:24px 26px;max-width:760px;transform:rotate(-.6deg)}
.xquote .xlbl{font:600 10.5px var(--sans);text-transform:uppercase;letter-spacing:.12em;opacity:.65}
.xquote p{font-family:var(--serif);font-size:clamp(20px,2.3vw,28px);line-height:1.2;margin:10px 0 0}
/* volo & note */
.vfly{display:flex;gap:18px;align-items:stretch;margin-top:26px}
.vfly .tk{flex:1 1 0;min-width:0;border:2px solid var(--ink);border-radius:26px;background:var(--sun);color:#1b1a17;box-shadow:var(--tk-shadow);display:flex;flex-direction:column;overflow:hidden}
.vfly .tk:nth-child(4n+2){background:var(--sea)}.vfly .tk:nth-child(4n+3){background:var(--lime)}.vfly .tk:nth-child(4n+4){background:var(--pink)}
.vfly .tk .top{padding:22px 24px 18px}
.vfly .tk .tag{font:600 10.5px var(--sans);text-transform:uppercase;letter-spacing:.1em;opacity:.7}
.vfly .tk .date{font:800 clamp(38px,5vw,58px)/1 var(--sans);letter-spacing:-.05em;margin:14px 0 8px}
.vfly .tk .route{font:400 21px/1.15 var(--serif)}
.vfly .tk .arr{margin:8px 0 0;font-size:12.5px;opacity:.75}
.vfly .tk .perf{border-top:2px dashed color-mix(in srgb,#1b1a17 45%,transparent);margin:0 18px}
.vfly .tk .bot{padding:16px 24px 20px;display:grid;gap:8px;margin-top:auto}
.vfly .tk .kv{display:flex;justify-content:space-between;gap:12px;font-size:13px;padding-bottom:8px;border-bottom:1px solid color-mix(in srgb,#1b1a17 18%,transparent)}
.vfly .tk .kv:last-child{border:0;padding:0}
.vfly .tk .kv span{font:600 10px var(--sans);text-transform:uppercase;letter-spacing:.1em;opacity:.65}
.vfly .tk .kv b{font-weight:700;text-align:right}
.nlist{list-style:none;margin:0;padding:0;display:grid;gap:14px}
.nlist>li{display:grid;grid-template-columns:54px 1fr;gap:14px;border:2px solid var(--ink);border-radius:24px;background:var(--card);color:var(--ink);box-shadow:var(--tk-shadow);padding:18px 22px}
.nlist>li>i{flex:none;width:44px;height:44px;border-radius:50%;border:2px solid var(--ink);display:grid;place-items:center;font:800 15px var(--sans);background:var(--sun);color:#1b1a17}
.nlist>li:nth-child(4n+2)>i{background:var(--pink)}.nlist>li:nth-child(4n+3)>i{background:var(--lime)}.nlist>li:nth-child(4n+4)>i{background:var(--sea)}
.nlist h3{font:400 26px/1.1 var(--serif);margin:0 0 10px;letter-spacing:-.01em}
.nlist ul{list-style:none;margin:0;padding:0;display:grid;gap:7px;font-size:13.5px;line-height:1.45}
.nlist ul li{display:flex;gap:10px;align-items:flex-start}
.nlist ul li:before{content:'';flex:0 0 auto;width:7px;height:7px;margin-top:7px;border-radius:50%;background:var(--pap)}
@media(max-width:820px){.vfly{flex-direction:column}.vfly .tk{flex:0 0 auto;width:100%}}
footer{margin-top:90px;text-align:center}
footer .t{font-size:clamp(50px,13vw,190px);font-weight:800;letter-spacing:-.07em;line-height:.85}
footer .t em{font-family:var(--serif);font-weight:400;color:var(--pap)}
footer p{color:var(--mute);font-size:12px;letter-spacing:.12em;text-transform:uppercase;margin-top:16px}
@media(max-width:1100px){.mason{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:820px){
.hero,.mapbox,.bud,.xgrid,.mason{grid-template-columns:1fr}.art{width:min(86%,320px)}.badge{left:-14px;width:100px}
.marq{margin:36px -20px 0}section{margin-top:60px}.stop{flex-basis:165px}.big{transform:none}.xquote{transform:none}
}
@media print{body{background:#fff}.marq,.badge,.sticker{display:none!important}.day,.xcard,.xquote{box-shadow:none}.mason{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>
</head>
<body>
<div class="wrap">
 <nav class="top"><div class="logo">{{BRAND_LOGO}}</div></nav>

 <header class="hero" id="home">
  <div>
   <span class="kicker">{{FUN_KICKER}}</span>
   <h1>{{FUN_TITLE}}</h1>
   {{FUN_LEAD}}
   <div class="chips">
    <div class="chip"><b>{{FUN_DATE_RANGE}}</b><small>Le date del viaggio</small></div>
    <div class="chip"><b>{{FUN_DURATION}}</b><small>Tra cultura e natura</small></div>
    <div class="chip"><b>{{FUN_COUNTRIES}}</b><small>Le tappe del viaggio</small></div>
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
 {{FUN_VOLO_SECTION}}
 {{FUN_NOTE_SECTION}}

 <footer><div class="t">{{BRAND_FOOTER_TITLE}}</div><p>{{FUN_FOOTER_LINE}}</p></footer>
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
  .classic-h { font-family: 'Fraunces', serif; font-size: 30px; font-weight: 600; margin: 0 0 6px; color: var(--ink); }
  .classic-sub { font-size: 13.5px; color: var(--muted); margin: 0; }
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
  .vfly{display:flex;gap:16px;align-items:stretch;margin-top:28px;justify-content:center}
  .vfly .tk{flex:1 1 0;min-width:0;background:#fff;border:1px solid var(--rule);border-radius:12px;box-shadow:0 8px 22px rgba(34,48,59,.06);display:flex;flex-direction:column}
  .vfly .tk .top{padding:20px 22px 16px}
  .vfly .tk .tag{font-family:'IBM Plex Mono',monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--gold)}
  .vfly .tk .date{font-family:'Fraunces',serif;font-weight:600;font-size:clamp(34px,4vw,48px);line-height:1;margin:14px 0 8px;color:var(--ink)}
  .vfly .tk .route{font-family:'Fraunces',serif;font-weight:500;font-size:18px}
  .vfly .tk .arr{margin:8px 0 0;font-size:12.5px;color:var(--muted)}
  .vfly .tk .perf{border-top:1px dashed var(--gold);margin:0 18px}
  .vfly .tk .bot{padding:14px 22px 18px;display:grid;gap:8px;margin-top:auto}
  .vfly .tk .kv{display:flex;justify-content:space-between;gap:12px;font-size:13px;padding-bottom:8px;border-bottom:1px solid #F1EFE6}
  .vfly .tk .kv:last-child{border:0;padding:0}
  .vfly .tk .kv span{font-family:'IBM Plex Mono',monospace;font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
  .vfly .tk .kv b{font-weight:500;text-align:right}
  .cnlist{list-style:none;margin:0;padding:0}
  .cnlist>li{display:grid;grid-template-columns:44px 1fr;gap:14px;padding:20px 0;border-top:1px solid var(--rule)}
  .cnlist>li:last-child{border-bottom:1px solid var(--rule)}
  .cnlist>li>i{font-family:'IBM Plex Mono',monospace;font-size:11px;color:var(--gold);padding-top:6px}
  .cnlist h3{font-family:'Fraunces',serif;font-weight:600;font-size:19px;margin:0 0 10px;color:var(--ink)}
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
    .vfly { flex-direction: column; }
    .vfly .tk { flex: 0 0 auto; width: 100%; }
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
      {{CLASSIC_VOLO_SECTION}}
      <p class="section-label">Programma</p>
      <div class="timeline">
        {{DAYS}}
      </div>
      {{CLASSIC_NOTE_SECTION}}
      {{CLASSIC_COSTS_SECTION}}
      {{MAP}}
      <footer><p>{{TITLE}} — documento di viaggio</p></footer>
    </div>
  </div>
</body>
</html>`;

export const RED = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{{BRAND_NAME}} — {{TITLE}}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=Dela+Gothic+One&display=swap" rel="stylesheet">
<style>
:root{--red:#ff1a0a;--cream:#f7f5ee;--dark:#1f1f1f;--ink:#141414;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
*,*:before,*:after{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;font-family:Archivo,"Helvetica Neue",Arial,sans-serif;font-stretch:100%;color:var(--ink);background:#d3dbd6;text-transform:uppercase;letter-spacing:.01em;overflow-x:hidden}
.bg{position:fixed;inset:0;z-index:-1;background:radial-gradient(ellipse at 15% 52%,#fffc 0,#fff0 30%),radial-gradient(ellipse at 85% 46%,#fff9 0,#fff0 28%),linear-gradient(#bcd6d9 0,#dde8e6 28%,#aab9b6 36%,#cfd6cf 52%,#e6d5bb 68%,#d3b48a 100%)}
h1,h2,h3,.d,.fig,.row,.bl b,.fb b,.facts{font-family:'Dela Gothic One','Archivo Black',Archivo,Impact,sans-serif;font-stretch:100%;font-weight:400}
h1,h2,h3{margin:0;line-height:.98;letter-spacing:0}
h2{font-size:clamp(26px,4vw,42px);color:var(--red)}
a{color:inherit;text-decoration:none}
.panel{background:var(--cream);border-radius:0;max-width:1040px;margin:0 auto;padding:clamp(22px,4vw,44px);position:relative}
.panel+.panel:not(.dark):not(.foot){border-top:1px solid #e3dfd3}
.hero{border-radius:4px 4px 0 0}.foot{border-radius:0 0 4px 4px}
.sm{font-size:12px;line-height:1.55;letter-spacing:.02em}
.wrapall{padding:clamp(12px,3vw,34px) clamp(10px,3vw,24px) 40px}
/* hero */
.hero{text-align:center;overflow:hidden;padding-bottom:clamp(30px,5vw,56px)}
.hero h1{color:var(--red);font-size:clamp(26px,6.6vw,70px);margin:clamp(40px,7vw,80px) auto 0;position:relative;z-index:2;line-height:.9}
.win{position:relative;width:min(66%,320px);margin:-4px auto 0}
.shot{position:absolute;z-index:1;left:18.3%;top:12.7%;width:63.4%;height:74.6%;border-radius:46%/28.5%;overflow:hidden;background:repeating-linear-gradient(135deg,#d7dad6 0 14px,#cfd3ce 14px 28px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#7d837c;font-size:10px;letter-spacing:.14em;text-align:center;padding:0 16%}
.shot img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.shot svg{width:34px;filter:none;position:static}
.win:before{content:"";position:absolute;inset:-12% -190% -4%;background:radial-gradient(closest-side,#e3e5de 0,#ecebe3aa 45%,#f7f5ee00 100%);filter:blur(10px);z-index:0}
.win>svg{position:relative;z-index:2;display:block;width:100%;pointer-events:auto;filter:drop-shadow(0 18px 24px #0003);touch-action:none;user-select:none;-webkit-user-select:none}
#hero-shade{cursor:grab}
#hero-shade.dragging{cursor:grabbing}
.brand{font-family:'Dela Gothic One','Archivo Black',Archivo,Impact,sans-serif;font-size:clamp(12px,1.6vw,15px);letter-spacing:.14em;text-align:center}
.hl{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,5vw,60px);text-align:left;margin-top:clamp(28px,5vw,52px);align-items:start}
.lab{display:block;font-size:10.5px;color:var(--red);letter-spacing:.14em;margin-bottom:12px}
.dl ol{list-style:none;margin:0;padding:0}
.dl li{display:flex;gap:16px;align-items:baseline;padding:12px 0;border-top:1px solid #e3dfd3;font-size:12.5px}
.dl li:last-child{border-bottom:1px solid #e3dfd3}
.dl li i{font-style:normal;color:var(--red);font-size:11px;min-width:22px}
.dl li span{margin-left:auto;font-size:10.5px;color:#777}
.hero .sm{max-width:410px;margin:clamp(20px,4vw,42px) auto 0;font-size:12.5px}
.dark .dl{margin-top:clamp(28px,5vw,56px)}.dark .dl li{border-color:#3b3b3b}.dark .dl li span{color:#a9a9a9}
.facts{margin-top:18px;font-size:11px;color:var(--red)}
/* cards */
.cur{display:grid;grid-template-columns:1.2fr .8fr;gap:24px;align-items:start}
.cur .sm{max-width:300px;margin:0 0 18px}
.see{display:inline-flex;align-items:center;gap:22px;border:1px solid var(--red);border-radius:99px;padding:6px 6px 6px 22px;font-size:11px}
.ar{width:36px;height:36px;border-radius:50%;background:var(--red);color:#fff;display:grid;place-items:center;flex:none;font:700 15px Arial,sans-serif;border:0;cursor:pointer}
.ar svg{width:16px;height:16px;display:block}
.red-scroll-btns{display:flex;gap:8px;margin-top:10px}
.rail{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;margin-top:clamp(30px,5vw,60px);padding-bottom:6px;scrollbar-width:none}
.rail::-webkit-scrollbar{display:none}
.it{flex:0 0 clamp(172px,22vw,204px);scroll-snap-align:start}
.ph{position:relative;aspect-ratio:.82;border-radius:24px;overflow:hidden;color:#fff;font-size:12px}
.slot{position:absolute;inset:0;background:repeating-linear-gradient(135deg,#a9afa9 0 14px,#a1a7a1 14px 28px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#f3f2ec;font-size:9.5px;letter-spacing:.14em;text-align:center;line-height:1.5}
.slot svg{width:30px;height:auto}.slot img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ph:after{content:"";position:absolute;inset:0;background:linear-gradient(#0006,#0000 30%,#0000 65%,#0007)}
.ph.noimg{background:var(--red)}
.ph.noimg:after{display:none}
.slot.noimg{background:var(--red);color:#fff}
.date-big{display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;position:absolute;inset:0;padding:18px 18px 20px}
.date-day{font-family:'Dela Gothic One','Archivo Black',Archivo,Impact,sans-serif;font-size:clamp(52px,7vw,72px);line-height:.85;color:#fff;letter-spacing:-.02em}
.date-month{font-family:'Dela Gothic One','Archivo Black',Archivo,Impact,sans-serif;font-size:16px;line-height:1;color:#fff;margin-top:8px;letter-spacing:.06em;text-transform:uppercase}
.ph>span{position:absolute;left:14px;z-index:1;font-size:12px}.ph .t{top:14px}.ph .p{bottom:14px}
.it p{margin:14px 6px 0;font-size:12px;line-height:1.45}
.dots{display:flex;align-items:center;justify-content:space-between;margin-top:14px}
.dots i{display:inline-block;height:3px;width:34px;background:#d8d5cc;margin-right:4px}.dots i:first-child{background:var(--red);width:40px}
/* dark steps */
.dark{background:var(--dark);color:#fff;display:grid;grid-template-columns:1fr 1.05fr;gap:28px}
.dark h2{color:#fff;font-size:clamp(26px,4vw,42px)}.dark .sm{margin-top:28px;font-size:11px;letter-spacing:.08em}
.stack{background:var(--cream);border-radius:20px;color:var(--ink);overflow:hidden;box-shadow:0 0 0 5px #f7f5ee}
.red{background:var(--red);color:#fff;border-radius:16px;margin:0;padding:16px 16px 0;position:relative}
.red h3{font-size:12px;line-height:1;display:flex;align-items:center;gap:12px}.red h3 .ar{background:#fff;color:var(--red);width:32px;height:32px}
.red p{margin:10px 0 0 44px;font-size:10.5px;line-height:1.4;text-transform:uppercase}
.red svg{display:block;width:100%;margin-top:6px}
.red-map{border-radius:14px;overflow:hidden;background:#d93a2a}
.red-map svg{display:block;width:100%;height:auto;margin-top:0}
.row{display:flex;align-items:center;gap:14px;padding:20px 16px;font-size:12px;line-height:1;border-top:1px solid #e6e2d8}
.row .ar{width:32px;height:32px;font-size:13px}
/* days */
.days{display:grid;grid-template-columns:1fr 1fr;gap:clamp(20px,4vw,50px);align-items:start;overflow:visible}
.days .sm{margin:22px 0 28px;max-width:330px}
details{background:#fbfaf6;border-radius:12px;margin-bottom:10px;box-shadow:0 1px 8px #0000000d;border:1px solid transparent}
details[open]{border-color:var(--red)}
summary{list-style:none;cursor:pointer;padding:16px 18px;display:flex;align-items:center;gap:14px;font-size:12px;line-height:1.3}
summary::-webkit-details-marker{display:none}
summary b{font-weight:500;flex:1}summary .d{font-size:12px;min-width:46px}
summary:after{content:"+";color:var(--red);font:700 18px Arial,sans-serif}
details[open] summary:after{content:"–"}
details[open] summary{color:var(--red)}
details ul{margin:0;padding:0 18px 18px 78px;list-style:none;text-transform:none;font-size:13.5px;line-height:1.5;letter-spacing:0}
details li{padding:5px 0 5px 14px;position:relative;color:#333}
details li:before{content:"";position:absolute;left:0;top:14px;width:6px;height:6px;border-radius:50%;background:var(--red)}
.cat{padding:0 18px 16px 78px;font-size:10px;color:var(--red);letter-spacing:.1em}
.big{position:sticky;top:24px;aspect-ratio:.78;border-radius:22px;overflow:hidden}
.big-slide{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .35s ease}
.big-slide.active{opacity:1}
.seg{position:absolute;left:18px;right:18px;bottom:16px;display:flex;gap:4px;z-index:3;flex-wrap:wrap}
.seg i{width:22px;height:3px;background:#fff9;border-radius:2px;cursor:pointer}
.seg i.on{background:var(--red);width:30px}
.big-nav{position:absolute;top:50%;transform:translateY(-50%);width:40px;height:40px;border-radius:50%;border:0;background:rgba(247,245,238,.92);color:var(--red);font:700 16px Arial,sans-serif;cursor:pointer;z-index:3;display:grid;place-items:center;box-shadow:0 2px 10px #0002}
.big-nav svg{width:18px;height:18px;display:block}
.big-nav.prev{left:14px}.big-nav.next{right:14px}
.big-nav:hover{background:#fff}
/* budget */
.bud{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,4vw,50px);align-items:center}
.fig{font-size:clamp(38px,6.6vw,72px);line-height:.95;margin:26px 0 14px;color:var(--ink)}
.bud .sm{max-width:320px}
.bl{display:grid;gap:10px}
.bl div{background:#fbfaf6;border-radius:12px;padding:20px 18px;display:flex;justify-content:space-between;gap:12px;font-size:12px;align-items:baseline;box-shadow:0 1px 8px #0000000d}
.bl b{font-size:12px;text-align:right}
.note{font-size:10.5px;color:#555;margin:26px 0 0;max-width:600px;line-height:1.6;text-transform:none}
/* footer */
.foot{background:var(--dark);color:#fff;padding:clamp(26px,4vw,44px);margin-bottom:0}
.foot{padding:clamp(34px,6vw,70px) clamp(26px,4vw,44px)}.fbrand{font-family:'Dela Gothic One','Archivo Black',Archivo,Impact,sans-serif;color:var(--red);font-size:clamp(14px,1.8vw,18px);margin-bottom:clamp(22px,4vw,40px)}.foot h2{color:#fff;font-size:clamp(24px,5.4vw,56px);line-height:.98}.foot h2 em{font-style:normal;color:var(--red)}
.fr{display:flex;justify-content:space-between;align-items:end;gap:20px;flex-wrap:wrap}
.go{background:#fff;color:var(--ink);border-radius:99px;display:inline-flex;align-items:center;gap:20px;padding:7px 7px 7px 22px;font-size:12px;border:1px solid var(--red)}
.go .ar{background:#fff;color:var(--red);border:1px solid var(--red)}
.fb{display:flex;justify-content:space-between;align-items:end;margin-top:clamp(40px,7vw,80px);gap:14px;flex-wrap:wrap}
.fb b{color:var(--red);font-size:clamp(18px,2.6vw,26px)}
.fb .l{display:flex;gap:18px;font-size:11px}.cp{font-size:10px;margin-top:30px}
/* extras */
.rxgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-top:24px}
.rxcard{background:#fbfaf6;border-radius:12px;padding:20px 18px;box-shadow:0 1px 8px #0000000d;border:1px solid #ece7db}
.rxcard h3{font-size:12px;color:var(--red);margin:0 0 14px;line-height:1.2}
.rxlist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.rxlist li{font-size:12px;line-height:1.5;text-transform:none;letter-spacing:0;display:flex;gap:10px;align-items:flex-start}
.rxlist .dot{width:6px;height:6px;border-radius:50%;background:var(--red);flex:none;margin-top:6px}
.rxlist .chk{width:14px;height:14px;border:1.5px solid #cfc8b8;border-radius:3px;flex:none;margin-top:1px}
.rxlist .chk.done{background:var(--red);border-color:var(--red)}
.rxflights{display:flex;flex-direction:column;gap:12px}
.rxflight{padding:10px 0;border-top:1px solid #ece7db}.rxflight:first-child{border-top:0;padding-top:0}
.rxflight-meta{font-size:10px;color:#777;margin-bottom:6px;letter-spacing:.06em}
.rxflight-route{display:flex;align-items:center;gap:10px;font-size:12px;flex-wrap:wrap}
.rxflight-route strong{font-size:13px}.rxflight-route em{font-style:normal;color:#777;margin-left:6px;font-size:11px}
.rxarrow{color:var(--red);font-weight:700}
@media(max-width:800px){.hl{grid-template-columns:1fr}nav .c{display:none}nav{grid-template-columns:1fr 1fr}.cur,.dark,.days,.bud{grid-template-columns:1fr}.big{position:relative;top:0;order:-1;aspect-ratio:1.2}.win{width:62%}details ul,.cat{padding-left:18px}.pill{padding:14px 22px}.cur .sm{max-width:none}}
</style>
</head>
<body id="top">
<div class="bg"></div>
<div class="wrapall">

<header class="panel hero">
  <div class="brand">{{BRAND_UPPER}}</div>
 <h1>{{RED_TITLE}}</h1>
 <div class="win" id="hero-win">
  <div class="shot">{{RED_COVER_SHOT}}</div>
  <svg viewBox="0 0 240 330" aria-hidden="true" id="hero-win-svg">
   <defs>
    <linearGradient id="wb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1eee6"/><stop offset="1" stop-color="#cfc9ba"/></linearGradient>
    <clipPath id="win-inner"><path d="M114 42H126A70 70 0 0 1 196 112V218A70 70 0 0 1 126 288H114A70 70 0 0 1 44 218V112A70 70 0 0 1 114 42Z"/></clipPath>
    <linearGradient id="shade-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0eee8"/><stop offset="55%" stop-color="#dbd7cd"/><stop offset="100%" stop-color="#ccc7bc"/></linearGradient>
   </defs>
   <path fill-rule="evenodd" fill="url(#wb)" d="M112 4H128A104 104 0 0 1 232 108V222A104 104 0 0 1 128 326H112A104 104 0 0 1 8 222V108A104 104 0 0 1 112 4ZM114 42H126A70 70 0 0 1 196 112V218A70 70 0 0 1 126 288H114A70 70 0 0 1 44 218V112A70 70 0 0 1 114 42Z"/>
   <path fill-rule="evenodd" fill="#d9d4c6" stroke="#b9b3a3" stroke-width="2" d="M114 26H126A86 86 0 0 1 212 112V218A86 86 0 0 1 126 304H114A86 86 0 0 1 28 218V112A86 86 0 0 1 114 26ZM114 42H126A70 70 0 0 1 196 112V218A70 70 0 0 1 126 288H114A70 70 0 0 1 44 218V112A70 70 0 0 1 114 42Z"/>
   <path d="M114 42H126A70 70 0 0 1 196 112V218A70 70 0 0 1 126 288H114A70 70 0 0 1 44 218V112A70 70 0 0 1 114 42Z" fill="none" stroke="#0002" stroke-width="3"/>
   <g clip-path="url(#win-inner)">
    <g id="hero-shade" style="cursor:grab">
     <rect x="42" y="40" width="156" height="252" rx="0" fill="url(#shade-g)"/>
     <line x1="44" y1="90" x2="196" y2="90" stroke="#b9b3a3" stroke-width="1" opacity=".6"/>
     <line x1="44" y1="140" x2="196" y2="140" stroke="#b9b3a3" stroke-width="1" opacity=".45"/>
     <line x1="44" y1="190" x2="196" y2="190" stroke="#b9b3a3" stroke-width="1" opacity=".35"/>
     <line x1="44" y1="240" x2="196" y2="240" stroke="#b9b3a3" stroke-width="1" opacity=".25"/>
     <rect x="98" y="276" width="44" height="8" rx="4" fill="#b8b3a6" stroke="#a9a49a" stroke-width="1"/>
    </g>
   </g>
  </svg>
 </div>
 {{RED_LEAD}}
 <div class="facts" id="facts">{{RED_FACTS}}</div>
</header>

{{RED_ROUTE_CARDS_SECTION}}

{{RED_DAYS_SECTION}}

{{RED_ROUTE_SECTION}}

{{RED_BUDGET_SECTION}}

{{RED_EXTRAS_SECTION}}

<footer class="panel foot">
 <div class="fbrand">{{BRAND_UPPER}}</div>
 <h2>{{RED_FOOTER_TITLE}}</h2>
</footer>
</div>

<script>
(function(){
  var rail=document.getElementById('rail');
  function go(dir){ if(rail) rail.scrollBy({left:dir*240,behavior:'smooth'}); }
  var nx=document.getElementById('nx'); if(nx) nx.onclick=function(){go(1);};
  var nx2=document.getElementById('nx2'); if(nx2) nx2.onclick=function(){go(1);};
  var prev=document.getElementById('nx-prev'); if(prev) prev.onclick=function(){go(-1);};
  function updateBtns(){
    var wrap=document.querySelector('.red-scroll-btns');
    if(!wrap||!rail) return;
    var needs=rail.scrollWidth > rail.clientWidth + 8;
    wrap.style.display = needs ? 'flex' : 'none';
  }
  updateBtns();
  window.addEventListener('resize', updateBtns);
  if(rail && 'ResizeObserver' in window) new ResizeObserver(updateBtns).observe(rail);

  // Finestrino testata: apri/chiudi trascinando (alto/basso come in aereo)
  (function(){
    var svg=document.getElementById('hero-win-svg');
    var shade=document.getElementById('hero-shade');
    if(!svg||!shade) return;
    var travel=252; // corsa in unità SVG (altezza apertura)
    var MAX_OPEN=0.89; // lascia sempre almeno il 10% dell'oscurante abbassato
    var open=0, startY=0, startOpen=0, dragging=false;
    function apply(v, animate, duration){
      open=Math.max(0,Math.min(MAX_OPEN,v));
      var y = -(open * travel);
      var ms = duration || 0.28;
      shade.style.transition = animate ? 'transform ' + ms + 's ease' : 'none';
      shade.style.transform = 'translateY(' + y + 'px)';
    }
    // All'apertura della pagina il finestrino parte chiuso e poi si apre da solo.
    apply(0, false);
    window.setTimeout(function(){ apply(MAX_OPEN, true, 1.1); }, 450);
    function getY(e){
      var pt = svg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      var ctm = svg.getScreenCTM();
      if(!ctm) return e.clientY;
      return pt.matrixTransform(ctm.inverse()).y;
    }
    function onDown(e){
      dragging=true; startY=getY(e); startOpen=open;
      shade.classList.add('dragging');
      if(svg.setPointerCapture) try{svg.setPointerCapture(e.pointerId);}catch(_){}
      e.preventDefault();
    }
    function onMove(e){
      if(!dragging) return;
      var dy=getY(e)-startY;
      // trascina verso il basso = chiudi, verso l'alto = apri
      apply(startOpen + (-dy/travel)*1.1, false);
    }
    function onUp(){
      if(!dragging) return;
      dragging=false; shade.classList.remove('dragging');
      var target = open > 0.45 ? MAX_OPEN : 0;
      apply(target, true);
    }
    svg.addEventListener('pointerdown', onDown);
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerup', onUp);
    svg.addEventListener('pointercancel', onUp);
  })();

  // Gallery giorno per giorno
  var slides=[].slice.call(document.querySelectorAll('.big-slide'));
  var segs=[].slice.call(document.querySelectorAll('#big-seg i'));
  var cur=0;
  function show(i){
    if(!slides.length) return;
    cur=(i+slides.length)%slides.length;
    slides.forEach(function(s,idx){ s.classList.toggle('active', idx===cur); });
    segs.forEach(function(s,idx){ s.classList.toggle('on', idx===cur); });
  }
  var bprev=document.getElementById('big-prev');
  var bnext=document.getElementById('big-next');
  if(bprev) bprev.onclick=function(){ show(cur-1); };
  if(bnext) bnext.onclick=function(){ show(cur+1); };
  segs.forEach(function(s){ s.onclick=function(){ var i=parseInt(s.getAttribute('data-idx')||'0',10); show(i); }; });
})();
</script>
</body>
</html>
`;

export const INDACO = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{{BRAND_NAME}} — {{TITLE}}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300..500&family=Gloock&family=DM+Sans:wght@400;500;700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{--green:#1b2a52;--green2:#26386b;--sage:#cfd6ee;--sand:#f3ece2;--cream:#fcf8f2;--sun:#f4a261;--gold:#b4541a;--ink:#161a2b;--mute:#666b82;--line:#e6dfd3;
--serif:'Fraunces',Georgia,serif;--sans:'DM Sans',system-ui,sans-serif;--mono:'DM Mono',ui-monospace,monospace;
box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
*,*:before,*:after{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--sage);color:var(--ink);font-family:var(--sans);line-height:1.55;overflow-x:hidden}
.page{max-width:1120px;margin:0 auto;padding:clamp(10px,2.5vw,30px) clamp(8px,2.5vw,24px) 40px}
.shell{background:var(--cream);border-radius:clamp(22px,4vw,44px);overflow:hidden;overflow:clip}
h1,h2,h3{font-family:var(--serif);font-variation-settings:"opsz" 144,"SOFT" 50;font-weight:350;margin:0;letter-spacing:-.025em;line-height:1}
h2{font-size:clamp(34px,5.4vw,64px)}h2 i,h1 i{font-style:italic;font-weight:300;color:var(--gold)}
.mono{font-family:var(--mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--mute)}
.band{padding:clamp(34px,6vw,76px) clamp(20px,5vw,64px);position:relative}
.band+.band{border-top:1px solid var(--line)}
.ph-slot,.slot{background:repeating-linear-gradient(135deg,var(--c1) 0 12px,var(--c2) 12px 24px);color:var(--green);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font:500 9.5px var(--mono);letter-spacing:.1em;text-transform:uppercase;text-align:center;line-height:1.5;overflow:hidden;position:relative}
.slot{position:absolute;inset:0}
.slot svg,.ph-slot svg{width:26px;opacity:.7}
.slot img,.ph-slot img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
/* hero */
.hero{text-align:center;padding-top:clamp(28px,4vw,46px);padding-bottom:clamp(40px,6vw,70px);background:radial-gradient(ellipse 70% 50% at 50% 100%,#f4a26122,#0000)}
.brand{font:italic 400 clamp(17px,2vw,22px) var(--serif);display:inline-flex;align-items:center;gap:10px}
.brand:before,.brand:after{content:"";width:34px;height:1px;background:var(--ink);opacity:.4}
.hero h1,.foot h2{font-family:'Gloock',Georgia,serif;font-weight:400;font-variation-settings:normal;letter-spacing:-.02em}
.hero h1 i,.foot h2 i{font-family:var(--serif);font-weight:300;font-variation-settings:"opsz" 144,"SOFT" 100}
.hero h1{font-size:clamp(40px,9vw,116px);margin:clamp(30px,5vw,56px) 0 0;line-height:.92}
.hero h1 i{display:inline-block;margin-right:.08em}
.collage{display:flex;justify-content:center;align-items:flex-end;gap:clamp(10px,2.4vw,28px);margin-top:clamp(26px,4vw,48px);position:relative}
.collage:before{content:"";position:absolute;left:50%;bottom:6%;width:clamp(200px,36vw,420px);aspect-ratio:1;border-radius:50%;background:var(--sun);transform:translateX(-50%);z-index:0}
.collage>div{position:relative;z-index:1}
.arch{width:clamp(170px,27vw,300px);aspect-ratio:.7;border-radius:999px 999px 26px 26px;--c1:#c3cbea;--c2:#b8c1e3}
.circ{width:clamp(84px,15vw,170px);aspect-ratio:1;border-radius:50%;margin-bottom:-6%;--c1:#fbd3ae;--c2:#f7c796}
.pill{width:clamp(76px,12vw,140px);aspect-ratio:.52;border-radius:999px;margin-bottom:10%;--c1:#dde1f2;--c2:#d1d7ee}
.facts{display:inline-flex;flex-wrap:wrap;justify-content:center;gap:8px 22px;margin-top:18px}
.facts span{display:inline-flex;align-items:center;gap:8px}.facts span:before{content:"";width:6px;height:6px;border-radius:50%;background:var(--sun)}
/* tappe */
.head{display:flex;justify-content:space-between;align-items:end;gap:24px;flex-wrap:wrap}
.head p{max-width:300px;margin:0 0 6px;color:var(--mute);font-size:14.5px}
.rail{display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;margin-top:clamp(28px,5vw,50px);scrollbar-width:none;padding-bottom:4px}
.rail::-webkit-scrollbar{display:none}
.it{flex:0 0 clamp(190px,24vw,240px);scroll-snap-align:start}
.it .ph{position:relative;aspect-ratio:.8;border-radius:24px;overflow:hidden}
.it:nth-child(4n+1) .ph{--c1:#f9d5b4;--c2:#f4c9a2}.it:nth-child(4n+2) .ph{--c1:#c4cbea;--c2:#b8c1e3}.it:nth-child(4n+3) .ph{--c1:#cfdcea;--c2:#c0d1e4}.it:nth-child(4n+4) .ph{--c1:#f7cfa8;--c2:#f2c395}
.it .mono{display:block;margin:16px 0 6px;color:var(--gold)}
.it h3{font-size:24px}.it p{margin:8px 0 0;font-size:13.5px;color:var(--mute);line-height:1.5}
.nav{display:flex;align-items:center;justify-content:space-between;margin-top:22px}
.bars{display:flex;align-items:center;gap:5px;max-width:calc(100% - 120px);overflow-x:auto;scrollbar-width:none;padding:4px 0}.bars::-webkit-scrollbar{display:none}
.bars i{flex:none;display:inline-block;width:26px;height:3px;border-radius:2px;background:var(--line);cursor:pointer;transition:.2s}.bars i.on{background:var(--green);width:40px}
.ar{width:46px;height:46px;border-radius:50%;background:var(--green);color:var(--cream);border:0;font:500 17px var(--sans);display:grid;place-items:center;cursor:pointer;flex:none;transition:.2s}
.ar:hover{background:var(--sun);color:var(--green)}
.ar svg{width:18px;height:18px;display:block}
/* rotta */
.rotta{background:var(--green);color:var(--cream);display:grid;grid-template-columns:1fr 1.05fr;gap:clamp(26px,5vw,64px);border-top:0!important}
.rotta h2{color:var(--cream)}.rotta h2 i{color:var(--sun)}.rotta .mono{color:#cfd6ee}
.dl{margin-top:clamp(26px,4vw,48px)}
.dl ol{list-style:none;margin:12px 0 0;padding:0}
.dl li{display:flex;align-items:baseline;gap:16px;padding:15px 0;border-top:1px solid #ffffff26;font:350 22px var(--serif)}
.dl li:last-child{border-bottom:1px solid #ffffff26}
.dl li i{font:500 11px var(--mono);color:var(--sun);font-style:normal;min-width:24px}
.dl li span{margin-left:auto;font:400 10.5px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:#cfd6ee}
.stack{display:grid;gap:12px;align-content:start}
.mapcard{background:var(--sun);color:var(--green);border-radius:28px;padding:18px;display:flex;align-items:center;justify-content:center}
.mapcard #map{width:100%;border-radius:12px;overflow:hidden}
.mapcard svg{display:block;width:100%;height:auto;border-radius:12px}
.row{display:flex;align-items:center;gap:14px;background:#ffffff12;border:1px solid #ffffff22;border-radius:20px;padding:18px 20px;font:350 21px var(--serif)}
.row .ar{background:var(--sage);color:var(--green);width:34px;height:34px;font-size:13px}
/* giorni */
.days{display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(24px,5vw,64px);align-items:start}
.days .intro{margin:18px 0 28px;color:var(--mute);max-width:340px;font-size:14.5px}
details{background:#fff;border:1px solid var(--line);border-radius:20px;margin-bottom:10px;transition:.2s}
details[open]{border-color:var(--green);background:#fffdf6}
summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:16px;padding:17px 20px}
summary::-webkit-details-marker{display:none}
summary .d{font:500 11px var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--gold);min-width:54px}
summary b{flex:1;font:400 19px var(--serif);letter-spacing:-.01em}
summary:after{content:"+";width:28px;height:28px;border-radius:50%;background:var(--sand);display:grid;place-items:center;font:500 16px var(--sans)}
details[open] summary:after{content:"–";background:var(--green);color:var(--cream)}
details ul{list-style:none;margin:0;padding:0 22px 8px 90px}
details li{padding:9px 0 9px 18px;position:relative;font-size:14px;border-top:1px solid var(--line);color:#363b57}
details li:first-child{border-top:0}
details li:before{content:"";position:absolute;left:0;top:18px;width:7px;height:7px;border-radius:50%;background:var(--sun)}
.cat{padding:4px 22px 18px 90px;font:400 10.5px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--gold)}
.big{position:sticky;top:24px;height:min(680px,calc(100vh - 48px));border-radius:28px;overflow:hidden;--c1:#f9d5b4;--c2:#f4c9a2}
.big-track{display:flex;width:100%;height:100%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}
.big-track::-webkit-scrollbar{display:none}
.big-slide.slot{position:relative;inset:auto;flex:0 0 100%;width:100%;height:100%;scroll-snap-align:start}
.big:after{content:"";position:absolute;inset:auto 0 0;height:90px;background:linear-gradient(#0000,#161a2b55);pointer-events:none;z-index:1}
.big-seg{position:absolute;left:20px;right:20px;bottom:18px;display:flex;gap:5px;z-index:3;overflow-x:auto;scrollbar-width:none}
.big-seg::-webkit-scrollbar{display:none}
.big-seg i{flex:none;width:20px;height:3px;border-radius:2px;background:#fff9;cursor:pointer;transition:.2s}
.big-seg i.on{background:var(--sun);width:34px}
.big-nav{position:absolute;top:50%;transform:translateY(-50%);width:40px;height:40px;border-radius:50%;border:0;background:rgba(252,248,242,.92);color:var(--green);font:500 17px var(--sans);display:grid;place-items:center;cursor:pointer;z-index:3;box-shadow:0 2px 10px #161a2b22;transition:.2s}
.big-nav:hover{background:var(--sun)}
.big-nav svg{width:18px;height:18px;display:block}
.big-nav.prev{left:14px}.big-nav.next{right:14px}
/* budget */
.budget{background:var(--sand)}
.bud{display:grid;grid-template-columns:1fr 1fr;gap:clamp(26px,5vw,64px);align-items:center}
.fig{font:400 clamp(56px,9vw,116px)/.95 'Gloock',Georgia,serif;letter-spacing:-.02em;margin:22px 0 16px}
.fig small{font:400 .4em/1 'Gloock',Georgia,serif;vertical-align:top;color:var(--gold);margin-right:6px;position:relative;top:.3em}
.bud p{margin:0;max-width:340px;color:var(--mute);font-size:14.5px}
.bl{display:grid;gap:10px}
.bl div{background:var(--cream);border-radius:20px;padding:20px 22px;display:flex;justify-content:space-between;align-items:baseline;gap:14px}
.bl span{font:400 11px var(--mono);letter-spacing:.08em;text-transform:uppercase;opacity:.75}.bl b{font:400 24px var(--serif);letter-spacing:-.02em;text-align:right}
.note{margin:26px 0 0;max-width:600px;font-size:12px;color:var(--mute)}
/* volo */
.tickets{display:flex;gap:18px;margin-top:clamp(28px,5vw,48px);align-items:stretch}
.tk{background:#fff;border:1px solid var(--line);border-radius:26px;display:flex;flex-direction:column;flex:1 1 0;min-width:0}
.tk .top{padding:24px 24px 20px}.tk .tag{font:500 11px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--gold)}
.tk .date{font:350 clamp(44px,5vw,58px)/1 var(--serif);letter-spacing:-.03em;margin:16px 0 8px;font-variation-settings:"opsz" 144}
.tk .route{font:350 21px/1.2 var(--serif);letter-spacing:-.01em}
.tk .arr{margin:10px 0 0;font-size:13px;color:var(--mute)}
.perf{position:relative;border-top:2px dashed var(--line);margin:0 22px}
.perf:before,.perf:after{content:"";position:absolute;top:-12px;width:22px;height:22px;border-radius:50%;background:var(--cream);border:1px solid var(--line)}
.perf:before{left:-34px;border-left-color:transparent}.perf:after{right:-34px;border-right-color:transparent}
.tk .bot{padding:18px 24px 24px;display:grid;gap:10px;margin-top:auto}
.kv{display:flex;justify-content:space-between;gap:12px;font-size:13.5px;padding-bottom:10px;border-bottom:1px solid var(--line)}
.kv:last-child{border-bottom:0;padding-bottom:0}.kv span{font:400 10.5px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--mute);padding-top:2px}.kv b{font-weight:500;text-align:right}
.alt{margin-top:18px;background:var(--sand);border-radius:20px;padding:18px 22px;display:flex;gap:18px;align-items:baseline;flex-wrap:wrap;font-size:14px}
.alt span{font:500 11px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--gold)}
.fly{flex:0 1 290px;width:290px;max-width:100%;height:auto;align-self:center;overflow:visible}
/* note */
.notes{display:grid;grid-template-columns:.8fr 1.2fr;gap:clamp(26px,5vw,64px);align-items:start}
.notes .intro{margin:18px 0 0;color:var(--mute);max-width:320px;font-size:14.5px}
.nl{list-style:none;margin:0;padding:0}
.nl li{display:grid;grid-template-columns:48px 1fr;gap:6px;padding:22px 0;border-top:1px solid var(--line)}
.nl li:last-child{border-bottom:1px solid var(--line)}
.nl i{font:500 11px var(--mono);font-style:normal;color:var(--gold);padding-top:7px}
.nl h3{font-size:23px;margin-bottom:6px}.nl p{margin:0;font-size:14px;color:var(--mute);max-width:520px}
/* footer */
.foot{background:var(--green);color:var(--cream);text-align:center;padding:clamp(50px,8vw,100px) 24px;border-top:0!important}
.foot .brand{color:var(--sage)}.foot .brand:before,.foot .brand:after{background:var(--sage)}
.foot h2{font-size:clamp(36px,7vw,92px);margin-top:26px;letter-spacing:-.035em}.foot h2 i{color:var(--sun)}
@media(max-width:820px){
 .hero h1{font-size:clamp(52px,13vw,88px)}
 .collage{gap:0;align-items:flex-end;margin-bottom:44px}.collage:before{width:min(82%,320px);bottom:-6px}
 .collage .arch{width:62%;max-width:260px;z-index:1}
 .collage .circ{width:30%;max-width:110px;margin-right:-14%;margin-bottom:-6%;z-index:2}
 .pill{display:none}
 .rotta,.days,.bud,.notes{grid-template-columns:1fr}
 .tickets{flex-direction:column}.tickets .tk{flex:0 0 auto;width:100%}
 .big{position:relative;top:0;order:-1;height:auto;aspect-ratio:1.1}
 details ul,.cat{padding-left:22px}summary .d{min-width:48px}
}
</style>
</head>
<body id="top">
<div class="page"><div class="shell">

<header class="band hero">
 <div class="brand">{{BRAND_NAME}}</div>
 <h1>{{INDACO_HERO_TITLE}}</h1>
 <div class="collage" aria-label="Foto di copertina">
  {{INDACO_COLLAGE}}
 </div>
 <div class="facts mono" id="facts">{{INDACO_FACTS}}</div>
</header>

{{INDACO_ROUTE_SECTION}}

<section class="band" id="giorni">
 <div class="days">
  <div><h2>Giorno<br><i>per giorno</i></h2><p class="intro">{{INDACO_DAYS_INTRO}}</p><div id="days">{{INDACO_DAYS}}</div></div>
  <div class="big" id="big">{{INDACO_GALLERY}}</div>
 </div>
</section>

{{INDACO_ROTTA_SECTION}}

{{INDACO_VOLO_SECTION}}

{{INDACO_BUDGET_SECTION}}

{{INDACO_NOTE_SECTION}}

<footer class="band foot"><div class="brand">{{BRAND_NAME}}</div><h2>{{INDACO_FOOTER_TITLE}}</h2></footer>

</div></div>
<script>
(function(){
  var rail=document.getElementById('rail');
  var nx=document.getElementById('nx');
  var prev=document.getElementById('nx-prev');
  function go(dir){ if(rail) rail.scrollBy({left:dir*260,behavior:'smooth'}); }
  if(nx) nx.onclick=function(){go(1);};
  if(prev) prev.onclick=function(){go(-1);};

  // Trattini delle tappe sincronizzati allo scorrimento delle foto
  var bars=[].slice.call(document.querySelectorAll('#bars i'));
  if(rail && bars.length){
    function setBar(i){
      bars.forEach(function(b,idx){ b.classList.toggle('on', idx===i); });
      var wrap=document.getElementById('bars');
      if(wrap && bars[i]){
        var l=bars[i].offsetLeft-wrap.offsetLeft;
        if(l<wrap.scrollLeft) wrap.scrollTo({left:l,behavior:'smooth'});
        else if(l+bars[i].offsetWidth>wrap.scrollLeft+wrap.clientWidth) wrap.scrollTo({left:l+bars[i].offsetWidth-wrap.clientWidth,behavior:'smooth'});
      }
    }
    function currentBar(){
      var cards=[].slice.call(rail.children);
      if(!cards.length) return 0;
      var x0=cards[0].offsetLeft, best=0, dist=Infinity;
      cards.forEach(function(c,i){ var d=Math.abs(c.offsetLeft-x0-rail.scrollLeft); if(d<dist){dist=d;best=i;} });
      return best;
    }
    var tick=false;
    rail.addEventListener('scroll',function(){
      if(tick) return; tick=true;
      requestAnimationFrame(function(){ tick=false; setBar(currentBar()); });
    },{passive:true});
    bars.forEach(function(b){
      b.onclick=function(){
        var i=parseInt(b.getAttribute('data-idx')||'0',10);
        var cards=[].slice.call(rail.children);
        if(cards[i]) rail.scrollTo({left:cards[i].offsetLeft-cards[0].offsetLeft,behavior:'smooth'});
        setBar(i);
      };
    });
  }

  // Galleria foto giorno per giorno: scorrimento, frecce e trattini sincronizzati
  var track=document.getElementById('big-track');
  var segs=[].slice.call(document.querySelectorAll('#big-seg i'));
  if(track && track.children.length){
    var cur=0;
    var n=track.children.length;
    function setSeg(i){
      cur=Math.max(0,Math.min(n-1,i));
      segs.forEach(function(s,idx){ s.classList.toggle('on', idx===cur); });
      var wrap=document.getElementById('big-seg');
      if(wrap && segs[cur]){
        var l=segs[cur].offsetLeft-wrap.offsetLeft;
        if(l<wrap.scrollLeft) wrap.scrollTo({left:l,behavior:'smooth'});
        else if(l+segs[cur].offsetWidth>wrap.scrollLeft+wrap.clientWidth) wrap.scrollTo({left:l+segs[cur].offsetWidth-wrap.clientWidth,behavior:'smooth'});
      }
    }
    function show(i){
      cur=(i+n)%n;
      setSeg(cur);
      var slides=[].slice.call(track.children);
      track.scrollTo({left:slides[cur].offsetLeft-slides[0].offsetLeft,behavior:'smooth'});
    }
    var gtick=false;
    track.addEventListener('scroll',function(){
      if(gtick) return; gtick=true;
      requestAnimationFrame(function(){ gtick=false; setSeg(Math.round(track.scrollLeft/(track.clientWidth||1))); });
    },{passive:true});
    segs.forEach(function(s){ s.onclick=function(){ show(parseInt(s.getAttribute('data-idx')||'0',10)); }; });
    var bp=document.getElementById('big-prev'), bn=document.getElementById('big-next');
    if(bp) bp.onclick=function(){ show(cur-1); };
    if(bn) bn.onclick=function(){ show(cur+1); };
  }
})();
</script>
</body>
</html>`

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
  "fun-light": {
    name: "Fun chiaro",
    description: "Come Fun, ma con palette chiara e luminosa.",
    html: FUN_LIGHT,
  },
  red: {
    name: "Red",
    description: "Bold editoriale rosso, con hero ad arco, tappe, rotta e budget.",
    html: RED,
  },
  indaco: {
    name: "Indaco",
    description: "Editoriale elegante con collage, tappe, rotta e budget.",
    html: INDACO,
  },
};

// Backward compatibility: export vecchio nome
export const EXPORT_TEMPLATE = CLASSIC;