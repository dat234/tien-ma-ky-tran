'use strict';
/* ===== CỐT TRUYỆN: mở đầu game, mở và kết mỗi chương, lời thoại trước boss, hồi kết =====
   Mỗi câu là [người nói, lời]. Người nói: '' = dẫn truyện · '@' = nhân vật chính · '#' = trưởng làng của map
   · '!' = boss của map · còn lại là tên viết sẵn.
   Trong lời thoại: {ten} tên nhân vật chính, {he} hệ của nhân vật chính, {ban1} {ban2} hai đồng hành. */

const PROLOGUE = [
  ['', 'Thuở trời đất còn một dải, Ma Vương Hắc Uyên từ khe nứt dưới đáy thế giới bò lên. Nơi bóng hắn đi qua, sông đổi màu, thú hóa yêu, người chết không được ngủ yên.'],
  ['', 'Tiên nhân phương Đông và pháp sư phương Tây vốn chẳng ưa nhau. Lần đầu tiên, họ đứng chung một vòng tròn, lấy chín mảnh trận đồ dựng nên Cửu Thiên Linh Trận, đè Ma Vương xuống vực sâu.'],
  ['', 'Ngàn năm trôi qua. Người ta quên mất vì sao mình được sống yên, hai phương lại quay lưng với nhau.'],
  ['', 'Đêm nay, bầu trời nứt một đường đỏ. Linh Trận vỡ. Chín mảnh trận đồ rơi rải khắp nhân gian.'],
  ['', 'Ở Làng Thanh Vân hẻo lánh, một người trẻ tên {ten} bỗng thấy linh căn hệ {he} trong mình bừng tỉnh.'],
  ['@', 'Tay ta... nóng ran. Thứ này là gì? Và tiếng sói tru ngoài kia sao nghe lạ thế?'],
];

