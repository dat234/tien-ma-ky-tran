'use strict';
/* ===== THẾ GIỚI: 30 map trên ba giới (10 map gốc ở đây, 20 map mới ở realms.js), mỗi map một làng, một mạch truyện và 10 nhiệm vụ =====
   Quái: [tên, hình dạng, hệ]. Nhiệm vụ: [tên, người nói, lời thoại]. Nhiệm vụ 5 là tướng giữ ải, nhiệm vụ 10 là boss. */

const MAP_DATA = [
  { name: 'Thanh Vân Sơn', village: 'Làng Thanh Vân', theme: 'bamboo', icon: '🎋', color: '#4fbf7a', pos: [29, 89],
    desc: 'Quê nhà yên ả giữa rừng trúc, nơi mọi chuyện bắt đầu.',
    mobs: [['Yêu Lang', '🐺', 'ice'], ['Hỏa Hồ', '🦊', 'fire'], ['Độc Chu', '🕷️', 'thunder'], ['Trúc Xà', '🐍', 'wood'], ['Lợn Rừng Yêu', '🐗', 'earth']],
    mini: ['Chu Mẫu Tơ Tím', '🕷️', 'thunder'], boss: ['Lang Vương Hắc Nha', '🐺', 'ice'],
    quests: [
      ['Tiếng tru trong đêm', 'Trưởng làng Mộc', 'Cửu Thiên Linh Trận vỡ rồi. Yêu khí tràn xuống làng, đêm qua sói đã bắt mất gia súc.'],
      ['Gùi thuốc bỏ lại', 'Dược sư Liễu', 'Ta đánh rơi gùi thuốc khi chạy khỏi bầy cáo lửa. Không có thuốc, người bị thương khó qua khỏi.'],
      ['Giếng nước nhiễm độc', 'Thôn nữ Tiểu Mai', 'Nước giếng đổi màu tím. Có thứ gì đó nhả độc ở đầu nguồn.'],
      ['Đường trúc bị chặn', 'Thợ săn A Lực', 'Rừng trúc giờ đầy yêu thú, thương đội không vào được làng.'],
      ['Tổ nhện đầu nguồn', 'Thợ săn A Lực', 'Tìm ra rồi: một con nhện mẹ to bằng gian nhà. Cẩn thận tơ của nó.'],
      ['Lửa cháy kho thóc', 'Trưởng làng Mộc', 'Hồ ly lửa đốt kho thóc! Mùa đông này làng sống bằng gì đây?'],
      ['Dấu ấn lạ', 'Dược sư Liễu', 'Trên xác yêu thú có ấn ký đen. Chúng không tự đến, có kẻ sai khiến.'],
      ['Đứa trẻ lạc rừng', 'Mẹ của Đậu', 'Con tôi vào rừng nhặt măng chưa về. Xin thiếu hiệp cứu cháu!'],
      ['Đêm trăng máu', 'Trưởng làng Mộc', 'Trăng đỏ lên, bầy sói sẽ tổng tấn công. Giữ lấy cổng làng!'],
      ['Lang Vương Hắc Nha', 'Lang Vương', 'Gừừ... Mảnh trận đồ đầu tiên ở trong bụng ta. Dám đến lấy không?'],
    ] },
  { name: 'Mê Vụ Lâm', village: 'Trại Tiều Phu', theme: 'forest', icon: '🌲', color: '#5a8f7b', pos: [70, 82],
    desc: 'Rừng sương mù quanh năm, người đi vào thường quên đường về.',
    mobs: [['Oán Linh', '👻', 'thunder'], ['Dơi Máu', '🦇', 'fire'], ['Mộc Yêu', '🌳', 'wood'], ['Nấm Độc Tinh', '🍄', 'poison'], ['Cú Mèo Quỷ', '🦉', 'dark']],
    mini: ['Vu Bà Đầm Lầy', '🧙‍♀️', 'fire'], boss: ['Thụ Yêu Vạn Niên', '🌳', 'wood'],
    quests: [
      ['Lạc trong sương', 'Tiều phu Lão Cát', 'Vào rừng này nhớ buộc dây đỏ. Không có nó, sương sẽ nuốt cậu.'],
      ['Tiếng gọi giả', 'Tiều phu Lão Cát', 'Oán linh bắt chước giọng người thân. Đừng quay đầu.'],
      ['Hang dơi', 'Cô gái hái nấm', 'Dơi trong hang phía tây hút máu cả trâu. Tối đến không ai dám ra khỏi trại.'],
      ['Rừng biết đi', 'Tiều phu Lão Cát', 'Hôm qua cái cây này đâu có đứng đây... Mộc yêu thức giấc rồi.'],
      ['Mụ vu bà', 'Cô gái hái nấm', 'Bà già ở đầm lầy bán bùa giải sương, nhưng ai mua cũng biến mất.'],
      ['Đèn dẫn hồn', 'Hồn thợ mộc', 'Tôi chết đã mười năm. Thắp lại đèn dẫn hồn giúp chúng tôi siêu thoát.'],
      ['Nấm phát sáng', 'Cô gái hái nấm', 'Thuốc phá mê cần nấm lam, mà bãi nấm đã thành ổ yêu.'],
      ['Cầu treo mục', 'Lão Cát', 'Qua cầu là tới lõi rừng. Lũ yêu phục sẵn hai đầu.'],
      ['Trái tim khu rừng', 'Hồn thợ mộc', 'Cây mẹ đang bị ma khí gặm dần. Dọn sạch yêu quái quanh gốc.'],
      ['Thụ Yêu Vạn Niên', 'Thụ Yêu', 'Ta từng che chở loài người... giờ ta chỉ muốn nghiền nát các ngươi.'],
    ] },
  { name: 'Hỏa Diệm Sơn', village: 'Thôn Thợ Rèn', theme: 'volcano', icon: '🌋', color: '#ff6a2b', pos: [31, 72],
    desc: 'Núi lửa ngàn năm, địa mạch hỏa linh bị ma khí làm ô uế.',
    mobs: [['Dung Nham Quái', '👹', 'fire'], ['Hỏa Tích Dịch', '🦎', 'fire'], ['Hỏa Nha', '🦅', 'thunder'], ['Thạch Hỏa Ngưu', '🐂', 'earth'], ['Dung Nham Trùng', '🫧', 'fire']],
    mini: ['Yêu Tượng Lò Rèn', '👹', 'fire'], boss: ['Viêm Ma Tướng', '👿', 'fire'],
    quests: [
      ['Đường lên núi lửa', 'Thợ rèn Thạch', 'Cả thôn sống nhờ lửa núi, giờ lửa núi quay lại giết người.'],
      ['Suối nước sôi', 'Bà chủ quán', 'Suối sôi sùng sục, thằn lằn lửa bò cả vào bếp nhà tôi!'],
      ['Mỏ quặng sập', 'Phu mỏ Ngưu', 'Anh em tôi kẹt dưới mỏ, quái vật canh ngay miệng hầm.'],
      ['Mưa tro', 'Thợ rèn Thạch', 'Đàn quạ lửa kéo mưa tro. Không xua chúng đi thì cả thôn ngạt thở.'],
      ['Lò rèn bị chiếm', 'Thợ rèn Thạch', 'Tượng đất canh lò của ta sống dậy rồi. Lấy lại lò, ta rèn đá cho cậu.'],
      ['Dòng dung nham', 'Phu mỏ Ngưu', 'Dung nham đổi hướng chảy về thôn. Có thứ đang đào kênh cho nó.'],
      ['Nữ học giả phương Tây', 'Học giả Elena', 'Tôi đến từ Arcania. Mảnh trận đồ thứ ba nằm trên đỉnh núi này.'],
      ['Đền Hỏa Thần', 'Học giả Elena', 'Ngôi đền cổ đã bị ma binh biến thành tế đàn.'],
      ['Miệng núi lửa', 'Thợ rèn Thạch', 'Mang theo lá bùa tổ truyền. Qua được ải này là tới hắn.'],
      ['Viêm Ma Tướng', 'Viêm Ma Tướng', 'Mảnh trận đồ thuộc về Ma Vương! Hóa thành tro đi!'],
    ] },
  { name: 'Hàn Băng Cốc', village: 'Bản Tuyết Trắng', theme: 'snow', icon: '🏔️', color: '#5fd8ff', pos: [71, 64],
    desc: 'Thung lũng vĩnh đông, nơi Băng Long cổ đại bị mê hoặc.',
    mobs: [['Tuyết Nhân', '⛄', 'ice'], ['Băng Hùng', '🐻‍❄️', 'ice'], ['Tuyết Lang', '🐺', 'ice'], ['Băng Quy', '🐢', 'ice'], ['Tuyết Viên', '🦍', 'ice']],
    mini: ['Băng Hùng Vương', '🐻‍❄️', 'ice'], boss: ['Cổ Đại Băng Long', '🐉', 'ice'],
    quests: [
      ['Bão tuyết sớm', 'Tộc trưởng Bạch', 'Mới đầu thu mà tuyết đã ngập mái. Long thần nổi giận rồi.'],
      ['Đàn tuần lộc', 'Cậu bé Tuyết Sơn', 'Bầy sói trắng đuổi đàn tuần lộc của cả bản!'],
      ['Người tuyết sống', 'Cậu bé Tuyết Sơn', 'Con nặn người tuyết, đêm nó đứng dậy đập cửa...'],
      ['Hồ băng nứt', 'Ngư dân già', 'Dưới băng có tiếng gầm. Cá chết trắng cả hồ.'],
      ['Gấu chúa', 'Tộc trưởng Bạch', 'Băng Hùng Vương canh lối vào cốc. Thợ săn giỏi nhất bản cũng không về.'],
      ['Hang pha lê', 'Tiên linh băng', 'Tinh thể trong hang giữ ký ức của chủ nhân ta. Đừng để yêu quái phá.'],
      ['Lời cầu khẩn', 'Tiên linh băng', 'Chủ nhân ta, Băng Long, đã mất lý trí. Xin hãy giải thoát cho ngài.'],
      ['Cầu băng', 'Tộc trưởng Bạch', 'Chiếc cầu duy nhất tới cung điện, đầy lính canh.'],
      ['Cung điện đóng băng', 'Tiên linh băng', 'Ngài ngủ sau cánh cửa này. Hãy chuẩn bị thật kỹ.'],
      ['Băng Long thức tỉnh', 'Băng Long', 'GRÀOOO!!! Máu... đóng băng... tất cả!'],
    ] },
  { name: 'Lôi Đình Cao Nguyên', village: 'Đạo Quán Thiên Lôi', theme: 'storm', icon: '🌩️', color: '#c58bff', pos: [29, 55],
    desc: 'Cao nguyên sấm sét không dứt, thánh địa độ kiếp của tu sĩ.',
    mobs: [['Lôi Ưng', '🦅', 'thunder'], ['Thạch Cự Nhân', '🗿', 'thunder'], ['Lôi Sư', '🦁', 'thunder'], ['Lôi Đường Lang', '🦗', 'thunder'], ['Phong Ưng Yêu', '🦉', 'wind']],
    mini: ['Thạch Nhân Trận Nhãn', '🗿', 'thunder'], boss: ['Lôi Thú Kỳ Lân', '🦄', 'thunder'],
    quests: [
      ['Cổng đạo quán', 'Tiểu đạo đồng', 'Sư phụ dặn: muốn gặp người phải dẹp được lũ chim sét ngoài cổng.'],
      ['Cột thu lôi', 'Đạo trưởng Huyền', 'Trận thu lôi bị phá, sét đánh thẳng vào đạo quán.'],
      ['Sư tử sét', 'Tiểu đạo đồng', 'Lôi sư xổng khỏi trấn yêu tháp rồi!'],
      ['Thảo nguyên cháy', 'Mục dân', 'Sét đánh cháy đồng cỏ, bầy thú phát cuồng.'],
      ['Người đá canh trận', 'Đạo trưởng Huyền', 'Thạch nhân vốn giữ trận nhãn, nay đã bị ma hóa.'],
      ['Tâm ma', 'Đạo trưởng Huyền', 'Tu sĩ độ kiếp thất bại hóa thành yêu. Hãy cho họ yên nghỉ.'],
      ['Tổ chim sét', 'Mục dân', 'Trứng lôi ưng sắp nở, nở ra thì không ai chăn thả được nữa.'],
      ['Thiên thê', 'Đạo trưởng Huyền', 'Chín trăm bậc đá, mỗi bậc một đạo sét.'],
      ['Trước cơn đại kiếp', 'Đạo trưởng Huyền', 'Kỳ Lân sắp giáng thế. Giữ vững đạo tâm.'],
      ['Lôi Thú thái cổ', 'Lôi Thú', 'Kẻ phàm trần, đỡ được thiên kiếp của ta rồi hãy nói chuyện cứu thế.'],
    ] },
  { name: 'Hoàng Sa Đại Mạc', village: 'Ốc Đảo Nguyệt Nha', theme: 'desert', icon: '🏜️', color: '#e8b04a', pos: [70, 47],
    desc: 'Biển cát chôn vùi một vương triều luyện thi cổ đại.',
    mobs: [['Sa Hạt', '🦂', 'earth'], ['Xác Ướp Vệ Binh', '💀', 'thunder'], ['Sa Mạc Tích', '🦎', 'fire'], ['Sa Mãng', '🐍', 'earth'], ['Kim Giáp Trùng', '🦗', 'metal']],
    mini: ['Tượng Nhân Sư', '🦁', 'fire'], boss: ['Pharaoh Bất Tử', '💀', 'thunder'],
    quests: [
      ['Nước ở ốc đảo', 'Thương nhân Karim', 'Hồ cạn dần từng đêm. Bọ cạp cát đã đào thủng đáy.'],
      ['Đoàn lạc đà mất tích', 'Thương nhân Karim', 'Hai mươi con lạc đà biến mất trong một cơn lốc.'],
      ['Mộ lộ thiên', 'Nhà khảo cổ Amir', 'Gió lột cát, lộ ra cửa mộ. Lính canh trong đó vẫn còn "sống".'],
      ['Bia đá nguyền', 'Nhà khảo cổ Amir', 'Bia ghi: kẻ nào đọc được sẽ bị cát chôn. Tôi lỡ đọc rồi.'],
      ['Câu đố Nhân Sư', 'Nhân Sư', 'Trả lời sai thì chết. Trả lời đúng... cũng phải đánh thắng ta.'],
      ['Chợ đêm bị cướp', 'Thương nhân Karim', 'Đạo tặc câu kết với yêu cát tấn công chợ đêm.'],
      ['Đường hầm kim tự tháp', 'Nhà khảo cổ Amir', 'Mảnh trận đồ được chôn cùng vị vua điên.'],
      ['Phòng bẫy', 'Nhà khảo cổ Amir', 'Sàn sập, tường khép, và lũ xác ướp. Chúc may mắn.'],
      ['Ngự tiền thị vệ', 'Thị vệ trưởng', 'Không kẻ sống nào được diện kiến bệ hạ.'],
      ['Pharaoh Bất Tử', 'Pharaoh', 'Ma Vương hứa cho ta sống mãi. Máu ngươi là lễ vật.'],
    ] },
  { name: 'U Hải Long Cung', village: 'Làng Chài Triều Âm', theme: 'ocean', icon: '🌊', color: '#2fbfd0', pos: [30, 38],
    desc: 'Biển đen dậy sóng, Long Cung chìm trong ma khí.',
    mobs: [['Hải Yêu', '👁️', 'ice'], ['Giải Tinh', '🦀', 'ice'], ['Thủy Quỷ', '👻', 'thunder'], ['Hải Sa Yêu', '🦈', 'ice'], ['Thủy Mẫu Tinh', '🫧', 'thunder']],
    mini: ['Bạch Tuộc Thiên Nhãn', '👁️', 'thunder'], boss: ['Nghiệt Long Đông Hải', '🐲', 'thunder'],
    quests: [
      ['Thuyền không người', 'Lão ngư Hải', 'Thuyền trôi về bến, lưới còn đó, người thì không.'],
      ['Tiếng hát đáy biển', 'Cô lái đò', 'Nghe hát là muốn nhảy xuống. Bịt tai lại và đi theo tôi.'],
      ['Cua tinh phá đê', 'Lão ngư Hải', 'Đê vỡ thì cả làng chìm.'],
      ['San hô đen', 'Giao nhân', 'Rạn san hô nhà tôi hóa đen, đồng tộc tôi hóa quỷ.'],
      ['Mắt dưới vực', 'Giao nhân', 'Con bạch tuộc trăm mắt canh lối xuống Long Cung.'],
      ['Tị thủy châu', 'Cô lái đò', 'Muốn thở dưới nước cần tị thủy châu, mà thủy quỷ đang giữ.'],
      ['Cổng Long Cung', 'Quy Thừa Tướng', 'Lão thần không ngăn nổi binh biến. Xin tráng sĩ giúp.'],
      ['Điện ngọc đổ nát', 'Quy Thừa Tướng', 'Thái tử đã đổi sang phe Ma Vương.'],
      ['Long nữ bị giam', 'Long Nữ', 'Phá ngục cho ta, ta chỉ cho ngươi vảy ngược của hắn.'],
      ['Nghiệt Long Đông Hải', 'Nghiệt Long', 'Cả đại dương là của ta, ngươi chết đuối đi!'],
    ] },
  { name: 'Thành Cổ Arcania', village: 'Phố Pháp Sư', theme: 'castle', icon: '🏰', color: '#7f8cff', pos: [69, 30],
    desc: 'Kinh đô ma pháp phương Tây sụp đổ vì một đại pháp sư sa ngã.',
    mobs: [['Kỵ Sĩ Xương', '💀', 'ice'], ['Phù Thủy Đen', '🧙‍♀️', 'fire'], ['Khôi Lỗi Pháp Trận', '🤖', 'thunder'], ['Hắc Kỵ Sĩ', '🛡️', 'metal'], ['Ma Ngưu Chiến Binh', '🐂', 'dark']],
    mini: ['Kỵ Sĩ Không Đầu', '💀', 'ice'], boss: ['Đại Pháp Sư Malakar', '🧙', 'fire'],
    quests: [
      ['Quê hương hoang tàn', 'Học giả Elena', 'Phố xá tôi lớn lên... giờ chỉ còn vong linh.'],
      ['Tiệm đũa phép', 'Ông chủ Olivander', 'Mấy con khôi lỗi cướp sạch cửa hàng của tôi.'],
      ['Hội kín', 'Nữ tu Maria', 'Phù thủy đen đang làm lễ dưới nhà thờ.'],
      ['Tháp đồng hồ', 'Học giả Elena', 'Đồng hồ chạy ngược. Ai đó đang bẻ cong thời gian.'],
      ['Kỵ sĩ không đầu', 'Nữ tu Maria', 'Đội trưởng cận vệ đã chết, nhưng vẫn cưỡi ngựa tuần đêm.'],
      ['Thư viện cấm', 'Thủ thư ma', 'Muốn đọc? Đánh thắng lũ sách canh gác đã.'],
      ['Lời tiên tri', 'Thủ thư ma', 'Linh Trận chỉ lành khi Hỏa, Băng, Lôi hợp nhất.'],
      ['Đại sảnh học viện', 'Học giả Elena', 'Thầy tôi... chính là kẻ mở cửa cho ma quân.'],
      ['Cầu thang vô tận', 'Học giả Elena', 'Phá ảo trận mới tới được đỉnh tháp.'],
      ['Đại Pháp Sư sa ngã', 'Malakar', 'Linh Trận ư? Chính tay ta đã đập vỡ nó!'],
    ] },
  { name: 'Cửu Thiên Tiên Giới', village: 'Vân Hải Tiên Trấn', theme: 'heaven', icon: '⛩️', color: '#ffd778', pos: [31, 21],
    desc: 'Đảo bay trên biển mây. Tiên giới cũng đã nhuốm ma khí.',
    mobs: [['Đọa Thiên Binh', '👿', 'fire'], ['Tiên Hạc Cuồng', '🦅', 'ice'], ['Kim Giáp Khôi Lỗi', '🤖', 'thunder'], ['Kim Giáp Thần Tướng', '🛡️', 'metal'], ['Tiên Mộc Linh', '🌳', 'wood']],
    mini: ['Thiên Sư Canh Cổng', '🦁', 'fire'], boss: ['Đọa Lạc Tiên Đế', '🧙', 'thunder'],
    quests: [
      ['Bước lên mây', 'Tiên đồng', 'Phàm nhân lên được tới đây, ngàn năm mới có một.'],
      ['Vườn đào bị phá', 'Tiên nga Dao Trì', 'Đào tiên bị đọa binh hái trộm để luyện ma công.'],
      ['Hạc điên', 'Tiên đồng', 'Đến hạc tiên cũng phát cuồng mổ người.'],
      ['Cầu Ô Thước', 'Tiên nga Dao Trì', 'Cây cầu nối hai đảo bị phong tỏa.'],
      ['Nam Thiên Môn', 'Thiên Sư', 'Ta canh cổng vạn năm, không có lệnh thì không ai qua.'],
      ['Lò bát quái', 'Lão Quân', 'Lò luyện đan nổ rồi, khôi lỗi giữ lò chạy loạn.'],
      ['Thiên thư', 'Lão Quân', 'Thiên thư chép: Tiên Đế đã giao dịch với Hắc Uyên.'],
      ['Phản quân', 'Thiên tướng trung nghĩa', 'Còn ba trăm huynh đệ theo ta. Mở đường!'],
      ['Lăng Tiêu Điện', 'Thiên tướng trung nghĩa', 'Qua điện này là tới ngai vàng.'],
      ['Đọa Lạc Tiên Đế', 'Tiên Đế', 'Chính đạo hay ma đạo, kẻ mạnh mới là trời.'],
    ] },
  { name: 'Thiên Ma Điện', village: 'Doanh Trại Liên Quân', theme: 'demon', icon: '🕍', color: '#ff4f7b', pos: [65, 12],
    desc: 'Sào huyệt Ma Vương Hắc Uyên. Trận chiến cuối cùng.',
    mobs: [['Ma Tướng', '👿', 'fire'], ['Hắc Long Vệ', '🐲', 'ice'], ['Ma Nhãn', '👁️', 'thunder'], ['Ma Viên', '🦍', 'dark'], ['Huyết Mãng', '🐍', 'dark']],
    mini: ['Tam Đầu Ma Khuyển', '🐺', 'fire'], boss: ['Ma Vương Hắc Uyên', '😈', 'fire'],
    quests: [
      ['Liên quân Đông Tây', 'Trưởng làng Mộc', 'Con xem, cả tiên nhân lẫn pháp sư đều đến. Họ đi theo con.'],
      ['Chiến hào máu', 'Thiên tướng', 'Tiền tuyến sắp vỡ, cần viện binh ngay.'],
      ['Cổng xương', 'Học giả Elena', 'Cánh cổng dựng bằng xương kẻ bại trận.'],
      ['Hầm giam', 'Tù binh', 'Cứu chúng tôi... hắn rút linh lực mỗi đêm.'],
      ['Chó săn địa ngục', 'Tù binh', 'Ba cái đầu, ba cái miệng, không bao giờ ngủ.'],
      ['Tế đàn hắc ám', 'Học giả Elena', 'Phá tế đàn thì hắn mất nguồn tái sinh.'],
      ['Ma binh vô tận', 'Thiên tướng', 'Chúng tràn ra như nước. Cố giữ!'],
      ['Hành lang tâm ma', 'Giọng nói trong đầu', 'Ngươi chỉ là đứa trẻ làng quê. Ngươi nghĩ mình cứu được ai?'],
      ['Tam hộ pháp', 'Hộ pháp', 'Ba chọi ba. Công bằng lắm rồi đấy, tiểu bối!'],
      ['Ma Vương Hắc Uyên', 'Ma Vương', 'Cuối cùng ngươi cũng đến. Chín mảnh trận đồ... đưa đây!'],
    ] },
];

