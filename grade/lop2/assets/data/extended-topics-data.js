/* Grade 2 expansion: one stable entry per word and one sentence per practice item. */
(() => {
  'use strict';
  const svg = (body, background = '#f1f8ff') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" aria-hidden="true"><rect x="3" y="3" width="114" height="114" rx="20" fill="${background}"/>${body}</svg>`;
  const art = path => svg(`<image href="${path}" x="7" y="7" width="106" height="106"/>`);
  const pencil = (id, version = 'v1') => art(`./assets/images/pencil/${id}-${version}.webp`);
  const photoVisual = path => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" aria-hidden="true"><image href="./assets/images/approved/${path}-photo-v1.webp" width="120" height="120"/></svg>`;
  const circle = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
  const rect = (x, y, w, h, fill, rx = 4, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
  const line = (x1, y1, x2, y2, color = '#40566b', width = 4) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  const stroke = 'stroke="#37516b" stroke-width="3"';
  const colors = ['#3978B7', '#A14A75', '#3B8758', '#935B26', '#673FA3', '#207F8A', '#9C462E', '#2E6F9F', '#885989', '#587728', '#935C43', '#316F69'];
  const word = (name, meaning, ipa, visual, index) => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, meaning, ipa, color: colors[index % colors.length], visual });
  const make = (id, title, icon, description, pattern, entries, sentences) => ({
    id, title, icon, description, pattern,
    words: entries.map((entry, index) => word(entry[0], entry[1], entry[2], entry[3], index)),
    questions: sentences.map(([target, vietnamese, answer, acceptedAnswers = []], index) => ({
      id: `${id}-${index + 1}`, targetWordIds: [target], imageWordId: target,
      vietnamese, answer, acceptedAnswers: [answer, ...acceptedAnswers]
    }))
  });

  function adjectiveVisual(kind) {
    const base = rect(15, 90, 90, 7, '#92af88');
    const ball = (x, y, r, color) => circle(x, y, r, color, stroke) + circle(x - r / 3, y - r / 3, Math.max(2, r / 7), '#ffffff9a');
    const pencil = (x, y, length) => `<path d="M${x} ${y}l${length} 0 8 7-8 7h-${length}Z" fill="#F6CB52" ${stroke}/>`;
    const item = {
      big: ball(60, 55, 32, '#F27463'), small: ball(60, 69, 16, '#F27463'),
      long: pencil(19, 52, 70), short: pencil(39, 52, 28),
      old: rect(29, 41, 63, 43, '#A78365', 6, stroke) + `<path d="M35 49l20 8-10 20m25-32 13 14-15 17" fill="none" stroke="#6B4932" stroke-width="4"/>`,
      new: rect(29, 41, 63, 43, '#61A6E1', 6, stroke) + rect(37, 49, 46, 26, '#C5EDFC', 3),
      clean: rect(28, 42, 64, 44, '#F5F9FE', 5, stroke) + `<path d="M41 55l8 10 23-22" fill="none" stroke="#3AAA85" stroke-width="5"/>`,
      dirty: rect(28, 42, 64, 44, '#D5C8B4', 5, stroke) + circle(40, 54, 7, '#987457') + circle(69, 69, 9, '#987457') + circle(82, 50, 5, '#987457'),
      hot: rect(33, 43, 51, 47, '#E9A271', 5, stroke) + `<path d="M84 53h10q10 0 0 24H84M45 31q-7-10 0-18m17 18q-7-10 0-18" fill="none" stroke="#E36D54" stroke-width="4"/>`,
      cold: rect(33, 33, 51, 57, '#86CCE7', 5, stroke) + `<path d="M42 49h33M42 65h33" stroke="#E9F8FD" stroke-width="4"/>` + circle(85, 30, 8, '#A9DFF2'),
      fast: `<path d="M25 77h74l-12-26H39Z" fill="#F37D5F" ${stroke}/>` + circle(43, 80, 9, '#34475C') + circle(79, 80, 9, '#34475C') + line(11, 55, 26, 55, '#4C8EC8') + line(7, 65, 25, 65, '#4C8EC8'),
      slow: `<path d="M25 79h74l-12-26H39Z" fill="#F37D5F" ${stroke}/>` + circle(43, 82, 9, '#34475C') + circle(79, 82, 9, '#34475C')
    }[kind];
    return svg(base + item, '#F9FCF4');
  }
  function toyVisual(kind) {
    const wheel = x => circle(x, 84, 10, '#3B4C61');
    const icons = {
      ball: circle(60, 60, 36, '#F17F60', stroke) + `<path d="M25 57q34-15 70 5M58 25q-14 34 2 70" fill="none" stroke="#FFF2E4" stroke-width="5"/>`,
      doll: circle(60, 34, 17, '#F8CAAB', stroke) + `<path d="M43 24q5-19 17-16 18 0 18 19" fill="#674534"/>` + `<path d="M45 52h30l14 39H31Z" fill="#E77791" ${stroke}/>` + line(48, 92, 45, 108) + line(72, 92, 75, 108),
      'teddy-bear': circle(39, 29, 11, '#A6784C', stroke) + circle(81, 29, 11, '#A6784C', stroke) + circle(60, 49, 29, '#A6784C', stroke) + circle(60, 88, 21, '#A6784C', stroke) + circle(50, 45, 3, '#242C38') + circle(70, 45, 3, '#242C38') + circle(60, 58, 6, '#EBD5B7'),
      kite: `<path d="M60 15 93 53 60 86 27 53Z" fill="#E75D72" ${stroke}/><path d="M60 15v71M27 53h66M60 87q-14 20-4 28" fill="none" stroke="#37516b" stroke-width="3"/>`,
      robot: rect(33, 16, 54, 44, '#86B7C8', 5, stroke) + rect(29, 60, 62, 38, '#6895A8', 5, stroke) + circle(48, 36, 5, '#FFF') + circle(72, 36, 5, '#FFF') + line(44, 102, 44, 112) + line(76, 102, 76, 112),
      'toy-car': rect(18, 58, 84, 25, '#E76F63', 7, stroke) + `<path d="M35 58 47 39h29l13 19" fill="#A8D9EF" ${stroke}/>` + wheel(38) + wheel(84),
      train: rect(15, 48, 58, 37, '#E56D54', 5, stroke) + rect(72, 59, 30, 26, '#E5AD50', 5, stroke) + rect(23, 35, 28, 15, '#7CB4D8', 2, stroke) + wheel(33) + wheel(67) + wheel(89),
      'yo-yo': circle(61, 64, 27, '#F1B54E', stroke) + circle(61, 64, 10, '#F7E5B2', stroke) + `<path d="M61 36V18q0-9 11-9" fill="none" stroke="#53697D" stroke-width="3"/>`,
      puzzle: `<path d="M24 35h24q-4-13 9-13 13 0 9 13h29v26q-13-5-13 8 0 13 13 9v23H68q5-13-8-13-13 0-8 13H24Z" fill="#7FC3A1" ${stroke}/>` ,
      blocks: rect(17, 67, 36, 34, '#EA8065', 2, stroke) + rect(53, 67, 36, 34, '#6DA7D9', 2, stroke) + rect(35, 33, 36, 34, '#EEC562', 2, stroke),
      drum: `<ellipse cx="60" cy="48" rx="33" ry="11" fill="#F5D291" ${stroke}/><path d="M27 48v42q33 18 66 0V48" fill="#D97966" ${stroke}/><path d="m27 50 66 40m0-40L27 90" stroke="#F7EBD7" stroke-width="3"/>` + line(26, 27, 58, 47) + line(89, 22, 59, 47),
      boat: `<path d="M18 76h84L88 99H36Z" fill="#6A9AC2" ${stroke}/><path d="M60 23v53M62 29l27 37H62Z" fill="#F9DD94" ${stroke}/>`
    };
    return svg(icons[kind], '#F5FAFD');
  }
  function weatherVisual(kind) {
    const sun = circle(47, 47, 22, '#F7C65D') + Array.from({length: 8}, (_, index) => {const a = index * Math.PI / 4; return line(47 + Math.cos(a)*30, 47 + Math.sin(a)*30, 47 + Math.cos(a)*39, 47 + Math.sin(a)*39, '#EFB847', 4);}).join('');
    const cloud = `<path d="M28 79q-15 0-15-15 0-12 14-15 5-20 27-17 12 1 17 12 23-3 27 16 3 19-18 19Z" fill="#D9E5EF" ${stroke}/>`;
    const icons = {
      sunny: sun, rainy: cloud + line(35, 87, 29, 103, '#4597C7') + line(58, 87, 52, 103, '#4597C7') + line(81, 87, 75, 103, '#4597C7'),
      cloudy: cloud, windy: `<path d="M13 44h72q18 0 14-15-4-12-19-4M10 65h90M24 87h56q18 0 16 13" fill="none" stroke="#74A6BC" stroke-width="8" stroke-linecap="round"/>`,
      snowy: cloud + circle(35, 94, 5, '#68B8D5') + circle(58, 98, 5, '#68B8D5') + circle(81, 92, 5, '#68B8D5'),
      stormy: cloud + `<path d="M59 77 46 99h16l-6 17 25-29H65l7-10Z" fill="#F5C75A" stroke="#8C6A37" stroke-width="2"/>`,
      foggy: cloud + line(15, 90, 103, 90, '#91A8B6', 5) + line(26, 103, 94, 103, '#91A8B6', 5),
      hot: sun + `<path d="M89 45v43a10 10 0 1 1-10 0V45a5 5 0 0 1 10 0Z" fill="#F26F61" ${stroke}/>`
    };
    return svg(icons[kind], '#EAF6FD');
  }
  function roomVisual(kind) {
    const shell = `<path d="M13 99V29l47-20 47 20v70" fill="#F8EBD6" ${stroke}/>`;
    const icons = {
      bedroom: rect(27, 64, 68, 24, '#79A7D1', 4, stroke) + rect(33, 55, 24, 13, '#FFF9EE', 3, stroke) + line(29, 89, 29, 100) + line(93, 89, 93, 100),
      bathroom: rect(26, 67, 68, 24, '#9CD9E6', 8, stroke) + `<path d="M30 66V41q0-12 14-12h12" fill="none" stroke="#537B91" stroke-width="5"/>` + circle(62, 40, 7, '#73B9D6'),
      kitchen: rect(23, 59, 74, 35, '#B7CBDA', 3, stroke) + circle(41, 68, 7, '#3C5D70') + circle(78, 68, 7, '#3C5D70') + rect(55, 29, 28, 28, '#E8F5FA', 2, stroke),
      'living-room': rect(24, 65, 72, 26, '#E8A77B', 8, stroke) + rect(28, 52, 64, 17, '#E8A77B', 5, stroke) + line(32, 91, 32, 101) + line(88, 91, 88, 101),
      'dining-room': `<ellipse cx="60" cy="72" rx="29" ry="10" fill="#B67F56" ${stroke}/>` + line(60, 80, 60, 101) + rect(21, 78, 15, 20, '#75A8BB', 3, stroke) + rect(84, 78, 15, 20, '#75A8BB', 3, stroke),
      study: rect(23, 65, 73, 11, '#B78456', 2, stroke) + line(31, 76, 31, 101) + line(88, 76, 88, 101) + rect(42, 37, 34, 28, '#75AACC', 3, stroke) + rect(48, 41, 22, 18, '#DFEEF7', 1),
      garage: rect(28, 39, 64, 59, '#A7B8C2', 3, stroke) + line(29, 53, 91, 53) + line(29, 67, 91, 67) + line(29, 81, 91, 81)
    };
    return svg(shell + icons[kind], '#EFF8EC');
  }
  function transportVisual(kind) {
    const wheels = (a, b) => circle(a, 88, 10, '#37485B') + circle(b, 88, 10, '#37485B');
    const body = (fill = '#E97C5D') => `<path d="M16 69h88v17H16Z" fill="${fill}" ${stroke}/>`;
    const icons = {
      car: body() + `<path d="M32 69 46 49h30l14 20Z" fill="#9ED6E9" ${stroke}/>` + wheels(35, 86),
      bus: rect(12, 39, 96, 47, '#E9B65D', 5, stroke) + rect(21, 47, 22, 18, '#C5E5F0', 2) + rect(49, 47, 22, 18, '#C5E5F0', 2) + rect(76, 47, 22, 18, '#C5E5F0', 2) + wheels(34, 88),
      bike: circle(32, 83, 18, 'none', stroke) + circle(89, 83, 18, 'none', stroke) + `<path d="m32 83 20-35 19 35H32l20-35m19 35 18-27M79 54h20" fill="none" stroke="#5589AE" stroke-width="5"/>`,
      train: rect(19, 33, 84, 53, '#7BA8CF', 6, stroke) + rect(29, 42, 19, 20, '#DBF2F8', 2) + rect(54, 42, 19, 20, '#DBF2F8', 2) + rect(79, 42, 16, 20, '#DBF2F8', 2) + wheels(39, 84),
      plane: `<path d="M13 66 53 55 55 18q2-10 10 0l3 37 39 11v10L68 71l-3 18 14 8v6l-20-4-20 4v-6l14-8-3-18-37 5Z" fill="#83B5D2" ${stroke}/>` ,
      boat: `<path d="M16 76h88L87 98H34Z" fill="#7DA6C7" ${stroke}/><path d="M57 28v48m3-46 31 38H60Z" fill="#F4DDA3" ${stroke}/>` ,
      ship: `<path d="M10 75h100L91 100H31Z" fill="#647F9D" ${stroke}/>` + rect(34, 48, 51, 27, '#EDF2F0', 3, stroke) + rect(45, 31, 25, 17, '#EDF2F0', 2, stroke),
      taxi: body('#F0C854') + `<path d="M32 69 46 49h30l14 20Z" fill="#B9DDEB" ${stroke}/>` + rect(48, 40, 23, 8, '#F0C854', 1, stroke) + wheels(35, 86),
      motorbike: circle(29, 85, 16, 'none', stroke) + circle(89, 85, 16, 'none', stroke) + `<path d="m29 85 25-24h21l14 24M46 59h31l-7-11H55" fill="none" stroke="#E17C61" stroke-width="7"/>`,
      truck: rect(12, 45, 61, 39, '#80A9C1', 4, stroke) + `<path d="M73 59h23l11 13v12H73Z" fill="#E8A564" ${stroke}/>` + wheels(35, 91),
      helicopter: `<path d="M19 60q0-22 34-22h11q26 0 26 30H31Z" fill="#77AFBD" ${stroke}/>` + rect(80, 62, 24, 7, '#77AFBD', 1, stroke) + line(57, 39, 57, 24) + line(26, 24, 88, 24) + line(32, 80, 84, 80),
      scooter: circle(34, 89, 11, '#394A5C') + circle(91, 89, 11, '#394A5C') + line(34, 85, 75, 85, '#E7A761', 8) + line(75, 85, 84, 38, '#E7A761', 6) + line(72, 38, 97, 38, '#E7A761', 5)
    };
    return svg(icons[kind], '#F4F9FD');
  }

  const adjectives = [
    ['Big','to','/bɪɡ/',adjectiveVisual('big')], ['Small','nhỏ','/smɔːl/',adjectiveVisual('small')],
    ['Long','dài','/lɒŋ/',adjectiveVisual('long')], ['Short','ngắn','/ʃɔːt/',adjectiveVisual('short')],
    ['Old','cũ','/əʊld/',adjectiveVisual('old')], ['New','mới','/njuː/',adjectiveVisual('new')],
    ['Clean','sạch','/kliːn/',adjectiveVisual('clean')], ['Dirty','bẩn','/ˈdɜːti/',adjectiveVisual('dirty')],
    ['Hot','nóng','/hɒt/',adjectiveVisual('hot')], ['Cold','lạnh','/kəʊld/',adjectiveVisual('cold')],
    ['Fast','nhanh','/fɑːst/',adjectiveVisual('fast')], ['Slow','chậm','/sləʊ/',adjectiveVisual('slow')],
    ["Heavy", "nặng", "/ˈhev.i/", pencil("adjectives/heavy", "pencil-20261210")],
    ["Light", "nhẹ", "/laɪt/", pencil("adjectives/light", "pencil-20261213")],
    ["Soft", "mềm", "/sɔːft/", pencil("adjectives/soft", "pencil-20261213")],
    ["Hard", "cứng", "/hɑːrd/", pencil("adjectives/hard", "pencil-20261213")],
    ["Empty", "trống, không có gì bên trong", "/ˈemp.ti/", pencil("adjectives/empty", "pencil-20261213")],
    ["Full", "đầy", "/fʊl/", pencil("adjectives/full", "pencil-20261213")],
    ["Wet", "ướt", "/wet/", pencil("adjectives/wet", "pencil-20261213")],
    ["Tall", "cao", "/tɔːl/", pencil("adjectives/tall", "pencil-20261213")],
    ["Bright", "sáng", "/braɪt/", pencil("adjectives/bright", "pencil-20261213")],
    ["Dark", "tối", "/dɑːrk/", pencil("adjectives/dark", "pencil-20261213")],
    ["Thick", "dày", "/θɪk/", pencil("adjectives/thick", "pencil-20261213")],
  ];
  const adjectiveNouns = { big:['ball','Quả bóng to.'], small:['ball','Quả bóng nhỏ.'], long:['pencil','Bút chì dài.'], short:['pencil','Bút chì ngắn.'], old:['box','Chiếc hộp cũ.'], new:['box','Chiếc hộp mới.'], clean:['box','Chiếc hộp sạch.'], dirty:['box','Chiếc hộp bẩn.'], hot:['tea','Trà nóng.'], cold:['water','Nước lạnh.'], fast:['car','Chiếc xe chạy nhanh.'], slow:['car','Chiếc xe chạy chậm.'], heavy:['book','Quyển sách này nặng.'],
    light: ["feather", "Chiếc lông vũ nhẹ."],
    soft: ["cushion", "Chiếc gối tựa mềm."],
    hard: ["rock", "Hòn đá cứng."],
    empty: ["glass", "Chiếc cốc trống."],
    full: ["glass", "Chiếc cốc đầy."],
    wet: ["cloth", "Miếng vải ướt."],
    tall: ["tree", "Cái cây cao."],
    bright: ["flashlight", "Chiếc đèn pin sáng."],
    dark: ["room", "Căn phòng tối."],
    thick: ["book", "Quyển sách dày."],
  };
  const adjectiveSentences = Object.entries(adjectiveNouns).map(([id, [noun, vietnamese]]) => [id, vietnamese, `The ${noun} is ${id}.`]);
  const shapes = [
    ['Circle','hình tròn','/ˈsɜːkəl/',pencil("shapes/circle", "pencil-20261213")], ['Square','hình vuông','/skweə/',pencil("shapes/square", "pencil-20261213")],
    ['Triangle','hình tam giác','/ˈtraɪæŋɡəl/',pencil("shapes/triangle", "pencil-20261213")], ['Rectangle','hình chữ nhật','/ˈrek.tæŋ.ɡəl/',pencil("shapes/rectangle", "pencil-20261213")],
    ['Oval','hình bầu dục','/ˈəʊvəl/',pencil("shapes/oval", "pencil-20261213")], ['Star','hình ngôi sao','/stɑː/',pencil("shapes/star", "pencil-20261213")],
    ['Heart','hình trái tim','/hɑːt/',pencil("shapes/heart", "pencil-20261213")], ['Diamond','hình thoi','/ˈdaɪəmənd/',pencil("shapes/diamond", "pencil-20261213")],
    ["Hexagon", "hình lục giác", "/ˈhek.sə.ɡɑːn/", pencil("shapes/hexagon", "pencil-20261213")],
  ];
  const toys = [
    ['Ball','quả bóng','/bɔːl/',toyVisual('ball')], ['Doll','búp bê','/dɒl/',toyVisual('doll')],
    ['Teddy bear','gấu bông','/ˈted.i beə/',toyVisual('teddy-bear')], ['Kite','diều','/kaɪt/',toyVisual('kite')],
    ['Robot','người máy đồ chơi','/ˈrəʊ.bɒt/',toyVisual('robot')], ['Toy car','ô tô đồ chơi','/tɔɪ kɑː/',toyVisual('toy-car')],
    ['Train','tàu hỏa đồ chơi','/treɪn/',toyVisual('train')], ['Yo-yo','con quay yo-yo','/ˈjəʊ.jəʊ/',toyVisual('yo-yo')],
    ['Puzzle','trò ghép hình','/ˈpʌz.əl/',toyVisual('puzzle')], ['Blocks','các khối xếp hình','/blɒks/',toyVisual('blocks')],
    ['Drum','trống đồ chơi','/drʌm/',toyVisual('drum')], ['Boat','thuyền đồ chơi','/bəʊt/',toyVisual('boat')],
    ["Spinning top", "con quay", "/ˈspɪn.ɪŋ tɑːp/", pencil("toys/spinning-top", "pencil-20261210")],
  ];
  const weather = [
    ['Sunny','có nắng','/ˈsʌn.i/',weatherVisual('sunny')], ['Rainy','có mưa','/ˈreɪ.ni/',weatherVisual('rainy')],
    ['Cloudy','nhiều mây','/ˈklaʊ.di/',weatherVisual('cloudy')], ['Windy','có gió','/ˈwɪn.di/',weatherVisual('windy')],
    ['Snowy','có tuyết','/ˈsnəʊ.i/',weatherVisual('snowy')], ['Stormy','có bão','/ˈstɔː.mi/',weatherVisual('stormy')],
    ['Foggy','có sương mù','/ˈfɒɡ.i/',weatherVisual('foggy')], ['Hot','nóng','/hɒt/',weatherVisual('hot')],
    ["Dry", "khô ráo", "/draɪ/", pencil("weather/dry", "pencil-20261210")],
  ];
  const rooms = [
    ['Bedroom','phòng ngủ','/ˈbed.ruːm/',photoVisual('rooms/bedroom')], ['Bathroom','phòng tắm','/ˈbɑːθ.ruːm/',photoVisual('rooms/bathroom')],
    ['Kitchen','nhà bếp','/ˈkɪtʃ.ən/',photoVisual('rooms/kitchen')], ['Living room','phòng khách','/ˈlɪv.ɪŋ ruːm/',photoVisual('rooms/living-room')],
    ['Dining room','phòng ăn','/ˈdaɪ.nɪŋ ruːm/',photoVisual('rooms/dining-room')], ['Study','phòng học/làm việc','/ˈstʌd.i/',photoVisual('rooms/study')],
    ['Garage','nhà để xe','/ˈɡær.ɑːʒ/',photoVisual('rooms/garage')],
    ["Laundry room", "phòng giặt", "/ˈlɑːn.dri ruːm/", pencil("rooms/laundry-room", "pencil-20261210")],
  ];
  const transport = [
    ['Car','ô tô','/kɑː/',photoVisual('transport/car')], ['Bus','xe buýt','/bʌs/',photoVisual('transport/bus')],
    ['Bike','xe đạp','/baɪk/',photoVisual('transport/bike')], ['Train','tàu hỏa','/treɪn/',photoVisual('transport/train')],
    ['Plane','máy bay','/pleɪn/',photoVisual('transport/plane')], ['Boat','thuyền','/bəʊt/',photoVisual('transport/boat')],
    ['Ship','tàu thủy','/ʃɪp/',photoVisual('transport/ship')], ['Taxi','xe taxi','/ˈtæk.si/',photoVisual('transport/taxi')],
    ['Motorbike','xe máy','/ˈməʊ.tə.baɪk/',photoVisual('transport/motorbike')], ['Truck','xe tải','/trʌk/',photoVisual('transport/truck')],
    ['Helicopter','trực thăng','/ˈhel.ɪˌkɒp.tə/',photoVisual('transport/helicopter')], ['Scooter','xe trượt','/ˈskuː.tə/',photoVisual('transport/scooter')],
    ["Sailboat", "thuyền buồm", "/ˈseɪl.boʊt/", pencil("transport/sailboat", "pencil-20261210")],
  ];
  const names = entries => entries.map(([name, meaning]) => [name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), meaning]);
  const primary = id => art(`../../shared/assets/primary-vocabulary/${id}-v1.webp`);
  const gradeFour = id => art(`../lop4/assets/images/pencil/${id}-v1.webp`);
  const jobArt = id => art(`./assets/images/pencil/jobs/${id}-v1.webp`);

  function clockFace(hour, minute) {
    const marks = Array.from({length: 12}, (_, index) =>
      `<line x1="60" y1="19" x2="60" y2="25" stroke="#526575" stroke-width="2" transform="rotate(${index * 30} 60 60)"/>`).join('');
    return svg(circle(60, 60, 46, '#fff9e6', stroke) + marks +
      `<path d="M60 60V38" stroke="#40566b" stroke-width="7" stroke-linecap="round" transform="rotate(${hour * 30 + minute / 2} 60 60)"/>` +
      `<path d="M60 60V30" stroke="#b55547" stroke-width="4" stroke-linecap="round" transform="rotate(${minute * 6} 60 60)"/>` +
      circle(60, 60, 4, '#40566b'), '#f8eacf');
  }

  const guitar = svg('<g transform="rotate(37 60 60)"><path d="M53 56c-22-7-32 18-24 35 8 20 38 22 53 7 13-13 9-42-14-39" fill="#d8a26e" stroke="#5f4735" stroke-width="3"/><circle cx="59" cy="81" r="9" fill="#6c4b37"/><path d="M54 21h12v62H54z" fill="#a26e49" stroke="#5f4735" stroke-width="3"/><path d="M51 13h18v18H51z" fill="#b8855a" stroke="#5f4735" stroke-width="3"/><path d="M55 31v63m5-63v63m5-63v63" stroke="#fff1c7"/></g>', '#f8eacf');
  const flute = svg('<g transform="rotate(-32 60 60)"><rect x="14" y="51" width="92" height="17" rx="7" fill="#c1d6e0" stroke="#506677" stroke-width="3"/><path d="M37 51v17M89 51v17" stroke="#506677" stroke-width="3"/><ellipse cx="25" cy="59" rx="5" ry="3" fill="#526674"/><g fill="#f2f7fa" stroke="#506677" stroke-width="2"><circle cx="48" cy="59" r="4"/><circle cx="60" cy="59" r="4"/><circle cx="72" cy="59" r="4"/><circle cx="83" cy="59" r="4"/></g></g>');
  const trumpet = svg('<path d="M12 55h17q10 0 10 14v10q0 13 12 13h23q16 0 16-13T74 66H49" fill="none" stroke="#936535" stroke-width="12" stroke-linecap="round"/><path d="M12 55h17q10 0 10 14v10q0 13 12 13h23q16 0 16-13T74 66H49" fill="none" stroke="#e6b65d" stroke-width="7" stroke-linecap="round"/><path d="M45 60h24q21 0 34-14v33Q90 65 69 65H45z" fill="#efc36f" stroke="#936535" stroke-width="3"/><path d="M51 61V44m10 17V41m10 20V44" stroke="#936535" stroke-width="4"/>', '#f7ead4');
  const tambourine = svg('<ellipse cx="60" cy="59" rx="38" ry="34" fill="#d59a6c" stroke="#6f5341" stroke-width="3"/><ellipse cx="60" cy="57" rx="32" ry="26" fill="#fbedd0" stroke="#9c7758" stroke-width="3"/><path d="M27 50l-9-4m12 32-8 6m36 5v10m33-20 9 6m-4-35 9-4" stroke="#87939d" stroke-width="7" stroke-linecap="round"/>', '#f9f0dc');
  const trafficLight = svg(rect(54, 55, 12, 49, '#7a8184') + rect(38, 13, 44, 68, '#58626b', 9, stroke) +
    circle(60, 28, 8, '#c95751') + circle(60, 47, 8, '#e7b45a') + circle(60, 66, 8, '#82a66e'));
  const noCycling = svg('<circle cx="60" cy="60" r="43" fill="#fff9eb" stroke="#b94e47" stroke-width="8"/><g fill="none" stroke="#40566b" stroke-width="3"><circle cx="42" cy="69" r="10"/><circle cx="79" cy="69" r="10"/><path d="M42 69l14-23 11 23H42m14-23h15l8 23m-26-24h-5m21 0 5-5"/></g><path d="M30 30l60 60" stroke="#b94e47" stroke-width="7"/>', '#f7e7e1');
  const crossing = svg('<path d="M10 88l36-45h30l34 45z" fill="#70777b"/><path d="M27 79h66m-59-9h53m-46-9h39m-32-8h25" stroke="#fff7e5" stroke-width="4"/>', '#e8f1e6');
  const wetFloor = svg('<path d="M60 16l44 79H16z" fill="#efd184" stroke="#9c773e" stroke-width="4"/><circle cx="69" cy="43" r="6" fill="#44535a"/><path d="M60 53l-12 15 15 7 14 10m-14-10-12 12m9-34 14 6 8-6" fill="none" stroke="#44535a" stroke-width="5" stroke-linecap="round"/>', '#fbf1db');
  const seatBelt = svg('<path d="M39 29h34v57H39z" fill="#a7bec4" stroke="#536a71" stroke-width="3"/><path d="M33 91h58v13H33z" fill="#a7bec4" stroke="#536a71" stroke-width="3"/><path d="M40 28l43 68" stroke="#536a71" stroke-width="10"/><rect x="73" y="84" width="17" height="14" rx="3" fill="#d7856e" stroke="#7d5149" stroke-width="3"/>');
  const seed = svg('<path d="M33 84c-11-25 21-51 53-51 0 26-18 53-37 57-7 2-12 0-16-6z" fill="#c19570" stroke="#765a45" stroke-width="4"/><path d="M40 80q20-21 35-36" fill="none" stroke="#e3c19d" stroke-width="4"/>', '#f8eddc');
  const soil = svg('<path d="M16 87Q28 71 42 64q8-16 21-18 17 1 21 17 14 7 22 24z" fill="#aa7b56" stroke="#6b5344" stroke-width="4"/><g fill="#704f3b"><circle cx="48" cy="72" r="3"/><circle cx="64" cy="62" r="3"/><circle cx="77" cy="76" r="3"/><circle cx="57" cy="83" r="2"/></g>', '#faeedc');
  const leaf = svg('<path d="M29 81q-7-45 67-55-2 56-52 62z" fill="#97b484" stroke="#57744d" stroke-width="4"/><path d="M23 96q30-31 61-55M52 70l-3-16m15 8 16-2" stroke="#57744d" stroke-width="3" fill="none"/>', '#ecf3de');
  const wateringCan = svg('<path d="M25 51q-20-5-16 18t22 7m48-5 25-27 10 8-27 35" fill="none" stroke="#4c727c" stroke-width="8"/><path d="M27 53q28-12 53 0l9 31q0 13-29 14t-34-12z" fill="#91bdc6" stroke="#4c727c" stroke-width="4"/><path d="M40 49v-9q18-13 33 0v9" fill="none" stroke="#4c727c" stroke-width="5"/>');
  const ticket = svg('<g transform="rotate(-18 60 60)"><path d="M16 37h88v15a8 8 0 0 0 0 16v15H16V68a8 8 0 0 0 0-16z" fill="#e9ac82" stroke="#976248" stroke-width="3"/><path d="M75 39v42" stroke="#976248" stroke-width="2" stroke-dasharray="3 4"/><path d="M31 52h28m-28 12h19" stroke="#fff5dc" stroke-width="4" stroke-linecap="round"/></g>', '#f9eee0');
  const suitcase = svg('<path d="M46 36v-8q14-10 28 0v8" fill="none" stroke="#735e56" stroke-width="5"/><rect x="21" y="36" width="78" height="56" rx="11" fill="#b98a78" stroke="#735e56" stroke-width="4"/><path d="M41 38v52m37-52v52" stroke="#f4cf9d" stroke-width="6"/>', '#f7ebdf');
  const passport = svg('<path d="M34 23h48v75H34q-7-2-7-8V30q0-7 7-7z" fill="#6e8e86" stroke="#47645d" stroke-width="4"/><circle cx="56" cy="57" r="14" fill="none" stroke="#f2d4a0" stroke-width="3"/><path d="M42 57h28m-14-13c-8 9-8 17 0 26 8-9 8-17 0-26" fill="none" stroke="#f2d4a0" stroke-width="2"/>');
  const lantern = svg('<path d="M55 28V17q5-7 10 0v11m-5 65v13" fill="none" stroke="#9a653e" stroke-width="4"/><path d="M49 30h22v9H49zM49 81h22v9H49z" fill="#daa360" stroke="#9a653e" stroke-width="3"/><path d="M50 39q-27 8-23 21t23 21h20q25-7 23-21t-23-21z" fill="#ce7467" stroke="#a24f49" stroke-width="3"/><path d="M52 40q-12 20 0 40m16-40q12 20 0 40" fill="none" stroke="#f2b27b" stroke-width="3"/>', '#faead7');

  function extraTopic(id, title, icon, description, pattern, rows) {
    const entries = rows.map(row => row.slice(0, 4));
    const sentences = names(entries).map(([target], index) => [target, ...rows[index].slice(4)]);
    return make(id, title, icon, description, pattern, entries, sentences);
  }

  // Place and nationality alternate so the two matching cards sit next to each other.
  const countryRows = [
    ['Vietnam', 'Việt Nam', '/ˌvjetˈnɑːm/', 'Chúng mình nhìn thấy đèn lồng bên bờ sông ở Việt Nam.', 'We see lanterns by the river in Vietnam.'],
    ['Vietnamese', 'người Việt Nam', '/ˌvjet.nəˈmiːz/', 'Lan, bạn người Việt Nam của mình, đi xe đạp.', 'My Vietnamese friend Lan rides a bike.'],
    ['Japan', 'Nhật Bản', '/dʒəˈpæn/', 'Chúng mình nhìn thấy núi Phú Sĩ ở Nhật Bản.', 'We spot Mount Fuji in Japan.'],
    ['Japanese', 'người Nhật Bản', '/ˌdʒæp.əˈniːz/', 'Hana, bạn người Nhật của mình, thả một chiếc diều đỏ.', 'My Japanese friend Hana flies a red kite.'],
    ['China', 'Trung Quốc', '/ˈtʃaɪ.nə/', 'Chúng mình đi bộ dọc Vạn Lý Trường Thành ở Trung Quốc.', 'We walk along the Great Wall in China.'],
    ['Chinese', 'người Trung Quốc', '/ˌtʃaɪˈniːz/', 'Wei, bạn người Trung Quốc của mình, gấp một chiếc thuyền giấy.', 'My Chinese friend Wei folds a paper boat.'],
    ['South Korea', 'Hàn Quốc', '/ˌsaʊθ kəˈriː.ə/', 'Chúng mình đi bộ ngang qua một cung điện ở Hàn Quốc.', 'We walk past a palace in South Korea.'],
    ['South Korean', 'người Hàn Quốc', '/ˌsaʊθ kəˈriː.ən/', 'Minji, bạn người Hàn Quốc của mình, vẽ một bức tranh.', 'My South Korean friend Minji draws a picture.'],
    ['Thailand', 'Thái Lan', '/ˈtaɪ.lænd/', 'Chúng mình đi thuyền ngang qua một ngôi chùa ở Thái Lan.', 'We take a boat past a temple in Thailand.'],
    ['Thai', 'người Thái Lan', '/taɪ/', 'Mali, bạn người Thái Lan của mình, tưới cây.', 'My Thai friend Mali waters a plant.'],
    ['India', 'Ấn Độ', '/ˈɪn.di.ə/', 'Chúng mình chụp ảnh đền Taj Mahal ở Ấn Độ.', 'We take a photo of the Taj Mahal in India.'],
    ['Indian', 'người Ấn Độ', '/ˈɪn.di.ən/', 'Asha, bạn người Ấn Độ của mình, cầm một quả bóng.', 'My Indian friend Asha holds a soccer ball.'],
    ['the United States', 'Hoa Kỳ', '/ðə juːˌnaɪ.t̬ɪd ˈsteɪts/', 'Chúng mình vẫy tay về phía Tượng Nữ thần Tự do ở Hoa Kỳ.', 'We wave at the Statue of Liberty in the United States.'],
    ['American', 'người Mỹ', '/əˈmer.ɪ.kən/', 'Sam, bạn người Mỹ của mình, đọc truyện tranh.', 'My American friend Sam reads a comic.'],
    ['Canada', 'Canada', '/ˈkæn.ə.də/', 'Chúng mình nghe tiếng thác Niagara đổ ầm ầm ở Canada.', 'We hear the roar of Niagara Falls in Canada.'],
    ['Canadian', 'người Canada', '/kəˈneɪ.di.ən/', 'Noah, bạn người Canada của mình, chụp ảnh thác nước.', 'My Canadian friend Noah takes a photo of the falls.'],
    ['the United Kingdom', 'Vương quốc Anh', '/ðə juːˌnaɪ.t̬ɪd ˈkɪŋ.dəm/', 'Chúng mình nghe chuông Big Ben ngân vang ở Vương quốc Anh.', 'We hear Big Ben ring in the United Kingdom.'],
    ['British', 'người Vương quốc Anh', '/ˈbrɪt̬.ɪʃ/', 'Ben, bạn người Anh của mình, nhảy vào một vũng nước.', 'My British friend Ben jumps in a puddle.'],
    ['France', 'Pháp', '/fræns/', 'Chúng mình ngước nhìn tháp Eiffel ở Pháp.', 'We look up at the Eiffel Tower in France.'],
    ['French', 'người Pháp', '/frentʃ/', 'Emma, bạn người Pháp của mình, vẽ một bức tranh bằng màu.', 'My French friend Emma paints a picture.'],
    ['Australia', 'Úc', '/ɑːˈstreɪl.jə/', 'Chúng mình nhìn thấy Nhà hát Opera Sydney ở Úc.', 'We see the Sydney Opera House in Australia.'],
    ['Australian', 'người Úc', '/ɑːˈstreɪl.jən/', 'Lily, bạn người Úc của mình, ngắm một chiếc thuyền buồm.', 'My Australian friend Lily watches a sailboat.'],
    ['Brazil', 'Brazil', '/brəˈzɪl/', 'Chúng mình đi cáp treo lên núi Sugarloaf ở Brazil.', 'We take a cable car up Sugarloaf Mountain in Brazil.'],
    ['Brazilian', 'người Brazil', '/brəˈzɪl.jən/', 'Leo, bạn người Brazil của mình, chơi một chiếc trống nhỏ.', 'My Brazilian friend Leo plays a small drum.'],
  ];
  const countrySlug = name => name.toLowerCase().replaceAll(' ', '-');
  const countryArt = name => pencil(`countries/${countrySlug(name)}`, 'pencil-20261213');

  const catalog = {
    countries: extraTopic('countries', 'Countries & Nationalities', '🌍',
      'Du lịch qua tranh, nghe tên nước và gọi tên quốc tịch của những người bạn mới.',
      'in + tên nước · My + từ chỉ quốc tịch + friend + tên + hoạt động.',
      countryRows.map(([name, meaning, ipa, vietnamese, sentence]) =>
        [name, meaning, ipa, countryArt(name), vietnamese, sentence])),
    nouns: extraTopic('nouns', 'Basic Nouns', '🧺', 'Gọi tên đồ vật và cảnh vật quen thuộc.', 'I see a + danh từ số ít.', [
      ["Basket", "cái giỏ", "/ˈbæs.kɪt/", pencil("nouns/basket", "pencil-20261213"), "Tôi thấy một cái giỏ.", "I see a basket."],
      ["Bridge", "cây cầu", "/brɪdʒ/", pencil("nouns/bridge", "pencil-20261213"), "Tôi thấy một cây cầu.", "I see a bridge."],
      ["Fence", "hàng rào", "/fens/", pencil("nouns/fence", "pencil-20261213"), "Tôi thấy một hàng rào.", "I see a fence."],
      ["Key", "chìa khóa", "/kiː/", pencil("nouns/key", "pencil-20261213"), "Tôi thấy một chiếc chìa khóa.", "I see a key."],
      ["Jar", "cái lọ", "/dʒɑːr/", pencil("nouns/jar", "pencil-20261213"), "Tôi thấy một cái lọ.", "I see a jar."],
      ["Hill", "ngọn đồi", "/hɪl/", pencil("nouns/hill", "pencil-20261213"), "Tôi thấy một ngọn đồi.", "I see a hill."],
      ["Seashell", "vỏ sò", "/ˈsiː.ʃel/", pencil("nouns/seashell", "pencil-20261213"), "Tôi thấy một chiếc vỏ sò.", "I see a seashell."],
      ["Campfire", "đống lửa trại", "/ˈkæmp.faɪr/", pencil("nouns/campfire", "pencil-20261213"), "Tôi thấy một đống lửa trại.", "I see a campfire."],
      ["Ladder", "cái thang", "/ˈlæd.ɚ/", pencil("nouns/ladder", "pencil-20261213"), "Tôi thấy một cái thang.", "I see a ladder."],
      ["Wheelbarrow", "xe cút kít", "/ˈwiːlˌber.oʊ/", pencil("nouns/wheelbarrow", "pencil-20261213"), "Tôi thấy một chiếc xe cút kít.", "I see a wheelbarrow."],
      ["Broom", "cái chổi", "/bruːm/", pencil("nouns/broom", "pencil-20261213"), "Tôi thấy một cái chổi.", "I see a broom."],
      ["Hammer", "cái búa", "/ˈhæm.ɚ/", pencil("nouns/hammer", "pencil-20261213"), "Tôi thấy một cái búa.", "I see a hammer."],
      ["Candle", "cây nến", "/ˈkæn.dəl/", pencil("nouns/candle", "pencil-20261213"), "Tôi thấy một cây nến.", "I see a candle."],
      ["Kettle", "ấm đun nước", "/ˈket̬.əl/", pencil("nouns/kettle", "pencil-20261213"), "Tôi thấy một ấm đun nước.", "I see a kettle."],
      ["Bucket", "cái xô", "/ˈbʌk.ɪt/", pencil("nouns/bucket", "pencil-20261213"), "Tôi thấy một cái xô.", "I see a bucket."],
      ["Spoon", "cái thìa", "/spuːn/", pencil("nouns/spoon", "pencil-20261213"), "Tôi thấy một cái thìa.", "I see a spoon."],
      ["Bench", "ghế dài", "/bentʃ/", pencil("nouns/bench", "pencil-20261213"), "Tôi thấy một ghế dài.", "I see a bench."],
      ["Towel", "cái khăn tắm", "/ˈtaʊ.əl/", pencil("nouns/towel", "pencil-20261213"), "Tôi thấy một cái khăn tắm.", "I see a towel."],
      ["Rope", "sợi dây thừng", "/roʊp/", pencil("nouns/rope", "pencil-20261213"), "Tôi thấy một sợi dây thừng.", "I see a rope."],
      ["Sponge", "miếng bọt biển", "/spʌndʒ/", pencil("nouns/sponge", "pencil-20261213"), "Tôi thấy một miếng bọt biển.", "I see a sponge."],
    ]),
    clocks: extraTopic('clocks', 'Time & Clocks', '🕒', 'Nhìn kim đồng hồ và nói giờ bằng tiếng Anh.', 'It is + cách đọc giờ.', [
      ["Two o'clock", 'hai giờ đúng', '/tuː əˈklɒk/', clockFace(2, 0), 'Bây giờ là hai giờ đúng.', "It is two o'clock.", ["It's two o'clock."]],
      ["Five o'clock", 'năm giờ đúng', '/faɪv əˈklɒk/', clockFace(5, 0), 'Bây giờ là năm giờ đúng.', "It is five o'clock.", ["It's five o'clock."]],
      ["Eight o'clock", 'tám giờ đúng', '/eɪt əˈklɒk/', clockFace(8, 0), 'Bây giờ là tám giờ đúng.', "It is eight o'clock.", ["It's eight o'clock."]],
      ['Half past seven', 'bảy giờ rưỡi', '/hɑːf pɑːst ˈsev.ən/', clockFace(7, 30), 'Bây giờ là bảy giờ rưỡi.', 'It is half past seven.', ["It's half past seven."]],
      ['Quarter past nine', 'chín giờ mười lăm', '/ˈkwɔː.tə pɑːst naɪn/', clockFace(9, 15), 'Bây giờ là chín giờ mười lăm.', 'It is quarter past nine.', ["It's quarter past nine."]],
      ['Quarter to six', 'sáu giờ kém mười lăm', '/ˈkwɔː.tə tə sɪks/', clockFace(5, 45), 'Bây giờ là sáu giờ kém mười lăm.', 'It is quarter to six.', ["It's quarter to six."]],
      ["Three fifteen", "ba giờ mười lăm", "/θriː fɪfˈtiːn/", clockFace(3, 15), "Bây giờ là ba giờ mười lăm.", "It is three fifteen.", ["It's three fifteen."]],
    ]),
    jobs: extraTopic('jobs', 'Jobs & Workplaces', '🧑‍🍳', 'Nói về công việc và nơi làm việc.', 'A/An + nghề + động từ số ít (works, teaches, fixes…).', [
      ['Doctor', 'bác sĩ', '/ˈdɒk.tə/', gradeFour('doctor'), 'Một bác sĩ làm việc ở bệnh viện.', 'A doctor works at a hospital.', ['A doctor works in a hospital.']],
      ['Chef', 'đầu bếp', '/ʃef/', gradeFour('chef'), 'Một đầu bếp làm việc trong nhà bếp.', 'A chef works in a kitchen.'],
      ['Farmer', 'nông dân', '/ˈfɑː.mə/', gradeFour('farmer'), 'Một nông dân làm việc ở nông trại.', 'A farmer works on a farm.'],
      ['Firefighter', 'lính cứu hỏa', '/ˈfaɪəˌfaɪ.tə/', gradeFour('firefighter'), 'Một lính cứu hỏa làm việc ở trạm cứu hỏa.', 'A firefighter works at a fire station.'],
      ['Pilot', 'phi công', '/ˈpaɪ.lət/', gradeFour('pilot'), 'Một phi công lái máy bay.', 'A pilot flies a plane.'],
      ['Dentist', 'nha sĩ', '/ˈden.tɪst/', primary('dentist'), 'Một nha sĩ chăm sóc răng.', 'A dentist takes care of teeth.'],
      ['Teacher', 'giáo viên', '/ˈtiː.tʃə/', gradeFour('teacher'), 'Một giáo viên dạy ở trường.', 'A teacher teaches at a school.'],
      ['Nurse', 'điều dưỡng', '/nɜːs/', jobArt('nurse'), 'Một điều dưỡng chăm sóc người bệnh.', 'A nurse helps sick people.'],
      ['Bus driver', 'tài xế xe buýt', '/ˈbʌs ˌdraɪ.və/', jobArt('bus-driver'), 'Một tài xế xe buýt lái xe buýt.', 'A bus driver drives a bus.'],
      ['Mechanic', 'thợ sửa xe', '/məˈkæn.ɪk/', jobArt('mechanic'), 'Một thợ sửa xe sửa ô tô.', 'A mechanic fixes cars.'],
      ['Baker', 'thợ làm bánh', '/ˈbeɪ.kə/', jobArt('baker'), 'Một thợ làm bánh nướng bánh mì.', 'A baker bakes bread.'],
      ['Police officer', 'cảnh sát', '/pəˈliːs ˌɒf.ɪ.sə/', jobArt('police-officer'), 'Một cảnh sát giữ an toàn cho mọi người.', 'A police officer keeps people safe.'],
      ['Singer', 'ca sĩ', '/ˈsɪŋ.ə/', jobArt('singer'), 'Một ca sĩ hát trên sân khấu.', 'A singer sings on a stage.'],
      ['Dancer', 'vũ công', '/ˈdɑːn.sə/', jobArt('dancer'), 'Một vũ công nhảy theo nhạc.', 'A dancer dances to music.'],
      ['Vet', 'bác sĩ thú y', '/vɛt/', jobArt('vet'), 'Một bác sĩ thú y chăm sóc động vật.', 'A vet takes care of animals.'],
      ['Artist', 'họa sĩ', '/ˈɑː.tɪst/', primary('artist'), 'Một họa sĩ vẽ tranh.', 'An artist paints pictures.'],
      ["Architect", "kiến trúc sư", "/ˈɑːr.kə.tekt/", pencil("jobs/architect", "pencil-20261210"), "Một kiến trúc sư giỏi thiết kế nhà.", "A good architect designs houses."],
      ["Astronaut", "phi hành gia", "/ˈæs.trə.nɑːt/", pencil("jobs/astronaut", "pencil-20261210"), "Một phi hành gia bay vào vũ trụ.", "An astronaut goes into space."],
      ["Carpenter", "thợ mộc", "/ˈkɑːr.pən.tɚ/", pencil("jobs/carpenter", "pencil-20261210"), "Một thợ mộc làm bàn.", "A carpenter makes tables."],
      ["Electrician", "thợ điện", "/ɪˌlekˈtrɪʃ.ən/", pencil("jobs/electrician", "pencil-20261210"), "Một thợ điện giỏi sửa đèn.", "A good electrician fixes lights."],
      ["Gardener", "người làm vườn", "/ˈɡɑːr.dən.ɚ/", pencil("jobs/gardener", "pencil-20261210"), "Một người làm vườn chăm sóc cây.", "A gardener takes care of plants."],
      ["Hairdresser", "thợ làm tóc", "/ˈherˌdres.ɚ/", pencil("jobs/hairdresser", "pencil-20261210"), "Một thợ làm tóc cắt tóc cho mọi người.", "A hairdresser cuts people's hair."],
      ["Librarian", "thủ thư", "/laɪˈbrer.i.ən/", pencil("jobs/librarian", "pencil-20261210"), "Một thủ thư làm việc trong thư viện.", "A librarian works in a library."],
      ["Mail carrier", "nhân viên đưa thư", "/ˈmeɪl ˌker.i.ɚ/", pencil("jobs/mail-carrier", "pencil-20261210"), "Một nhân viên đưa thư giao thư.", "A mail carrier delivers letters."],
      ["Photographer", "nhiếp ảnh gia", "/fəˈtɑː.ɡrə.fɚ/", pencil("jobs/photographer", "pencil-20261210"), "Một nhiếp ảnh gia chụp ảnh.", "A photographer takes photos."],
      ["Plumber", "thợ sửa ống nước", "/ˈplʌm.ɚ/", pencil("jobs/plumber", "pencil-20261210"), "Một thợ sửa ống nước sửa đường ống.", "A plumber fixes pipes."],
    ]),
    music: extraTopic('music', 'Music & Instruments', '🎸', 'Gọi tên nhạc cụ và nói em biết chơi nhạc cụ nào.', 'I can play the + nhạc cụ.', [
      ['Guitar', 'đàn ghi-ta', '/ɡɪˈtɑː/', guitar, 'Tôi biết chơi ghi-ta.', 'I can play the guitar.'],
      ['Piano', 'đàn pi-a-nô', '/piˈæn.əʊ/', gradeFour('play-the-piano'), 'Bạn ấy biết chơi đàn pi-a-nô.', 'She can play the piano.'],
      ['Drum', 'cái trống', '/drʌm/', pencil('toys/drum'), 'Tôi có một cái trống.', 'I have a drum.'],
      ['Flute', 'sáo', '/fluːt/', flute, 'Bạn nam biết thổi sáo.', 'He can play the flute.'],
      ['Trumpet', 'kèn trumpet', '/ˈtrʌm.pɪt/', trumpet, 'Tôi nghe thấy tiếng kèn trumpet.', 'I can hear the trumpet.'],
      ['Tambourine', 'trống lục lạc', '/ˌtæm.bəˈriːn/', tambourine, 'Đây là một chiếc trống lục lạc.', 'This is a tambourine.'],
      ["Banjo", "đàn banjo", "/ˈbæn.dʒoʊ/", pencil("music/banjo", "pencil-20261210"), "Tôi biết chơi đàn banjo.", "I can play the banjo."],
    ]),
    health: extraTopic('health', 'Health & Symptoms', '🩺', 'Nói với người lớn khi em thấy không khỏe.', 'I have a + triệu chứng. / I need to + động từ.', [
      ['Headache', 'đau đầu', '/ˈhed.eɪk/', primary('headache'), 'Tôi bị đau đầu.', 'I have a headache.'],
      ['Toothache', 'đau răng', '/ˈtuːθ.eɪk/', primary('toothache'), 'Tôi bị đau răng.', 'I have a toothache.'],
      ['Sore throat', 'đau họng', '/sɔː θrəʊt/', primary('sore-throat'), 'Tôi bị đau họng.', 'I have a sore throat.'],
      ['Fever', 'sốt', '/ˈfiː.və/', primary('fever'), 'Tôi bị sốt.', 'I have a fever.'],
      ['Rest', 'nghỉ ngơi', '/rest/', primary('rest'), 'Tôi cần nghỉ ngơi.', 'I need to rest.'],
      ['Dentist', 'nha sĩ', '/ˈden.tɪst/', primary('dentist'), 'Tôi cần gặp nha sĩ.', 'I need to see a dentist.'],
      ["Cough", "cơn ho", "/kɑːf/", pencil("health/cough", "pencil-20261210"), "Tôi bị ho.", "I have a cough."],
    ]),
    safety: extraTopic('safety', 'Safety Signs', '⚠️', 'Hiểu biển báo và nói cách giữ an toàn.', 'You must/must not + hành động.', [
      ['Wet floor', 'sàn ướt', '/wet flɔː/', wetFloor, 'Hãy đi cẩn thận trên sàn ướt.', 'Walk carefully on the wet floor.'],
      ['No cycling', 'cấm đi xe đạp', '/nəʊ ˈsaɪ.klɪŋ/', noCycling, 'Bạn không được đi xe đạp ở đây.', 'You must not ride a bike here.', ["You mustn't ride a bike here."]],
      ['Crossing', 'vạch sang đường', '/ˈkrɒs.ɪŋ/', crossing, 'Hãy qua đường ở vạch sang đường.', 'Cross the road at the crossing.'],
      ['Traffic light', 'đèn giao thông', '/ˈtræf.ɪk laɪt/', trafficLight, 'Hãy dừng lại khi đèn giao thông màu đỏ.', 'Stop when the traffic light is red.'],
      ['Helmet', 'mũ bảo hiểm', '/ˈhel.mɪt/', primary('helmet'), 'Bạn phải đội mũ bảo hiểm.', 'You must wear a helmet.'],
      ['Seat belt', 'dây an toàn', '/ˈsiːt belt/', seatBelt, 'Hãy thắt dây an toàn.', 'Fasten your seat belt.'],
      ["Crossing guard", "người hướng dẫn qua đường", "/ˈkrɑː.sɪŋ ɡɑːrd/", pencil("safety/crossing-guard", "pencil-20261210"), "Hãy đợi người hướng dẫn qua đường.", "Wait for the crossing guard."],
    ]),
    plants: extraTopic('plants', 'Plants & Growing', '🌱', 'Gọi tên cây và những thứ cần để trồng cây.', 'Plant / water / look at + đối tượng.', [
      ['Seed', 'hạt giống', '/siːd/', seed, 'Hãy gieo hạt giống.', 'Plant the seed.'],
      ['Soil', 'đất trồng', '/sɔɪl/', soil, 'Hãy tưới nước vào đất.', 'Water the soil.'],
      ['Leaf', 'chiếc lá', '/liːf/', leaf, 'Hãy nhìn chiếc lá xanh.', 'Look at the green leaf.'],
      ['Watering can', 'bình tưới cây', '/ˈwɔː.tər.ɪŋ kæn/', wateringCan, 'Hãy dùng bình tưới cây.', 'Use the watering can.'],
      ['Flower', 'bông hoa', '/ˈflaʊ.ə/', primary('flower'), 'Đây là một bông hoa.', 'This is a flower.'],
      ['Tree', 'cây thân gỗ', '/triː/', primary('tree'), 'Chúng ta hãy trồng một cái cây.', "Let's plant a tree.", ['Let us plant a tree.']],
      ["Sprout", "mầm cây", "/spraʊt/", pencil("plants/sprout", "pencil-20261210"), "Hãy nhìn mầm cây nhỏ.", "Look at the little sprout."],
    ]),
    stories: extraTopic('stories', 'Stories & Characters', '📖', 'Nói về nhân vật, tính cách và đoạn kết của truyện.', 'The character is + tính từ. / The story has + đoạn kết.', [
      ['Story', 'câu chuyện', '/ˈstɔː.ri/', primary('story'), 'Tôi thích câu chuyện này.', 'I like this story.'],
      ['Character', 'nhân vật', '/ˈkær.ək.tə/', primary('character'), 'Cô ấy là nhân vật chính.', 'She is the main character.'],
      ['Ending', 'đoạn kết', '/ˈen.dɪŋ/', primary('ending'), 'Câu chuyện có đoạn kết vui.', 'The story has a happy ending.'],
      ['Brave', 'dũng cảm', '/breɪv/', primary('brave'), 'Nhân vật này rất dũng cảm.', 'This character is very brave.'],
      ['Gentle', 'hiền dịu', '/ˈdʒen.təl/', primary('gentle'), 'Người khổng lồ hiền dịu.', 'The giant is gentle.'],
      ['Book', 'quyển sách', '/bʊk/', pencil('schoolsupplies/book'), 'Hãy mở sách ra và đọc câu chuyện.', 'Open the book and read the story.'],
      ["Fairy tale", "truyện cổ tích", "/ˈfer.i ˌteɪl/", pencil("stories/fairy-tale", "pencil-20261210"), "Tôi thích truyện cổ tích này.", "I like this fairy tale."],
    ]),
    tickets: extraTopic('tickets', 'Travel & Tickets', '🎫', 'Nói về vé, hành lý và nơi khởi hành.', 'I need + vật. / The + phương tiện + leaves at + giờ.', [
      ['Ticket', 'vé', '/ˈtɪk.ɪt/', ticket, 'Tôi cần một vé đi Huế.', 'I need a ticket to Hue.'],
      ['Suitcase', 'va li', '/ˈsuːt.keɪs/', suitcase, 'Va li của tôi nặng.', 'My suitcase is heavy.'],
      ['Passport', 'hộ chiếu', '/ˈpɑːs.pɔːt/', passport, 'Đây là hộ chiếu của tôi.', 'This is my passport.'],
      ['Station', 'nhà ga', '/ˈsteɪ.ʃən/', art('../lop6/assets/images/pencil/unit4/railway-station-v1.webp'), 'Chúng ta hãy gặp nhau ở nhà ga.', "Let's meet at the station.", ['Let us meet at the station.']],
      ['Airport', 'sân bay', '/ˈeə.pɔːt/', primary('airport'), 'Chúng ta đang ở sân bay.', 'We are at the airport.', ["We're at the airport."]],
      ['Bus stop', 'trạm xe buýt', '/ˈbʌs stɒp/', gradeFour('bus-stop'), 'Hãy đợi ở trạm xe buýt.', 'Wait at the bus stop.'],
      ["Luggage tag", "thẻ hành lý", "/ˈlʌɡ.ɪdʒ tæɡ/", pencil("tickets/luggage-tag", "pencil-20261210"), "Tôi cần một thẻ hành lý.", "I need a luggage tag."],
    ]),
    cooking: extraTopic('cooking', 'Cooking & Recipes', '🥣', 'Đọc nguyên liệu và làm theo các bước nấu ăn.', 'Add / pour / put + nguyên liệu.', [
      ['Bowl', 'cái bát', '/bəʊl/', primary('bowl'), 'Hãy cho gạo vào bát.', 'Put the rice in the bowl.', ['Put the rice into the bowl.']],
      ['Egg', 'quả trứng', '/eɡ/', pencil('fooddrinks/egg'), 'Hãy đập một quả trứng vào bát.', 'Crack an egg into the bowl.'],
      ['Milk', 'sữa', '/mɪlk/', pencil('fooddrinks/milk'), 'Hãy rót sữa vào bát.', 'Pour the milk into the bowl.'],
      ['Bread', 'bánh mì', '/bred/', pencil('fooddrinks/bread'), 'Hãy cắt hai lát bánh mì.', 'Cut two slices of bread.'],
      ['Rice', 'cơm, gạo', '/raɪs/', pencil('fooddrinks/rice'), 'Cơm đã chín rồi.', 'The rice is ready.'],
      ['Water', 'nước', '/ˈwɔː.tə/', pencil('fooddrinks/water'), 'Hãy thêm một cốc nước.', 'Add a cup of water.'],
      ["Stir", "khuấy", "/stɝː/", pencil("cooking/stir", "pencil-20261210"), "Hãy khuấy hỗn hợp bột.", "Stir the batter."],
    ]),
    celebrations: extraTopic('celebrations', 'Celebrations & Traditions', '🏮', 'Nói về hoạt động và đồ vật trong dịp lễ.', 'We + hoạt động. / I have + đồ vật.', [
      ['Lantern', 'đèn lồng', '/ˈlæn.tən/', lantern, 'Chúng tôi rước đèn lồng vào dịp Trung thu.', 'We carry lanterns at the Mid-Autumn Festival.'],
      ['Present', 'món quà', '/ˈprez.ənt/', primary('present'), 'Tôi có một món quà cho bạn.', 'I have a present for you.'],
      ['Balloon', 'bóng bay', '/bəˈluːn/', primary('balloon'), 'Hãy trang trí phòng bằng bóng bay.', "Let's decorate the room with balloons.", ['Let us decorate the room with balloons.']],
      ['Invitation', 'thiệp mời', '/ˌɪn.vɪˈteɪ.ʃən/', primary('invitation'), 'Tôi có thiệp mời dự tiệc.', 'I have an invitation to the party.'],
      ['Cake', 'bánh kem', '/keɪk/', pencil('fooddrinks/cake'), 'Chúng tôi ăn bánh kem trong bữa tiệc.', 'We eat cake at the party.'],
      ['Fireworks', 'pháo hoa', '/ˈfaɪə.wɜːks/', art('../lop6/assets/images/pencil/unit6/fireworks-v1.webp'), 'Chúng tôi xem pháo hoa vào đêm giao thừa.', "We watch fireworks on New Year's Eve."],
      ["Birthday card", "thiệp sinh nhật", "/ˈbɝːθ.deɪ kɑːrd/", pencil("celebrations/birthday-card", "pencil-20261210"), "Tôi có một tấm thiệp sinh nhật cho bạn.", "I have a birthday card for you."],
    ]),
    adjectives: make('adjectives','Basic Adjectives','⭐','Tính từ để miêu tả đồ vật','The + vật + is + tính từ.',adjectives,adjectiveSentences),
    shapes: make('shapes','Shapes','🔷','Nhận biết các hình cơ bản','It is a/an + tên hình.',shapes,names(shapes).map(([id, meaning]) => [id,`Đây là ${meaning}.`,`It is ${id === 'oval' ? 'an' : 'a'} ${id}.`])),
    toys: make('toys','Toys','🧸','Đồ chơi quen thuộc quanh em','I have a/an + đồ chơi; với nhiều món dùng some.',toys,names(toys).map(([id, meaning]) => [id,`Tôi có ${meaning}.`,`I have ${id === 'blocks' ? 'some ' : 'a '}${id === 'yo-yo' ? 'yo-yo' : id.replaceAll('-', ' ')}.`])),
    weather: make('weather','Weather','☀️','Nói về thời tiết hôm nay','It is + thời tiết + today.',weather,names(weather).map(([id, meaning]) => [id,`Hôm nay trời ${meaning}.`,`It is ${id} today.`])),
    rooms: make('rooms','Rooms in a House','🏡','Các phòng quen thuộc trong nhà','This is the + tên phòng.',rooms,names(rooms).map(([id, meaning]) => [id,`Đây là ${meaning}.`,`This is the ${id.replaceAll('-', ' ')}.`])),
    transport: make('transport','Transport','🚲','Tên các phương tiện đi lại','This is a + phương tiện.',transport,names(transport).map(([id, meaning]) => [id,`Đây là ${meaning}.`,`This is a ${id}.`]))
  };
  for (const topic of Object.values(catalog)) {
    topic.sentenceRoundLimit = 8;
    topic.sentenceExampleLimit = topic.questions.length;
  }
  const countryAudio = 'shared/answer-audio/countries-adam-20261213';
  catalog.countries.wordRecordings = Object.fromEntries(countryRows.flatMap(([name, , , , sentence]) => {
    const file = `${countrySlug(name)}.mp3`;
    return [
      [name.toLowerCase(), `${countryAudio}/${file}`],
      [sentence.toLowerCase(), `${countryAudio}/sentences/${file}`],
    ];
  }));
  catalog.jobs.wordRecordings = {
    farmer: 'shared/answer-audio/adam-grade2-grade3-20261114/farmer-v2.mp3',
    teacher: 'shared/answer-audio/adam-grade2-grade3-20261114/teacher.mp3',
    nurse: 'shared/answer-audio/adam-grade2-grade3-20261114/nurse.mp3',
    'bus driver': 'shared/answer-audio/adam-grade2-grade3-20261114/bus-driver.mp3',
    mechanic: 'shared/answer-audio/adam-grade2-grade3-20261114/mechanic.mp3',
    vet: 'shared/answer-audio/grade2-adam-turbo-20261210/vet-v2.mp3',
    artist: 'shared/answer-audio/jobs-adam-20261114/artist.mp3',
    baker: 'shared/answer-audio/jobs-adam-20261114/baker.mp3',
    'police officer': 'shared/answer-audio/jobs-adam-20261114/police-officer.mp3',
    singer: 'shared/answer-audio/jobs-adam-20261114/singer.mp3',
    dancer: 'shared/answer-audio/jobs-adam-20261114/dancer.mp3'
  };
  catalog.music.wordRecordings = {
    flute: 'shared/answer-audio/grade2-adam-turbo-20261210/flute-v2.mp3'
  };
  catalog.celebrations.wordRecordings = {
    lantern: 'shared/answer-audio/celebrations-adam-20261114/lantern.mp3',
    invitation: 'shared/answer-audio/celebrations-adam-20261114/invitation.mp3'
  };
  window.grade2ExtendedTopics = Object.freeze(catalog);
})();