const CHAPTERS = [
  { title: 'Trăng máu trên Thanh Vân',
    intro: [
      ['', 'Ba ngày sau đêm trời nứt, đàn sói trên núi mắt đỏ rực, kéo xuống tận chuồng gia súc.'],
      ['#', '{ten}, lão đã giấu con chuyện này mười tám năm. Con không sinh ra ở làng. Lão nhặt được con dưới chân một tấm bia trận cũ.'],
      ['@', 'Vậy ra sức mạnh này... không phải tự nhiên mà có?'],
      ['#', 'Lão không biết. Lão chỉ biết trên bầy sói có ấn đen, đúng như điều sách cổ nói về ngày Linh Trận vỡ. Làng này cần con.'],
    ],
    boss: [
      ['!', 'GRRR... Thứ sáng trong bụng ta... ngươi cũng ngửi thấy nó sao?'],
      ['@', 'Con sói đầu đàn từng không bao giờ đụng tới người. Kẻ nào đã làm mày ra thế này?'],
      ['', 'Trăng chuyển sang màu máu. Lang Vương Hắc Nha chồm tới.'],
    ],
    outro: [
      ['', 'Hắc Nha gục xuống. Ấn đen tan đi, trong mắt nó thoáng lại vẻ hiền của con thú giữ núi, rồi khép lại.'],
      ['', 'Từ bụng sói lăn ra một mảnh ngọc khắc đầy phù văn: mảnh trận đồ thứ nhất.'],
      ['#', 'Một mảnh ở đây, thì còn tám mảnh ngoài kia. Kẻ gieo ấn đen cũng đang đi tìm. Con phải nhanh hơn hắn.'],
      ['@', 'Con sẽ đi. Dấu ấn trên bầy thú dẫn về phía Mê Vụ Lâm.'],
    ] },
  { title: 'Khu rừng không còn nhớ mình',
    intro: [
      ['', 'Mê Vụ Lâm quanh năm phủ sương. Xưa kia, người lạc đường chỉ cần gọi một tiếng, cành cây sẽ rẽ lối đưa về.'],
      ['#', 'Giờ gọi là có tiếng đáp, nhưng đi theo thì không bao giờ về nữa. Cậu còn muốn vào không?'],
      ['@', 'Mảnh trận đồ trong tay tôi đang rung. Mảnh thứ hai ở sâu trong đó.'],
      ['#', 'Thế thì buộc dây đỏ này vào cổ tay. Và nhớ: thứ gì gọi đúng tên cậu thì đừng trả lời.'],
    ],
    boss: [
      ['!', 'Vạn năm ta che mưa cho tổ tiên các ngươi. Các ngươi trả ơn bằng rìu và lửa.'],
      ['@', 'Đó không phải lời của ngài. Ma khí đang nói thay ngài.'],
      ['!', 'Thế thì... hãy đốn ta xuống... trước khi ta quên nốt...'],
    ],
    outro: [
      ['', 'Thân cây vạn năm nứt toác. Sương tan, lần đầu sau nhiều tháng nắng chạm được xuống đất rừng.'],
      ['Thụ Yêu', 'Cảm ơn. Giữ lấy mảnh ngọc này. Kẻ đóng ấn lên ta mặc áo choàng phương Tây, nhưng mang hơi thở của vực sâu.'],
      ['@', 'Một người phương Tây?'],
      ['Thụ Yêu', 'Hắn đi về phía núi lửa. Hãy đến đó... trước khi địa mạch bị nhuộm đen.'],
    ] },
  { title: 'Lửa núi phản chủ',
    intro: [
      ['', 'Thôn Thợ Rèn mấy trăm năm sống nhờ lửa núi. Từ hôm trời nứt, lửa núi quay sang nuốt người.'],
      ['#', 'Thanh sắt ta rèn ba mươi năm chưa hỏng một lần, nay vào lò là hóa đen. Trên đỉnh núi có kẻ đang cho lửa uống máu.'],
      ['Học giả Elena', 'Xin lỗi chen ngang. Tôi là Elena, đến từ Arcania. Tôi đi tìm người đã đánh cắp sách trận đồ của học viện... và có vẻ tôi tìm được người đang gom lại nó.'],
      ['@', 'Cô biết cách ghép chín mảnh?'],
      ['Học giả Elena', 'Biết một nửa. Nửa kia nằm trong đầu thầy tôi, mà thầy tôi đã mất tích.'],
    ],
    boss: [
      ['!', 'Hai mảnh trên người ngươi đang gọi mảnh của ta. Tự dâng tới, đỡ công ta đi tìm.'],
      ['Học giả Elena', 'Cẩn thận! Hắn là tướng tiên phong của Hắc Uyên.'],
      ['@', 'Lò rèn của cả thôn không phải tế đàn của ngươi.'],
    ],
    outro: [
      ['', 'Viêm Ma Tướng tan thành tro. Lửa núi dịu xuống, trở lại màu đỏ ấm của lò rèn.'],
      ['Viêm Ma Tướng', 'Đắc ý đi... Chủ nhân ta chỉ cần ngươi gom đủ chín mảnh... rồi lấy một lần...'],
      ['{ban1}', 'Đánh khá đấy. Ta theo hơi nóng của tên ma tướng tới đây, ai ngờ bị người khác hớt tay trên.'],
      ['{ban1}', 'Đường phía trước một mình ngươi gánh không nổi. Cho ta đi cùng.'],
      ['@', 'Được. Có thêm người thì thêm một đường sống. Mảnh thứ tư đang chỉ về phương bắc.'],
    ] },
  { title: 'Giấc mơ của Băng Long',
    intro: [
      ['', 'Hàn Băng Cốc mới đầu thu mà tuyết đã ngập mái nhà. Đêm đêm, dưới lớp băng vọng lên tiếng khóc của một con rồng.'],
      ['#', 'Long thần che chở bản này mười đời. Nó chưa từng đòi gì, chỉ ngủ. Giờ nó trở mình, và cả thung lũng đông cứng.'],
      ['Tiên linh băng', 'Chủ nhân ta không giận. Ngài đang gặp ác mộng. Kẻ áo choàng đen đã gieo nó vào đầu ngài.'],
      ['@', 'Lại là kẻ áo choàng đen. Chúng ta sẽ đánh thức ngài ấy.'],
    ],
    boss: [
      ['!', 'LẠNH... TỐI... AI... AI ĐANG Ở TRONG ĐẦU TA?!'],
      ['Tiên linh băng', 'Ngài không nhận ra con nữa. Xin người, đánh thật mạnh... đau mới tỉnh được.'],
    ],
    outro: [
      ['', 'Băng Long đổ xuống mặt hồ. Vệt đen trong đôi mắt khổng lồ tan dần.'],
      ['Băng Long', 'Ta mơ thấy mình cắn nát bản làng ta thề bảo vệ... Cảm ơn ngươi đã không để giấc mơ thành thật.'],
      ['Băng Long', 'Mảnh ngọc này ta giữ từ ngày lập trận. Hôm đó có chín người đứng trong vòng tròn. Một người đã khóc, vì biết trận này sẽ không trụ được mãi.'],
      ['@', 'Ngài biết cách làm cho nó trụ mãi không?'],
      ['Băng Long', 'Không. Hãy hỏi sấm sét. Trên cao nguyên có kẻ đã chứng kiến nhiều hơn ta.'],
    ] },
  { title: 'Thiên kiếp trên cao nguyên',
    intro: [
      ['', 'Lôi Đình Cao Nguyên, nơi tu sĩ đến độ kiếp. Sét ở đây đánh theo công đức, nay đánh bừa cả người chăn cừu.'],
      ['#', 'Bò cừu của tôi cháy mất một nửa. Đạo trưởng Huyền bảo trời đang tìm người, mà tìm chưa ra nên cứ đánh đại.'],
      ['Đạo trưởng Huyền', 'Bần đạo đợi ngươi đã lâu. Bốn mảnh trận đồ trong người ngươi sáng đến mức đứng cách trăm dặm cũng thấy.'],
      ['Đạo trưởng Huyền', 'Lôi Thú Kỳ Lân giữ mảnh thứ năm. Nó chưa nhiễm ma. Nó chỉ không tin ngươi xứng.'],
    ],
    boss: [
      ['!', 'Ngàn năm trước ta thấy chín người đổi mạng dựng trận. Ngươi dựa vào đâu mà đòi nối việc của họ?'],
      ['@', 'Ta không dám so với họ. Nhưng phía sau ta là những người không tự đánh được.'],
      ['!', 'Lời hay ai cũng nói được. Đỡ thiên kiếp đã.'],
    ],
    outro: [
      ['', 'Sấm ngừng. Kỳ Lân cúi đầu, đặt mảnh ngọc thứ năm xuống trước chân {ten}.'],
      ['Lôi Thú', 'Ngươi qua. Nghe cho kỹ: Hắc Uyên chưa ra hẳn khỏi vực. Hắn cần đủ chín mảnh để xé nốt phong ấn.'],
      ['@', 'Vậy là ta càng gom, hắn càng gần mục tiêu?'],
      ['Lôi Thú', 'Đúng. Hoặc ngươi thành người hàn trận, hoặc thành kẻ dâng chìa khóa. Không có đường thứ ba.'],
    ] },
  { title: 'Vị vua không chịu chết',
    intro: [
      ['', 'Hoàng Sa Đại Mạc chôn một vương triều say mê trường sinh. Đêm nay cát tự rút, kim tự tháp trồi lên.'],
      ['#', 'Bà già này nghe chuyện ông vua đó từ hồi còn bé. Ổng sợ chết đến mức đem cả triều đình chôn theo làm lính gác.'],
      ['Nhà khảo cổ Amir', 'Mảnh thứ sáu nằm trong quan tài vàng. Có điều, người nằm trong đó vừa tự mở nắp.'],
      ['@', 'Ai đó đã hứa với ông ta thứ ông ta thèm nhất.'],
    ],
    boss: [
      ['!', 'Ba nghìn năm trong bóng tối. Hắc Uyên hứa cho ta thịt da, hơi thở, và ngai vàng.'],
      ['@', 'Hắn hứa cho ngươi sống, hay chỉ cho ngươi không được chết?'],
      ['!', '...Im đi. Máu ngươi sẽ trả lời!'],
    ],
    outro: [
      ['', 'Thân xác Pharaoh rã thành cát. Lần này ông không cố gượng dậy nữa.'],
      ['Pharaoh', 'Thì ra... được ngủ... cũng không đáng sợ...'],
      ['{ban2}', 'Ta bị nhốt trong hầm mộ này cả tháng vì đuổi theo mảnh ngọc. Nợ các ngươi một mạng.'],
      ['{ban2}', 'Ba hệ Hỏa, Băng, Lôi đứng cùng một chỗ... sư phụ ta từng nói đó là điềm lành.'],
      ['@', 'Điềm lành hay không thì đi tiếp mới biết. Mảnh thứ bảy ở dưới đáy biển.'],
    ] },
  { title: 'Sóng đen ở Long Cung',
    intro: [
      ['', 'Làng Chài Triều Âm. Thuyền trôi về bến, lưới còn nguyên, người thì không.'],
      ['#', 'Lão thần là Quy Thừa Tướng, chạy được lên bờ nhờ cái mai dày. Thái tử đã giam Long Nữ, cướp ngôi, dâng biển cho ma quân.'],
      ['@', 'Vì sao một thái tử lại bán cả biển của mình?'],
      ['#', 'Vì Long Vương định truyền ngôi cho em gái. Ma Vương chỉ cần nói đúng một câu vào đúng chỗ đau.'],
    ],
    boss: [
      ['!', 'Phụ vương chưa từng nhìn ta lấy một lần. Giờ cả đại dương phải ngước nhìn.'],
      ['Long Nữ', 'Huynh trưởng, dừng lại đi. Huynh không thua muội, huynh thua chính mình.'],
      ['!', 'CÂM MỒM! Chết đuối hết đi!'],
    ],
    outro: [
      ['', 'Nghiệt Long chìm xuống rãnh sâu. Nước biển trong trở lại, san hô đen bắt đầu lên màu.'],
      ['Long Nữ', 'Mảnh thứ bảy đây. Trước khi mất lý trí, huynh ấy nhắc một cái tên: Malakar.'],
      ['Học giả Elena', '...Không thể nào. Malakar là thầy tôi.'],
      ['@', 'Áo choàng phương Tây, sách trận đồ bị mất. Elena, chúng ta phải về Arcania.'],
    ] },
  { title: 'Người thầy áo đen',
    intro: [
      ['', 'Arcania, kinh đô ma pháp. Những ngọn tháp vẫn đứng đó, nhưng đèn trong thành chỉ còn đèn ma trơi.'],
      ['Học giả Elena', 'Hồi nhỏ tôi hay trốn trong thư viện. Thầy bắt gặp, không mắng, chỉ đưa thêm một cây nến.'],
      ['#', 'Đại Pháp Sư từng cứu thành này khỏi dịch bệnh. Rồi vợ con ông ấy chết đúng trong trận dịch đó. Từ ấy ông khóa mình trên tháp.'],
      ['@', 'Lên tháp thôi. Elena, nếu cô không muốn đối mặt...'],
      ['Học giả Elena', 'Tôi phải đối mặt. Còn có người gọi ông ấy là thầy thì ông ấy còn đường về.'],
    ],
    boss: [
      ['!', 'Linh Trận phong được Ma Vương, nhưng cũng phong luôn cửa luân hồi. Vợ con ta kẹt ở giữa suốt bấy nhiêu năm!'],
      ['@', 'Nên ông đập vỡ nó, mặc cho cả thế giới chịu thay?'],
      ['!', 'Đổi lại là ngươi, ngươi cũng sẽ làm thế. Giờ thì đưa bảy mảnh đây.'],
    ],
    outro: [
      ['', 'Pháp trượng gãy. Malakar ngồi bệt giữa đại sảnh, trông chỉ còn là một ông lão.'],
      ['Malakar', 'Hắn cho ta nghe giọng con gái. Ta biết là giả... mà vẫn không nỡ ngừng nghe.'],
      ['Malakar', 'Cầm lấy mảnh thứ tám, và nghe lời tiên tri ta đã giấu: Linh Trận chỉ lành khi Hỏa, Băng, Lôi hợp nhất. Mảnh cuối ở trên trời.'],
      ['Học giả Elena', 'Thầy ở lại giữ thư viện đi. Khi nào xong việc, con mang nến về.'],
    ] },
  { title: 'Trời cũng biết sa ngã',
    intro: [
      ['', 'Đảo bay trên biển mây. Vườn đào cháy xém, hạc tiên phát cuồng, thiên binh quay giáo.'],
      ['#', 'Người vừa phi thăng lên được tới đây, ngàn năm mới có một. Tiếc là ngươi đến đúng lúc nhà trời đang nát.'],
      ['@', 'Mảnh cuối cùng ở đâu?'],
      ['#', 'Trên ngai. Tiên Đế đang ngồi lên nó. Ngài sợ Hắc Uyên đến mức quyết định bắt tay trước.'],
    ],
    boss: [
      ['!', 'Trẫm đã tính vạn quẻ. Quẻ nào thiên giới cũng thua. Hàng sớm thì còn giữ được ngai.'],
      ['@', 'Ngài tính vạn quẻ, có quẻ nào ngài chịu đứng lên đánh không?'],
      ['!', 'Hỗn xược! Trẫm cho ngươi biết thế nào là trời.'],
    ],
    outro: [
      ['', 'Mũ miện rơi lăn trên bậc ngọc. Ba trăm thiên binh trung nghĩa gõ giáo vang trời.'],
      ['Tiên Đế', 'Trong vạn quẻ... không có quẻ nào tính đến ngươi.'],
      ['', 'Chín mảnh trận đồ hợp lại trong tay {ten}. Cùng lúc đó, ở tận cùng Tiên Giới, Thiên Ma Điện trồi lên giữa mây đỏ.'],
      ['@', 'Ma khí đã lan khắp Tiên Giới. Phải quét sạch nó trên đường tới Thiên Ma Điện.'],
    ] },
  { title: 'Chín mảnh trận đồ',
    intro: [
      ['', 'Dưới chân Thiên Ma Điện, cờ tiên và cờ pháp sư lần đầu cắm chung một doanh trại sau ngàn năm.'],
      ['#', 'Thợ rèn, thợ săn, long tộc, tu sĩ... ai cũng nói nợ ngươi một lần. Họ đến trả.'],
      ['Trưởng làng Mộc', 'Lão già rồi, không đánh được. Lão chỉ đến để con nhớ là còn có chỗ mà về.'],
      ['@', 'Con nhớ. Đánh xong, con về ăn cơm.'],
    ],
    boss: [
      ['!', 'Ta để ngươi đi từng bước. Mỗi con quái ngươi giết, mỗi mảnh ngươi nhặt, đều là đang gom hộ ta.'],
      ['@', 'Ta biết. Lôi Thú đã nói rồi: hoặc dâng chìa khóa, hoặc hàn lại cửa.'],
      ['{ban1}', 'Hỏa, Băng, Lôi đủ cả đây.'],
      ['!', 'Vậy thì ta nghiền cả ba. CHÍN MẢNH TRẬN ĐỒ... ĐƯA ĐÂY!'],
    ],
    outro: [
      ['', 'Hắc Uyên gào lên, thân hình tan thành khói đen bị hút ngược về khe nứt.'],
      ['', 'Chín mảnh ngọc bay lên, xoay quanh ba luồng sáng Hỏa, Băng, Lôi. Cửu Thiên Linh Trận khép lại, lần này không còn đường nứt.'],
      ['Ma Vương', 'Bóng tối... nằm trong lòng người... Ta sẽ còn được gọi tên...'],
      ['@', 'Thì sẽ còn người đứng lên.'],
    ] },
];