/* Dựng đội hình quái cho từng nhiệm vụ. n = thường, e = tinh anh, m = tướng giữ ải, b = boss. */
/* Người nhận báo cáo ở mỗi làng. */
const CHIEFS = ['Trưởng làng Mộc', 'Tiều phu Lão Cát', 'Lò chủ Thiết Sơn', 'Tộc trưởng Băng Di', 'Mục chủ Lôi Cát',
  'Già làng Sa Bà', 'Thừa tướng Quy', 'Thị trưởng Aldric', 'Tiên trưởng Bạch Hạc', 'Nghĩa quân Thủ lĩnh Hàn'];

/* Tuyệt kỹ riêng của Thống Lĩnh và Boss từng map.
   Hiệu ứng: hit(hệ số) · multi(số đòn, hệ số) · leech(hệ số) · dot(hệ số mỗi giây, giây) · stun(giây) · drain(năng lượng)
   heal(tỉ lệ) · buff(chỉ số, giá trị, giây) · weaken(tỉ lệ, giây) · shield(số đòn) · shuffle · corrupt(số ô) */
const SIG = (name, desc, ...fx) => ({ name, desc, fx });
const SIGNATURES = [
  { leader: SIG('Tơ Độc Quấn Thân', 'Trói chân 2s và gây độc 6s', ['stun', 2], ['dot', 0.12, 6]),
    boss: SIG('Huyết Nguyệt Cuồng Lang', 'Cắn 3 nhát liên tiếp, hóa cuồng tăng công', ['multi', 3, 1.0], ['buff', 'atk', 0.25, 10]) },
  { leader: SIG('Bùa Mê Đầm Lầy', 'Xáo tung bàn cờ và rút năng lượng', ['shuffle'], ['drain', 30], ['hit', 1.2]),
    boss: SIG('Vạn Căn Hút Huyết', 'Rễ cây hút máu và dựng vỏ cứng', ['leech', 2.6], ['buff', 'armor', 0.5, 10]) },
  { leader: SIG('Dung Nham Phun Trào', 'Thiêu đốt 8s', ['hit', 1.4], ['dot', 0.18, 8]),
    boss: SIG('Hỏa Ngục Phần Thiên', 'Nổ lửa cực mạnh, hóa đá nhiều ô kiếm và tim', ['hit', 3.0], ['corrupt', 14], ['dot', 0.12, 6]) },
  { leader: SIG('Băng Phong Tỏa', 'Đóng băng 3s', ['hit', 1.3], ['stun', 3]),
    boss: SIG('Vĩnh Đông Lĩnh Vực', 'Đóng băng, làm suy yếu và tự tạo khiên', ['stun', 2.5], ['weaken', 0.3, 10], ['shield', 3], ['hit', 2.0]) },
  { leader: SIG('Liên Hoàn Lôi Kích', '5 tia sét liên tiếp', ['multi', 5, 0.55]),
    boss: SIG('Thiên Phạt', '6 đạo thiên lôi, rút sạch phần lớn năng lượng', ['multi', 6, 0.65], ['drain', 60]) },
  { leader: SIG('Lưu Sa Hãm Trận', 'Cát lún trói chân, nuốt ô trên bàn', ['stun', 2], ['corrupt', 10], ['hit', 1.5]),
    boss: SIG('Bão Cát Táng Thiên', 'Xáo bàn cờ, bào mòn máu và tăng giáp', ['shuffle'], ['dot', 0.22, 8], ['buff', 'armor', 0.6, 10], ['hit', 2.0]) },
  { leader: SIG('Thủy Lao', 'Giam trong ngục nước 3s và hút máu', ['stun', 3], ['leech', 1.5]),
    boss: SIG('Long Ngâm Phúc Hải', 'Sóng thần giáng xuống, hồi máu bản thân', ['hit', 3.6], ['heal', 0.08], ['weaken', 0.25, 10]) },
  { leader: SIG('Cấm Chú Phong Ma', 'Phong ấn năng lượng và hóa đá ô', ['drain', 70], ['corrupt', 12], ['hit', 1.6]),
    boss: SIG('Hắc Ma Trận', 'Khiên ma pháp, mưa cấm chú 5 đòn', ['shield', 4], ['multi', 5, 0.85], ['weaken', 0.3, 10]) },
  { leader: SIG('Tiên Kiếm Quy Tông', '7 phi kiếm xuyên giáp', ['buff', 'pen', 0.4, 8], ['multi', 7, 0.5]),
    boss: SIG('Cửu Thiên Thần Phạt', 'Đòn thần phạt khủng khiếp và tự hộ thể', ['buff', 'armor', 0.7, 12], ['shield', 3], ['hit', 4.2]) },
  { leader: SIG('Ma Ảnh Phệ Hồn', 'Hút máu, hút năng lượng', ['leech', 3.0], ['drain', 50]),
    boss: SIG('Diệt Thế Ma Công', 'Tuyệt kỹ của Ma Vương: trói, thiêu, giáng đòn và hồi máu', ['stun', 2.5], ['multi', 4, 1.2], ['dot', 0.2, 8], ['heal', 0.1], ['buff', 'atk', 0.3, 12]) },
];

