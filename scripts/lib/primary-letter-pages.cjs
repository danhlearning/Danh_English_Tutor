 const version='picture-tap-20261024';
function enable(html,grade,review=false){
 if(![1,3,4,5].includes(Number(grade)))return html;
 if(!html.includes('letter-ladder.css'))html=html.replace('</head>',`<link data-grade2-letter rel="stylesheet" href="../lop2/assets/css/letter-ladder.css?v=review-letters-20261031"></head>`);
 if(!html.includes('picture-audio.css'))html=html.replace('</head>',`<link data-grade2-letter rel="stylesheet" href="../lop2/assets/css/picture-audio.css?v=${version}"></head>`);
 const scripts=`<script data-grade2-letter src="../lop2/assets/js/letter-ladder-core.js?v=review-letters-20261031"></script>\n<script data-grade2-letter src="../lop2/assets/js/letter-ladder.js?v=review-letters-20261031"></script>\n`;
 if(!html.includes('letter-ladder-core.js')){
  const match=html.match(/<script src="(?:\.\.\/lop2|\.)\/assets\/js\/(?:learning-core|mixed-review-core)\.js[^>]*><\/script>/);
  if(!match)throw Error('Missing lesson engine for grade '+grade);
  html=html.replace(match[0],scripts+(review?`<script data-grade2-letter src="../lop2/assets/js/letter-review.js?v=review-letters-20261031"></script>\n`:'')+match[0]);
 }
 if(!html.includes('picture-audio.js'))html=html.replace(/(<script[^>]*src="[^\"]*letter-ladder-core\.js[^>]*><\/script>)/,`<script data-grade2-letter src="../lop2/assets/js/picture-audio.js?v=loading-smooth-20261028"></script>\n$1`);
 if(review){
  if(!html.includes('data-review-letter-note'))html=html.replace('<details class="mode-picker">',"<p data-review-letter-note class=\"muted\">Ôn nghĩa, nghe và câu, kết hợp chặng ghép chữ từ dễ đến khó theo đúng bộ Unit em chọn.</p>\n      "+'<details class="mode-picker">');
  if(!html.includes('id="letter-review"'))html=html.replace('<section id="play"',`<section data-grade2-letter-review id="letter-review" class="panel" hidden aria-labelledby="letter-review-title"><div class="play-heading"><h2 id="letter-review-title" tabindex="-1">Ghép chữ</h2><button id="leave-letters" type="button">Chọn bài</button></div><div id="letter-review-stage"></div></section>\n<section id="play"`);
  html=html.replace(/<button[^>]*id="start-letters"[^>]*>[^<]*<\/button>/g,'');
  html=html.replace(/(<body\b)(?![^>]*data-grade=)/,`$1 data-grade="${grade}"`).replace(/(<button id="pick-term1"[^>]*>)[^<]*/, '$1Học kỳ 1').replace(/(<button id="pick-term2"[^>]*>)[^<]*/, '$1Học kỳ 2');
 }
 return html.replace(/((?:letter-ladder-core|letter-review|grade2-navigation)\.js)\?v=(?!word-picker-)[^" ]+/g,`$1?v=${version}`).replace(/((?:letter-ladder|mixed-review|learning-core|shared\/primary-grade2-lesson)\.js)\?v=(?!word-picker-)[^" ]+/g,'$1?v=game-pacing-20261025').replace(/((?:letter-ladder|primary-grade2-lesson)\.js)\?v=(?!word-picker-)[^" ]+/g,'$1?v=feedback-20261025').replace(/((?:letter-ladder(?:-core)?|learning-core|learning-effects)\.(?:js|css))\?v=(?!word-picker-)[^" ]+/g,'$1?v=site-letters-20261025').replace(/((?:picture-audio|learning-effects)\.js)\?v=(?!word-picker-)[^" ]+/g,'$1?v=loading-smooth-20261028').replace(/((?:letter-ladder|learning-effects)\.(?:js|css))\?v=(?!word-picker-)[^" ]+/g,'$1?v=ipad-balanced-20261031').replace(/((?:letter-ladder(?:-core)?|letter-review|mixed-review(?:-core)?)\.(?:js|css))\?v=(?!word-picker-)[^" ]+/g,'$1?v=review-letters-20261031').replace(/(mixed-review\.css)\?v=(?!word-picker-)[^" ]+/g,'$1?v=review-scroll-20261101').replace(/((?:learning-core|grade2-navigation)\.js)\?v=[^" ]+/g,'$1?v=word-games-separate-20261230');
}
module.exports={enable,version};