CHAPTERS.push(...NEW_MAPS.map(m => m.chapter));
const EPILOGUE = [
  ['', 'Mùa xuân năm sau, người Arcania sang Thanh Vân học trồng linh thảo, trẻ làng chài theo thuyền sang phương Tây học chữ cổ.'],
  ['', 'Trận mới chừa lại một cửa nhỏ cho luân hồi. Một đêm, có ông lão trên tháp Arcania mơ thấy con gái vẫy tay chào rồi đi.'],
  ['Trưởng làng Mộc', 'Cơm nguội ba lần rồi đấy. Anh hùng thì cũng phải rửa tay trước khi ngồi vào mâm.'],
  ['@', 'Con về rồi đây.'],
  ['', 'HẾT TIÊN GIỚI. Nhưng đêm ấy, trên tận trời cao, một cánh cổng vàng lặng lẽ mở ra: Thần Giới đang chờ.'],
];

/* ----- Trình chiếu ----- */
const STORY_ALLY = n => Object.values(HEROES).filter(h => h.starter && h.id !== S.heroes[0])[n];

function storyText(text) {
  const hero = HEROES[S.heroes[0]];
  return text.replace(/\{ten\}/g, hero.name).replace(/\{he\}/g, ELEMENTS[hero.el].name)
    .replace(/\{ban1\}/g, STORY_ALLY(0).name).replace(/\{ban2\}/g, STORY_ALLY(1).name);
}