/* Nội tại: luôn có hiệu lực. Thống Lĩnh có 1, Boss có 2 (từ map 6 là 3). */
const PASSIVES = {
  enrage:   { name: 'Cuồng Nộ',   desc: 'Dưới 40% máu: công +35%' },
  thorns:   { name: 'Phản Thương', desc: 'Dội lại 7% sát thương phải chịu' },
  vampire:  { name: 'Khát Máu',   desc: 'Hút máu 8%', stats: { lifesteal: 8 } },
  tough:    { name: 'Kim Thân',   desc: 'Giảm 12% sát thương', stats: { reduce: 12 } },
  arcane:   { name: 'Linh Mạch',  desc: 'Tự hồi năng lượng nhanh gấp rưỡi', mult: { enRegen: 1.6 } },
  deadly:   { name: 'Sát Ý',      desc: 'Chí mạng +15%', stats: { crit: 15 } },
  phantom:  { name: 'Ảnh Bộ',     desc: 'Né 12% đòn', stats: { dodge: 12 } },
  swift:    { name: 'Thần Tốc',   desc: 'Đi nước nhanh hơn 15%' },
};
const TRAITS = [
  [['phantom'], ['enrage', 'swift']], [['vampire'], ['vampire', 'thorns']], [['enrage'], ['enrage', 'deadly']], [['tough'], ['tough', 'arcane']],
  [['swift'], ['swift', 'deadly']], [['thorns'], ['tough', 'thorns', 'phantom']], [['vampire'], ['vampire', 'arcane', 'enrage']],
  [['arcane'], ['arcane', 'thorns', 'tough']], [['deadly'], ['phantom', 'deadly', 'swift']], [['phantom'], ['enrage', 'vampire', 'arcane']],
];

const QUEST_PATTERNS = ['n', 'n', 'e', 'nn', 'm', 'nn', 'e', 'en', 'enn', 'b'];
// vùng mới: Thống Lĩnh ở nhiệm vụ thứ 6
const QUEST_PATTERNS_NEW = ['n', 'n', 'e', 'nn', 'nn', 'm', 'e', 'en', 'enn', 'b'];

/* ----- Ba giới: thêm 20 vùng mới (realms.js) và thứ tự đi qua các vùng -----
   Phàm Giới Lv1–100: 0–7, Nam Cương (10), Độ Kiếp Phong (11)
   Tiên Giới Lv101–200: Cửu Thiên (8), 12–19, Thiên Ma Điện (9)
   Thần Giới Lv201–300: 20–29 */
MAP_DATA.push(...NEW_MAPS);
CHIEFS.push(...NEW_MAPS.map(m => m.chief));
SIGNATURES.push(...NEW_MAPS.map(m => SIGNATURES[m.sig]));
TRAITS.push(...NEW_MAPS.map((m, k) => TRAITS[(k + 3) % 10]));
const AREA_ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 10, 11, 8, 12, 13, 14, 15, 16, 17, 18, 19, 9, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29];
const REALMS = [
  { id: 'pham', name: 'Phàm Giới', sub: 'Lv 1–100 · nhân gian, lục địa và đại dương', color: '#7fd07a', areas: AREA_ORDER.slice(0, 10) },
  { id: 'tien', name: 'Tiên Giới', sub: 'Lv 101–200 · tiên đảo giữa biển mây', color: '#7fe0ff', areas: AREA_ORDER.slice(10, 20) },
  { id: 'than', name: 'Thần Giới', sub: 'Lv 201–300 · thần vực nơi khởi nguyên', color: '#ffd27a', areas: AREA_ORDER.slice(20) },
];
const orderPos = id => AREA_ORDER.indexOf(id);
const realmOf = id => Math.floor(orderPos(id) / 10);
const prevArea = id => AREA_ORDER[orderPos(id) - 1];
/** Số quái tối đa một trận theo tiến độ (vùng đầu 1 con, rồi 2, rồi 3). */
const maxFoesOf = id => { const o = orderPos(id); return o < 3 ? 1 : o < 6 ? 2 : 3; };