function storySpeaker(who, areaId) {
  const area = AREAS[areaId];
  const face = id => ({ name: HEROES[id].name, art: heroArt(id) });
  if (!who) return { name: '', art: '' };
  if (who === '@') return face(S.heroes[0]);
  if (who === '{ban1}') return face(STORY_ALLY(0).id);
  if (who === '{ban2}') return face(STORY_ALLY(1).id);
  if (who === '#') return { name: CHIEFS[areaId], art: chiefArt(areaId) };
  if (who === '!') {
    const [name, icon, el] = area.boss;
    return { name, art: unitArt({ name, icon, el, rank: 'boss' }) };
  }
  return { name: who, art: '' };
}

/** Chiếu một đoạn truyện. Bấm "Bỏ qua" (hoặc Esc) để nhảy hết đoạn. */
function cutscene(lines, { areaId = 0, heading = '', last = 'Tiếp tục ▸' } = {}, done = () => {}) {
  let i = 0;
  const el = document.createElement('div');
  el.className = 'cutscene';
  el.style.backgroundImage = `url('${sceneArt(areaId)}')`;
  const show = () => {
    const [who, text] = lines[i], sp = storySpeaker(who, areaId);
    el.innerHTML = `<h2>${heading}</h2>
      <div class="cs-box ${who ? (who === '!' ? 'foe' : '') : 'narrate'}">
        ${sp.art ? `<img src="${sp.art}" alt="">` : ''}
        <div>${sp.name ? `<h3>${sp.name}</h3>` : ''}<p>${storyText(text)}</p></div>
        <footer><small>${i + 1}/${lines.length}</small><button data-s="skip">Bỏ qua ⏭</button><button class="gold" data-s="next">${i < lines.length - 1 ? 'Tiếp ▸' : last}</button></footer>
      </div>`;
  };
  const close = () => { removeEventListener('keydown', key, true); el.remove(); done(); };
  const next = () => (++i < lines.length ? show() : close());
  const key = e => {
    if (!el.isConnected) return removeEventListener('keydown', key, true);
    if (!['Enter', ' ', 'Escape'].includes(e.key)) return;
    e.preventDefault(); e.stopPropagation();
    e.key === 'Escape' ? close() : next();
  };
  el.onclick = e => {
    const b = e.target.closest('[data-s]');
    if (b && b.dataset.s === 'skip') return close();
    next();
  };
  addEventListener('keydown', key, true);
  show();
  document.body.appendChild(el);
}