/* Loại nhiệm vụ. rounds: số trận liên tiếp (giữa các trận đội được hồi phục). */
const QUEST_KINDS = {
  hunt:   { name: 'Diệt yêu',   icon: '⚔', tag: '' },
  duel:   { name: 'Lôi đài',    icon: '🥊', tag: 'Đấu một chọi một với cao thủ' },
  tour:   { name: 'Đại hội',    icon: '🏆', tag: 'Thi đấu 3 vòng liên tiếp · thưởng lớn' },
  sect:   { name: 'Tông môn',   icon: '⛩', tag: 'Khảo hạch 2 ải · nhận Linh Phù' },
  cave:   { name: 'Hang động',  icon: '🕳', tag: 'Thám hiểm sâu · thêm đá cường hóa' },
  escort: { name: 'Hộ tống',    icon: '🛡', tag: 'Giữ đoàn qua 2 đợt phục kích' },
  realm:  { name: 'Bí cảnh',    icon: '🌀', tag: 'Quái hiếm · chắc chắn rơi trang bị' },
};
const QUEST_HEROES = () => Object.keys(HEROES);
const TOUR_NAMES = ['Độc Cô Kiếm', 'Hắc Phượng', 'Tiêu Dao Tử', 'Bạch Y Khách', 'Ragnar', 'Mộ Dung Tuyết', 'Cuồng Đao', 'Isolde', 'Tửu Kiếm Tiên', 'Viên Nguyệt', 'Lâm Phong', 'Diệp Phàm', 'Thạch Hạo', 'Tần Vũ', 'Hàn Lập', 'Siegfried'];
const hashStr = t => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

const AREAS = MAP_DATA.map((m, mi) => {
  const pos = orderPos(mi), maxFoes = maxFoesOf(mi);
  const quests = m.quests.map(([name, who, line, kind = 'hunt'], qi) => {
    let foes, rounds = null;
    const mob = k => m.mobs[(mi + qi + k) % m.mobs.length];
    const hunt = () => [...(mi >= 10 ? QUEST_PATTERNS_NEW : QUEST_PATTERNS)[qi === 9 ? 8 : qi]].slice(0, maxFoes).map((r, k) => (r === 'm' ? [...m.mini, 'leader'] : [...mob(k), r === 'e' ? 'elite' : 'normal']));
    const rival = (k, who) => {
      const keys = QUEST_HEROES(), h = HEROES[keys[hashStr(`${mi}_${qi}_${k}`) % keys.length]];
      return [who || `${TOUR_NAMES[hashStr(`${qi}${mi}${k}`) % TOUR_NAMES.length]} · ${['Vòng 1', 'Vòng 2', 'Chung kết'][k]}`, h.icon, h.el, 'rival', h.id];
    };
    if (qi === 9) {
      // hộ vệ ra trước, boss trấn giữ sau cùng
      foes = [];
      if (pos >= 3) foes.push([...mob(0), 'normal']);
      if (pos >= 7) foes.push([...mob(1), 'normal']);
      foes.push([...m.boss, 'boss']);
    } else if (kind === 'duel') {
      foes = [rival(0, who)];
    } else if (kind === 'tour') {
      rounds = [[rival(0)], [rival(1)], [rival(2)]];
    } else if (kind === 'sect') {
      rounds = [[...mob(0), 'elite'], [...m.mini, 'leader']].map(f => [f]);
      if (maxFoes > 1) rounds[0].push([...mob(1), 'normal']);
    } else if (kind === 'escort') {
      rounds = [hunt(), [...QUEST_PATTERNS[7]].slice(0, maxFoes).map((r, k) => [...mob(k + 2), r === 'e' ? 'elite' : 'normal'])];
    } else if (kind === 'cave') {
      foes = hunt(); if (foes.length < 3 && pos >= 2) foes.push([...mob(3), 'elite']);
    } else if (kind === 'realm') {
      const rare = (m.extra || m.mobs).map(x => x);
      foes = rare.slice(0, Math.max(1, Math.min(maxFoes, 2))).map(x => [...x, 'elite']);
    } else {
      foes = hunt();
    }
    if (rounds) foes = rounds[0];
    return { id: `m${mi}_${qi}`, lv: pos * 10 + qi + 1, name, story: [[who, line]], foes, rounds, kind };
  });
  return { ...m, id: mi, order: pos, realm: Math.floor(pos / 10), quests };
});

// Phần thưởng cốt truyện khi hạ boss lần đầu
const BOSS_UNLOCKS = {
  m2_9: { teamMax: 2, companion: true, text: 'Một đồng hành mới gia nhập! Từ giờ có thể mang theo 2 tướng.' },
  m5_9: { teamMax: 3, companion: true, text: 'Đồng hành cuối cùng gia nhập! Có thể mang theo đủ 3 tướng.' },
  m9_9: { text: 'Ma Vương đã bại! Hết Tiên Giới — cổng Thần Giới (Lv201–300) đã mở.' },
  m11_9: { text: 'Vượt Cửu Trọng Lôi Kiếp! Phi thăng Tiên Giới (Lv101–200).' },
  m29_9: { text: 'Hỗn Độn Thần Ma bị phong ấn vĩnh viễn. Ba giới thái bình — hãy tiếp tục săn đồ Hỗn Nguyên!' },
};