const chapterHeading = (id, part) => `${REALMS[realmOf(id)].name} · Chương ${orderPos(id) + 1} · ${CHAPTERS[id].title}${part ? ` <small>${part}</small>` : ''}`;
const storyFlags = () => (S.story = S.story || {});

/** Chiếu đoạn truyện nếu tài khoản này chưa xem, xong thì chạy tiếp `done`. */
function storyOnce(key, play, done = () => {}) {
  if (storyFlags()[key]) return done();
  storyFlags()[key] = true; save();
  play(done);
}

const playPrologue = done => cutscene(PROLOGUE, { heading: 'Khai màn · Đêm trời nứt', last: 'Vào chương 1 ▸' }, done);
const playIntro = (id, done) => cutscene(CHAPTERS[id].intro, { areaId: id, heading: chapterHeading(id, 'Mở đầu'), last: `Đến ${AREAS[id].village} ▸` }, done);
const playBoss = (id, done) => cutscene(CHAPTERS[id].boss, { areaId: id, heading: chapterHeading(id, 'Quyết chiến'), last: 'Vào trận ⚔' }, done);
const playEpilogue = done => cutscene(EPILOGUE, { areaId: 0, heading: 'Hồi kết Tiên Giới · Đường về', last: 'Hoàn tất ▸' }, done);
const playFinale = done => cutscene(FINAL_EPILOGUE, { areaId: 29, heading: 'Đại kết cục · Ba giới thái bình', last: 'Hoàn tất ▸' }, done);
const ENDINGS = { 9: playEpilogue, 29: playFinale };
function playOutro(id, done) {
  const end = ENDINGS[id];
  cutscene(CHAPTERS[id].outro, { areaId: id, heading: chapterHeading(id, 'Kết chương'), last: end ? 'Hồi kết ▸' : 'Khép chương ▸' },
    end ? () => end(done) : done);
}

/* ----- Sử ký: đọc lại những đoạn đã mở ----- */
function storyBook() {
  const handlers = {}, seen = storyFlags();
  const button = (key, label, open, play) => {
    if (!open) return `<button disabled>🔒 ${label}</button>`;
    handlers[key] = () => play(storyBook);
    return `<button data-m="${key}">${label}</button>`;
  };
  const chapters = AREA_ORDER.map(id => [CHAPTERS[id], id]).map(([c, id]) => {
    const beaten = !!S.cleared[AREAS[id].quests[9].id], any = S.admin || beaten || seen[`i${id}`];
    return `<div class="job"><div><b>Chương ${orderPos(id) + 1} · ${any ? c.title : '???'}</b><small>${AREAS[id].name}</small></div>
      <span class="parts">${button(`i${id}`, 'Mở đầu', any, d => playIntro(id, d))}
      ${button(`b${id}`, 'Trước boss', S.admin || beaten || seen[`b${id}`], d => playBoss(id, d))}
      ${button(`o${id}`, 'Kết', S.admin || beaten, d => playOutro(id, d))}</span></div>`;
  }).join('');
  const m = modal(`<h3>📖 Sử ký</h3><div class="jobs">
    <div class="job"><div><b>Khai màn</b><small>Đêm trời nứt</small></div><span class="parts">${button('pro', 'Đọc', true, playPrologue)}</span></div>
    ${chapters}</div><div class="row"><button class="gold" data-m="no">Đóng</button></div>`, handlers);
  m.classList.add('board', 'book');
}
