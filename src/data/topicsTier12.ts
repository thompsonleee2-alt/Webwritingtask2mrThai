import type { IELTSTopic } from '../types';

export const TIER_1_AND_2_TOPICS: IELTSTopic[] = [
  // ============================================================================
  // BẬC 1 (Band 4.5 - 5.5): 5 DẠNG BÀI CHUẨN IELTS - CHỦ ĐỀ GẦN GŨI THỰC TẾ
  // ============================================================================
  {
    id: 't1-pos-neg',
    bandTier: '4.5-5.5',
    essayTypeKey: 'pos_neg',
    examSourceVi: 'Đề thi thật IELTS (IELTS-Blog · 2025)',
    categoryVi: 'Lối sống & Giải trí giới trẻ',
    questionTypeVi: 'Positive or Negative Development (Opinion)',
    titleVi: 'Giới trẻ dành thời gian ở trung tâm thương mại thay vì thể thao/âm nhạc',
    promptEn:
      'In many countries, young people increasingly spend their free time in shopping centres instead of engaging in traditional leisure activities such as sports or music. Do you think this is a positive or negative development?',
    promptVi:
      'Ở nhiều quốc gia, giới trẻ ngày càng dành thời gian rảnh ở các trung tâm thương mại thay vì tham gia các hoạt động giải trí truyền thống như thể thao hay âm nhạc. Bạn nghĩ đây là xu hướng tích cực hay tiêu cực?',
    keywords: ['young people', 'free time', 'shopping centres', 'sports or music', 'positive or negative'],
    pitfallsVi: [
      'Chỉ kể lại trung tâm thương mại có gì mà quên so sánh tác động với thể thao hoặc âm nhạc.',
      'Không chốt rõ xu hướng này thiên về tiêu cực hay tích cực ngay trong Mở bài.',
    ],
    backgroundKnowledgeVi: {
      title: 'Kiến thức nền: Thói quen giải trí đô thị & Sức khỏe vị thành niên',
      summary:
        'Trung tâm thương mại tiện nghi có điều hòa, rạp phim và khu ăn uống nên dễ thu hút thanh thiếu niên. Tuy nhiên, việc ngồi quá lâu trong không gian tiêu dùng làm giảm vận động thể chất, tăng chi tiêu bốc đồng và thu hẹp kỹ năng nghệ thuật – thể thao.',
      keyFacts: [
        'Thể thao và âm nhạc giúp rèn kỷ luật, sức bền và kỹ năng làm việc nhóm lành mạnh.',
        'Ở trung tâm thương mại quá nhiều dễ hình thành thói quen tiêu dùng sớm và lối sống ít vận động.',
      ],
    },
    vocabList: [
      { id: 't1pn-1', stt: 1, term: 'spend free time', ipa: '/spend friː taɪm/', pos: 'phr', meaningVi: 'dành thời gian rảnh', exampleEn: 'Teenagers often spend free time with friends at weekends.', exampleVi: 'Thanh thiếu niên thường dành thời gian rảnh với bạn bè vào cuối tuần.' },
      { id: 't1pn-2', stt: 2, term: 'shopping centres', ipa: '/ˈʃɒp.ɪŋ ˈsen.təz/', pos: 'n', meaningVi: 'trung tâm thương mại', exampleEn: 'Large shopping centres attract thousands of visitors every day.', exampleVi: 'Các trung tâm thương mại lớn thu hút hàng nghìn lượt khách mỗi ngày.' },
      { id: 't1pn-3', stt: 3, term: 'physical health', ipa: '/ˈfɪz.ɪ.kəl helθ/', pos: 'n', meaningVi: 'sức khỏe thể chất', exampleEn: 'Regular sports play a big role in improving physical health.', exampleVi: 'Chơi thể thao đều đặn đóng vai trò lớn giúp cải thiện sức khỏe thể chất.' },
      { id: 't1pn-4', stt: 4, term: 'outdoor activities', ipa: '/ˌaʊtˈdɔːr ækˈtɪv.ə.tiz/', pos: 'n', meaningVi: 'các hoạt động ngoài trời', exampleEn: 'Schools should encourage students to join outdoor activities.', exampleVi: 'Nhà trường nên khuyến khích học sinh tham gia hoạt động ngoài trời.' },
      { id: 't1pn-5', stt: 5, term: 'waste money on', ipa: '/weɪst ˈmʌn.i ɒn/', pos: 'phr', meaningVi: 'tiêu tốn tiền bạc vào', exampleEn: 'Young buyers may waste money on unnecessary clothes.', exampleVi: 'Người mua trẻ có thể lãng phí tiền vào quần áo không cần thiết.' },
      { id: 't1pn-6', stt: 6, term: 'lack of exercise', ipa: '/læk əv ˈek.sə.saɪz/', pos: 'n', meaningVi: 'sự thiếu vận động', exampleEn: 'A lack of exercise often leads to weight gain.', exampleVi: 'Thiếu vận động thường dẫn tới tăng cân.' },
      { id: 't1pn-7', stt: 7, term: 'play musical instruments', ipa: '/pleɪ ˈmjuː.zɪ.kəl ˈɪn.strə.mənts/', pos: 'phr', meaningVi: 'chơi nhạc cụ', exampleEn: 'Learning to play musical instruments builds patience.', exampleVi: 'Học chơi nhạc cụ giúp rèn luyện tính kiên nhẫn.' },
      { id: 't1pn-8', stt: 8, term: 'creative skills', ipa: '/kriˈeɪ.tɪv skɪlz/', pos: 'n', meaningVi: 'kỹ năng sáng tạo', exampleEn: 'Art and music classes help develop creative skills.', exampleVi: 'Các lớp nghệ thuật và âm nhạc giúp phát triển kỹ năng sáng tạo.' },
      { id: 't1pn-9', stt: 9, term: 'socialize with friends', ipa: '/ˈsəʊ.ʃə.laɪz wɪð frendz/', pos: 'phr', meaningVi: 'giao lưu với bạn bè', exampleEn: 'Malls give teenagers a safe place to socialize with friends.', exampleVi: 'Trung tâm mua sắm cho bạn trẻ nơi an toàn để giao lưu với bạn bè.' },
      { id: 't1pn-10', stt: 10, term: 'sedentary lifestyle', ipa: '/ˈsed.ən.tər.i ˈlaɪf.staɪl/', pos: 'n', meaningVi: 'lối sống ít vận động', exampleEn: 'Sitting in cafes all afternoon encourages a sedentary lifestyle.', exampleVi: 'Ngồi quán cà phê cả buổi chiều tạo ra lối sống ít vận động.' },
      { id: 't1pn-11', stt: 11, term: 'financial pressure', ipa: '/faɪˈnæn.ʃəl ˈpreʃ.ər/', pos: 'n', meaningVi: 'áp lực tài chính', exampleEn: 'Frequent mall trips can put financial pressure on parents.', exampleVi: 'Đi trung tâm mua sắm thường xuyên gây áp lực tài chính cho cha mẹ.' },
      { id: 't1pn-12', stt: 12, term: 'consumer habits', ipa: '/kənˈsjuː.mər ˈhæb.ɪts/', pos: 'n', meaningVi: 'thói quen tiêu dùng', exampleEn: 'Early consumer habits are shaped by advertising in malls.', exampleVi: 'Thói quen tiêu dùng sớm bị ảnh hưởng bởi quảng cáo trong siêu thị.' },
      { id: 't1pn-13', stt: 13, term: 'teamwork spirit', ipa: '/ˈtiːm.wɜːk ˈspɪr.ɪt/', pos: 'n', meaningVi: 'tinh thần làm việc nhóm', exampleEn: 'Football teaches teenagers teamwork spirit and respect.', exampleVi: 'Bóng đá dạy thanh thiếu niên tinh thần đồng đội và sự tôn trọng.' },
      { id: 't1pn-14', stt: 14, term: 'personal development', ipa: '/ˈpɜː.sən.əl dɪˈvel.əp.mənt/', pos: 'n', meaningVi: 'sự phát triển bản thân', exampleEn: 'Active hobbies support healthy personal development.', exampleVi: 'Sở thích năng động hỗ trợ phát triển bản thân lành mạnh.' },
      { id: 't1pn-15', stt: 15, term: 'reduce stress', ipa: '/rɪˈdjuːs stres/', pos: 'phr', meaningVi: 'giảm căng thẳng', exampleEn: 'Playing badminton after school helps students reduce stress.', exampleVi: 'Chơi cầu lông sau giờ học giúp học sinh giảm căng thẳng.' },
      { id: 't1pn-16', stt: 16, term: 'air-conditioned space', ipa: '/ˈeə kənˌdɪʃ.ənd speɪs/', pos: 'n', meaningVi: 'không gian có điều hòa', exampleEn: 'Malls offer a comfortable air-conditioned space in hot weather.', exampleVi: 'Trung tâm thương mại mang lại không gian mát mẻ vào ngày nóng.' },
      { id: 't1pn-17', stt: 17, term: 'negative impact', ipa: '/ˈneɡ.ə.tɪv ˈɪm.pækt/', pos: 'n', meaningVi: 'tác động tiêu cực', exampleEn: 'Too much shopping has a negative impact on young minds.', exampleVi: 'Mua sắm quá mức gây tác động tiêu cực tới tư duy người trẻ.' },
      { id: 't1pn-18', stt: 18, term: 'healthy hobbies', ipa: '/ˈhel.θi ˈhɒb.iz/', pos: 'n', meaningVi: 'sở thích lành mạnh', exampleEn: 'Parents should guide children toward healthy hobbies.', exampleVi: 'Cha mẹ nên hướng con tới các sở thích lành mạnh.' },
      { id: 't1pn-19', stt: 19, term: 'in the long run', ipa: '/ɪn ðə lɒŋ rʌn/', pos: 'phr', meaningVi: 'về lâu dài', exampleEn: 'Sports bring greater benefits in the long run.', exampleVi: 'Thể thao mang lại lợi ích lớn hơn về lâu dài.' },
      { id: 't1pn-20', stt: 20, term: 'overall well-being', ipa: '/ˌəʊ.vərˈɔːl ˈwel.biː.ɪŋ/', pos: 'n', meaningVi: 'sức khỏe và hạnh phúc tổng thể', exampleEn: 'Balancing study and exercise improves overall well-being.', exampleVi: 'Cân bằng học tập và vận động giúp nâng cao sức khỏe tổng thể.' },
    ],
    approaches: [
      {
        id: 't1pn-negative',
        titleVi: 'Hướng chuẩn: Nghiêng Tiêu cực (Negative Development)',
        stanceEn: 'Although shopping malls are convenient for socializing, I believe this trend is a negative development because it harms physical health and encourages overspending.',
        stanceVi: 'Dù trung tâm thương mại tiện gặp gỡ bạn bè, tôi cho rằng xu hướng này tiêu cực vì hại sức khỏe thể chất và dễ tiêu tiền lãng phí.',
        introVi: 'Giới thiệu việc bạn trẻ thích đi trung tâm thương mại thay vì chơi thể thao hay âm nhạc. Nêu rõ lập trường: đây là xu hướng tiêu cực.',
        body1: {
          pointVi: 'Đoạn 1: Ảnh hưởng xấu tới sức khỏe thể chất và lối sống ít vận động.',
          explainChain: {
            causeA: '(A) Thanh thiếu niên ngồi hàng giờ ở quán trà sữa, rạp phim trong trung tâm thương mại thay vì chạy nhảy ngoài trời.',
            mechanismB: '(B) Cơ thể thiếu vận động kéo dài và ít tiếp xúc ánh sáng tự nhiên.',
            outcomeC: '(C) Dẫn tới tăng cân, yếu sức bền và mệt mỏi khi học tập.',
          },
          exampleVi: 'Ví dụ: Nhiều học sinh cuối tuần chỉ đi dạo siêu thị và ăn đồ nhanh thay vì đá bóng ở sân trường.',
          linkVi: 'Vì vậy, bỏ qua hoạt động thể chất gây hại rõ rệt cho sức khỏe giới trẻ.',
        },
        body2: {
          pointVi: 'Đoạn 2: Tạo thói quen tiêu tiền sớm và đánh mất kỹ năng sáng tạo.',
          explainChain: {
            causeA: '(A) Trung tâm mua sắm ngập tràn quảng cáo thời trang và cửa hàng giải trí hấp dẫn.',
            mechanismB: '(B) Người trẻ dễ bị kích thích mua đồ không cần thiết bằng tiền của cha mẹ thay vì kiên nhẫn luyện tập nhạc cụ.',
            outcomeC: '(C) Hình thành thói quen tiêu dùng bốc đồng và giảm cơ hội phát triển kỹ năng sáng tạo.',
          },
          exampleVi: 'Ví dụ: Thay vì tập đàn guitar hay tham gia câu lạc bộ âm nhạc, nhiều bạn trẻ tiêu tiền tiêu vặt vào quần áo chạy theo xu hướng.',
          linkVi: 'Do đó, xu hướng này làm yếu đi sự phát triển toàn diện về lâu dài.',
        },
        conclusionVi: 'Tóm lại, dù trung tâm thương mại tiện lợi, việc thay thế thể thao và âm nhạc là xu hướng tiêu cực cho sức khỏe và kỹ năng của giới trẻ.',
        templateFrames: {
          intro: 'Nowadays, many young people prefer visiting shopping centres instead of doing sports or playing music. In my opinion, this is a negative development because it harms their health and spending habits.',
          body1: 'First, spending too much time inside malls reduces physical exercise. When teenagers [Cause A], their bodies suffer from [Mechanism B], which leads to [Outcome C].',
          body2: 'Second, frequent mall visits encourage unhealthy consumer habits. Because shops display attractive products everywhere, young people [Mechanism B], resulting in [Outcome C].',
          conclusion: 'In conclusion, replacing sports and music with shopping centres is largely negative for youth health and personal growth.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro: 'Nowadays, many young people prefer visiting shopping centres instead of doing sports or playing music. In my opinion, this is a negative development because it harms their health and spending habits.',
            body1: 'First, spending too much time inside malls reduces physical exercise. When teenagers [Cause A], their bodies suffer from [Mechanism B], which leads to [Outcome C].',
            body2: 'Second, frequent mall visits encourage unhealthy consumer habits. Because shops display attractive products everywhere, young people [Mechanism B], resulting in [Outcome C].',
            conclusion: 'In conclusion, replacing sports and music with shopping centres is largely negative for youth health and personal growth.',
          },
          '6.0-6.5': {
            intro: 'In many nations, adolescents increasingly spend leisure hours in shopping malls rather than participating in sports or music. I believe this shift is predominantly negative for both physical well-being and personal development.',
            body1: 'First, prioritizing indoor malls fosters a sedentary lifestyle. When young people [Cause A], a prolonged [Mechanism B] can gradually cause [Outcome C].',
            body2: 'Second, constant exposure to retail stores shapes early consumer habits while crowding out creative skills. As teenagers [Mechanism B], this often triggers [Outcome C].',
            conclusion: 'In conclusion, although shopping centres offer convenient spaces to socialize, neglecting active hobbies is a negative trend in the long run.',
          },
        },
        translationScaffolds: {
          '01': 'Ngày nay, nhiều bạn trẻ thích dành thời gian rảnh tại các trung tâm thương mại thay vì chơi thể thao hay âm nhạc. Theo quan điểm của tôi, đây là một xu hướng tiêu cực vì nó gây hại cho sức khỏe và thói quen chi tiêu của giới trẻ.',
          '02': 'Thứ nhất, dành quá nhiều thời gian trong trung tâm mua sắm làm giảm vận động thể chất. Khi thanh thiếu niên ngồi hàng giờ trong các quán ăn và rạp phim thay vì tham gia hoạt động ngoài trời, cơ thể họ bị thiếu vận động kéo dài. Điều này dẫn tới lối sống ít vận động và ảnh hưởng xấu tới sức khỏe thể chất. Ví dụ, nhiều học sinh cuối tuần chỉ đi dạo siêu thị thay vì chơi đá bóng.',
          '03': 'Thứ hai, việc thường xuyên đi trung tâm thương mại khuyến khích thói quen tiêu dùng không lành mạnh. Vì các cửa hàng luôn trưng bày nhiều sản phẩm bắt mắt, người trẻ dễ lãng phí tiền vào quần áo không cần thiết thay vì kiên nhẫn rèn kỹ năng sáng tạo như chơi nhạc cụ. Hệ quả là gia đình chịu áp lực tài chính còn giới trẻ thiếu sở thích lành mạnh. Ví dụ, nhiều bạn trẻ tiêu tiền tiêu vặt vào mua sắm thay vì tham gia câu lạc bộ âm nhạc.',
          '04': 'Tóm lại, việc thay thế thể thao và âm nhạc bằng trung tâm thương mại mang lại tác động tiêu cực cho sức khỏe và sự phát triển bản thân của thanh thiếu niên. Cha mẹ và nhà trường nên khuyến khích các em tham gia nhiều hoạt động ngoài trời và câu lạc bộ nghệ thuật lành mạnh hơn.',
          '05': 'Hãy dịch hoàn chỉnh cả bài 4 đoạn bằng tiếng Anh rõ ràng, sử dụng câu đơn đúng ngữ pháp và các cụm từ nền tảng đã học.',
        },
      },
      {
        id: 't1pn-balanced',
        titleVi: 'Hướng 2: Cân bằng 2 chiều (Cả lợi lẫn hại — Khuyên kết hợp hợp lý)',
        stanceEn:
          'Spending time in shopping centres gives teenagers a safe place to socialize, yet replacing active hobbies completely with malls is negative unless balanced with regular sports and arts.',
        stanceVi:
          'Trung tâm thương mại mang lại chỗ gặp gỡ an toàn, nhưng nếu thay thế hoàn toàn thể thao và âm nhạc thì vẫn tiêu cực trừ khi bạn trẻ biết cân bằng.',
        introVi:
          'Giới thiệu thói quen bạn trẻ đi trung tâm thương mại thay vì chơi thể thao/âm nhạc. Nêu quan điểm cân bằng: trung tâm có tiện ích gặp gỡ bạn bè nhưng vẫn cần ưu tiên vận động và nghệ thuật.',
        body1: {
          pointVi: 'Đoạn 1 (Mặt tích cực nhỏ): Trung tâm thương mại là nơi gặp gỡ an toàn, mát mẻ cho bạn trẻ.',
          explainChain: {
            causeA: '(A) Nhiều khu đô thị thiếu sân chơi miễn phí hoặc thời tiết quá nóng bức ngoài trời.',
            mechanismB: '(B) Trung tâm thương mại có không gian có điều hòa, sạch sẽ để học sinh tụ tập trò chuyện và xem phim cuối tuần.',
            outcomeC: '(C) Giúp thanh thiếu niên giảm căng thẳng sau tuần học và giữ kết nối bạn bè an toàn.',
          },
          exampleVi: 'Ví dụ: Vào mùa hè nắng nóng, học sinh thường hẹn nhau ở khu ẩm thực mát mẻ để nói chuyện.',
          linkVi: 'Vì vậy, đi trung tâm thương mại ở mức vừa phải cũng có giá trị giải trí nhất định.',
        },
        body2: {
          pointVi: 'Đoạn 2 (Mặt bất lợi cần cảnh giác): Nếu bỏ hẳn thể thao và âm nhạc sẽ gây hại sức khỏe và sáng tạo.',
          explainChain: {
            causeA: '(A) Nhiều em dành toàn bộ cuối tuần ngồi ăn uống và mua sắm trong siêu thị.',
            mechanismB: '(B) Điều này dẫn tới thiếu vận động, tốn tiền cha mẹ và mất cơ hội học chơi nhạc cụ hay thể thao.',
            outcomeC: '(C) Về lâu dài, sức khỏe thể chất và tinh thần làm việc nhóm suy giảm rõ rệt.',
          },
          exampleVi: 'Ví dụ: Trẻ chỉ quen mua sắm dễ mệt mỏi và thiếu kỹ năng phối hợp đồng đội như chơi bóng đá.',
          linkVi: 'Bởi thế, bạn trẻ cần giới hạn giờ ở trung tâm mua sắm để giữ chỗ cho sở thích lành mạnh.',
        },
        conclusionVi:
          'Tóm lại, đi trung tâm thương mại không xấu nếu chỉ thỉnh thoảng, nhưng các em vẫn cần ưu tiên thể thao và âm nhạc để phát triển cân bằng.',
        templateFrames: {
          intro:
            'Nowadays, many teenagers spend their free time in shopping centres instead of playing sports or music. Although malls offer a comfortable place to meet friends, I believe this habit is only acceptable when balanced with active hobbies.',
          body1:
            'On the one hand, shopping centres provide a safe and convenient space for socializing. When [Cause A], teenagers enjoy [Mechanism B], which helps them [Outcome C].',
          body2:
            'On the other hand, visiting malls too often creates clear problems for physical health and creativity. If young people [Cause A], they suffer from [Mechanism B], leading to [Outcome C].',
          conclusion:
            'In conclusion, shopping centres are fine for occasional relaxation, yet teenagers still need regular sports and music for healthy personal development.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Nowadays, many teenagers spend their free time in shopping centres instead of playing sports or music. Although malls offer a comfortable place to meet friends, I believe this habit is only acceptable when balanced with active hobbies.',
            body1:
              'On the one hand, shopping centres provide a safe and convenient space for socializing. When [Cause A], teenagers enjoy [Mechanism B], which helps them [Outcome C].',
            body2:
              'On the other hand, visiting malls too often creates clear problems for physical health and creativity. If young people [Cause A], they suffer from [Mechanism B], leading to [Outcome C].',
            conclusion:
              'In conclusion, shopping centres are fine for occasional relaxation, yet teenagers still need regular sports and music for healthy personal development.',
          },
          '6.0-6.5': {
            intro:
              'Increasingly, adolescents choose shopping malls over sports or musical pursuits during leisure hours. While air-conditioned retail centres offer safe social venues, I contend this shift remains harmful unless balanced with active pastimes.',
            body1:
              'On the one hand, malls deliver practical comfort for peer bonding. Given [Cause A], indoor venues provide [Mechanism B], allowing teens to [Outcome C].',
            body2:
              'On the other hand, neglecting physical exercise and creative arts undermines overall growth. When youth [Cause A], they face [Mechanism B], triggering [Outcome C].',
            conclusion:
              'In conclusion, occasional mall visits are harmless, yet prioritizing sports and music remains vital for long-term well-being.',
          },
        },
        translationScaffolds: {
          '01': 'Ngày nay, nhiều thanh thiếu niên dành thời gian rảnh ở trung tâm thương mại thay vì chơi thể thao hay âm nhạc. Dù trung tâm mua sắm là nơi thoải mái để gặp bạn bè, tôi tin thói quen này chỉ hợp lý khi được cân bằng với các sở thích năng động.',
          '02': 'Một mặt, trung tâm thương mại mang lại không gian an toàn và tiện lợi để giao lưu. Khi thời tiết ngoài trời quá nóng hoặc thiếu sân chơi, thanh thiếu niên tận hưởng không gian có điều hòa sạch sẽ để trò chuyện và giảm căng thẳng sau giờ học. Ví dụ, cuối tuần học sinh hay hẹn bạn ăn uống nhẹ nhàng tại siêu thị.',
          '03': 'Mặt khác, đi trung tâm mua sắm quá thường xuyên gây hại rõ rệt cho sức khỏe thể chất và sáng tạo. Nếu người trẻ dành hết thời gian rảnh ngồi quán xá và mua đồ, các em dễ thiếu vận động, lãng phí tiền bạc và đánh mất cơ hội rèn tinh thần làm việc nhóm hay chơi nhạc cụ.',
          '04': 'Tóm lại, trung tâm thương mại phù hợp cho việc thư giãn thỉnh thoảng, nhưng thanh thiếu niên vẫn cần thể thao và âm nhạc để phát triển bản thân lành mạnh. Cha mẹ nên hướng dẫn con chia sẻ thời gian cuối tuần hợp lý giữa vui chơi trong nhà và vận động ngoài trời.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh đúng ngữ pháp, thể hiện rõ quan điểm cân bằng hai mặt.',
        },
      },
      {
        id: 't1pn-positive',
        titleVi: 'Hướng 3: Nghiêng Tích cực (Trung tâm thương mại hiện đại đa năng & an toàn cho giới trẻ)',
        stanceEn:
          'Although traditional sports remain valuable, spending free time in modern shopping centres is largely positive because it offers safe social spaces, cultural entertainment, and indoor convenience.',
        stanceVi:
          'Dù thể thao truyền thống rất tốt, việc bạn trẻ dành thời gian ở trung tâm thương mại hiện đại nhìn chung tích cực vì an toàn, nhiều hoạt động giải trí văn hóa và tiện lợi quanh năm.',
        introVi:
          'Giới thiệu xu hướng thanh thiếu niên đến trung tâm thương mại. Nêu lập trường tích cực: trung tâm thương mại ngày nay là không gian cộng đồng an toàn, đa năng và gắn kết bạn bè.',
        body1: {
          pointVi: 'Đoạn 1: Mang lại môi trường gặp gỡ an toàn, có bảo vệ và tránh thời tiết xấu.',
          explainChain: {
            causeA: '(A) Ở đô thị lớn, đường phố đông xe cộ, ít công viên mát mẻ và nhiều khu vực thiếu an toàn buổi tối.',
            mechanismB: '(B) Trung tâm thương mại có điều hòa, camera an ninh và ánh sáng đầy đủ giúp phụ huynh yên tâm.',
            outcomeC: '(C) Thanh thiếu niên có nơi giao lưu với bạn bè lành mạnh và giảm căng thẳng học tập quanh năm.',
          },
          exampleVi: 'Ví dụ: Vào mùa mưa hoặc trưa hè gay gắt, học sinh vẫn có thể gặp nhau học nhóm hoặc trò chuyện trong khu nhà sách.',
          linkVi: 'Vì vậy, trung tâm thương mại đáp ứng rất tốt nhu cầu giao tiếp an toàn của tuổi teen.',
        },
        body2: {
          pointVi: 'Đoạn 2: Trung tâm hiện đại tích hợp nhà sách, rạp phim, sân trượt băng và lớp kỹ năng.',
          explainChain: {
            causeA: '(A) Trung tâm thương mại ngày nay không chỉ bán quần áo mà còn mở rạp chiếu phim, khu sách và câu lạc bộ giải trí.',
            mechanismB: '(B) Người trẻ vừa xem phim mở rộng hiểu biết, vừa chơi bowling hay trò chơi vận động trong nhà.',
            outcomeC: '(C) Thúc đẩy phát triển xã hội, thư giãn tinh thần và thậm chí kích thích kinh tế địa phương.',
          },
          exampleVi: 'Ví dụ: Nhiều bạn trẻ cuối tuần vào nhà sách đọc truyện hoặc rủ nhau chơi bowling ngay trong cùng một tòa nhà.',
          linkVi: 'Do đó, xu hướng này mang lại trải nghiệm giải trí hiện đại và tiện ích.',
        },
        conclusionVi:
          'Tóm lại, trung tâm thương mại hiện đại là điểm đến tích cực giúp thanh thiếu niên giao lưu an toàn và tận hưởng nhiều hình thức giải trí đa dạng.',
        templateFrames: {
          intro:
            'In many cities, teenagers prefer spending free time in shopping centres rather than doing traditional sports or music. I believe this is a positive development because modern malls provide safe spaces to socialize and diverse indoor activities.',
          body1:
            'First, shopping centres offer a secure and comfortable environment for young people. Because [Cause A], malls give teenagers [Mechanism B], helping them [Outcome C].',
          body2:
            'Second, today’s malls are much more than simple shops. As [Cause A], young visitors can [Mechanism B], which supports [Outcome C].',
          conclusion:
            'In conclusion, spending free time at modern shopping centres is a positive trend that keeps youth safe, happy, and socially connected.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'In many cities, teenagers prefer spending free time in shopping centres rather than doing traditional sports or music. I believe this is a positive development because modern malls provide safe spaces to socialize and diverse indoor activities.',
            body1:
              'First, shopping centres offer a secure and comfortable environment for young people. Because [Cause A], malls give teenagers [Mechanism B], helping them [Outcome C].',
            body2:
              'Second, today’s malls are much more than simple shops. As [Cause A], young visitors can [Mechanism B], which supports [Outcome C].',
            conclusion:
              'In conclusion, spending free time at modern shopping centres is a positive trend that keeps youth safe, happy, and socially connected.',
          },
          '6.0-6.5': {
            intro:
              'An increasing number of adolescents spend leisure hours in shopping centres instead of traditional sports or music clubs. I consider this a positive trend because modern retail complexes provide secure social hubs and varied entertainment.',
            body1:
              'First, indoor shopping complexes shield teenagers from weather extremes and street hazards. Given [Cause A], supervised venues allow youth to [Mechanism B], strengthening [Outcome C].',
            body2:
              'Second, contemporary malls integrate bookstores, cinemas, and indoor recreation. By offering [Cause A], these centres help teens [Mechanism B], enriching [Outcome C].',
            conclusion:
              'In conclusion, modern malls serve as safe, multifaceted social venues that benefit teenagers’ well-being.',
          },
        },
        translationScaffolds: {
          '01': 'Ở nhiều thành phố, thanh thiếu niên thích dành thời gian rảnh trong trung tâm thương mại hơn là chơi thể thao hay âm nhạc truyền thống. Tôi tin đây là xu hướng tích cực vì các trung tâm hiện đại cung cấp nơi giao lưu an toàn và nhiều hoạt động trong nhà đa dạng.',
          '02': 'Thứ nhất, trung tâm thương mại mang lại môi trường an toàn và thoải mái cho người trẻ. Vì đường phố đông đúc hoặc thời tiết khắc nghiệt, trung tâm mua sắm có điều hòa và bảo vệ giúp học sinh dễ dàng giao lưu với bạn bè và giảm căng thẳng sau giờ học. Ví dụ, học sinh có thể gặp nhau ở khu nhà sách yên tĩnh bất kể trời mưa nắng.',
          '03': 'Thứ hai, trung tâm thương mại ngày nay không chỉ có cửa hàng quần áo. Nhờ tích hợp rạp chiếu phim, khu sách và sân chơi vận động trong nhà, thanh thiếu niên có thêm lựa chọn thư giãn và gắn kết xã hội lành mạnh. Ví dụ, nhiều bạn trẻ cuối tuần cùng chơi bowling hoặc chọn sách với bạn bè.',
          '04': 'Tóm lại, dành thời gian rảnh tại trung tâm thương mại hiện đại là xu hướng tích cực giúp giới trẻ kết nối an toàn và vui vẻ. Miễn là chi tiêu hợp lý, đây là không gian sinh hoạt cuối tuần rất tiện ích cho thanh thiếu niên đô thị.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh đúng ngữ pháp, bảo vệ quan điểm tích cực.',
        },
      },
    ],
    independentPromptEn:
      'Nowadays, many young people spend most of their free time playing video games rather than playing outdoor sports. Do you think this is a positive or negative development?',
    independentPromptVi:
      'Ngày nay, nhiều bạn trẻ dành phần lớn thời gian rảnh chơi trò chơi điện tử thay vì chơi thể thao ngoài trời. Bạn nghĩ đây là xu hướng tích cực hay tiêu cực?',
  },
  {
    id: 't1-agree-disagree',
    bandTier: '4.5-5.5',
    essayTypeKey: 'agree_disagree',
    examSourceVi: 'Đề thi thật IELTS (IELTS-Blog · 2024–2025)',
    categoryVi: 'Giao thông & Ngân sách công',
    questionTypeVi: 'Agree or Disagree (Opinion)',
    titleVi: 'Chính phủ tài trợ giao thông công cộng miễn phí cho người dân',
    promptEn:
      'Some people believe that public transport should be funded by the government so that it is free for users. To what extent do you agree or disagree?',
    promptVi:
      'Một số người cho rằng giao thông công cộng nên được chính phủ chi trả hoàn toàn để miễn phí cho người sử dụng. Bạn đồng ý hay không đồng ý ở mức độ nào?',
    keywords: ['public transport', 'funded by the government', 'free for users', 'agree or disagree'],
    pitfallsVi: [
      'Nêu đồng ý ở Mở bài nhưng Thân bài lại nói quá nhiều về gánh nặng thuế mà không chốt lập trường.',
      'Quên giải thích cơ chế vì sao miễn phí xe buýt/tàu điện giúp giảm kẹt xe và ô nhiễm.',
    ],
    backgroundKnowledgeVi: {
      title: 'Kiến thức nền: Trợ giá giao thông công cộng & Đô thị xanh',
      summary:
        'Một số thành phố như Luxembourg đã miễn phí hoàn toàn phương tiện công cộng để giảm xe cá nhân. Tuy nhiên, miễn phí vé cũng đòi hỏi nguồn thuế ổn định và đầu tư chất lượng dịch vụ để hành khách thực sự chuyển đổi thói quen.',
      keyFacts: [
        'Miễn phí vé giúp người thu nhập thấp và học sinh tiết kiệm chi phí đi lại hằng ngày.',
        'Khi nhiều người bỏ xe máy/ô tô chuyển sang xe buýt, đường phố thông thoáng và ít khói bụi hơn.',
      ],
    },
    vocabList: [
      { id: 't1ad-1', stt: 1, term: 'public transport', ipa: '/ˌpʌb.lɪk ˈtræn.spɔːt/', pos: 'n', meaningVi: 'giao thông công cộng', exampleEn: 'Good public transport makes city life much easier.', exampleVi: 'Giao thông công cộng tốt giúp cuộc sống đô thị dễ dàng hơn.' },
      { id: 't1ad-2', stt: 2, term: 'traffic congestion', ipa: '/ˈtræf.ɪk kənˈdʒes.tʃən/', pos: 'n', meaningVi: 'tắc nghẽn giao thông', exampleEn: 'Free buses can help reduce traffic congestion during rush hour.', exampleVi: 'Xe buýt miễn phí giúp giảm ùn tắc giao thông giờ cao điểm.' },
      { id: 't1ad-3', stt: 3, term: 'air pollution', ipa: '/ˈeə pəˌluː.ʃən/', pos: 'n', meaningVi: 'ô nhiễm không khí', exampleEn: 'Fewer private cars mean lower air pollution in big cities.', exampleVi: 'Ít xe cá nhân hơn đồng nghĩa mức ô nhiễm không khí thấp hơn.' },
      { id: 't1ad-4', stt: 4, term: 'save money', ipa: '/seɪv ˈmʌn.i/', pos: 'phr', meaningVi: 'tiết kiệm tiền', exampleEn: 'Students can save money if train tickets are free.', exampleVi: 'Sinh viên có thể tiết kiệm tiền nếu vé tàu được miễn phí.' },
      { id: 't1ad-5', stt: 5, term: 'government budget', ipa: '/ˈɡʌv.ən.mənt ˈbʌdʒ.ɪt/', pos: 'n', meaningVi: 'ngân sách chính phủ', exampleEn: 'Running free trains requires a large government budget.', exampleVi: 'Vận hành tàu miễn phí đòi hỏi ngân sách chính phủ lớn.' },
      { id: 't1ad-6', stt: 6, term: 'low-income families', ipa: '/ləʊ ˈɪn.kʌm ˈfæm.əl.iz/', pos: 'n', meaningVi: 'các gia đình thu nhập thấp', exampleEn: 'Free travel directly supports low-income families.', exampleVi: 'Đi lại miễn phí hỗ trợ trực tiếp cho các gia đình thu nhập thấp.' },
      { id: 't1ad-7', stt: 7, term: 'private vehicles', ipa: '/ˈpraɪ.vət ˈviː.ə.kəlz/', pos: 'n', meaningVi: 'phương tiện cá nhân', exampleEn: 'Many workers rely on private vehicles to reach factories.', exampleVi: 'Nhiều công nhân phụ thuộc vào xe cá nhân để đi làm.' },
      { id: 't1ad-8', stt: 8, term: 'rush hour', ipa: '/ˈrʌʃ ˌaʊər/', pos: 'n', meaningVi: 'giờ cao điểm', exampleEn: 'Roads are always crowded during morning rush hour.', exampleVi: 'Đường phố luôn đông đúc vào giờ cao điểm buổi sáng.' },
      { id: 't1ad-9', stt: 9, term: 'commute to work', ipa: '/kəˈmjuːt tuː wɜːk/', pos: 'phr', meaningVi: 'đi làm hằng ngày', exampleEn: 'Millions of citizens commute to work by bus.', exampleVi: 'Hàng triệu người dân đi làm hằng ngày bằng xe buýt.' },
      { id: 't1ad-10', stt: 10, term: 'protect the environment', ipa: '/prəˈtekt ði ɪnˈvaɪ.rən.mənt/', pos: 'phr', meaningVi: 'bảo vệ môi trường', exampleEn: 'Using buses is a practical way to protect the environment.', exampleVi: 'Dùng xe buýt là cách thiết thực để bảo vệ môi trường.' },
      { id: 't1ad-11', stt: 11, term: 'pay taxes', ipa: '/peɪ ˈtæk.sɪz/', pos: 'phr', meaningVi: 'đóng thuế', exampleEn: 'Citizens pay taxes to support public services.', exampleVi: 'Người dân đóng thuế để duy trì dịch vụ công.' },
      { id: 't1ad-12', stt: 12, term: 'service quality', ipa: '/ˈsɜː.vɪs ˈkwɒl.ə.ti/', pos: 'n', meaningVi: 'chất lượng dịch vụ', exampleEn: 'Transport companies must keep high service quality.', exampleVi: 'Các đơn vị vận tải phải giữ chất lượng dịch vụ cao.' },
      { id: 't1ad-13', stt: 13, term: 'clean and safe', ipa: '/kliːn ənd seɪf/', pos: 'phr', meaningVi: 'sạch sẽ và an toàn', exampleEn: 'People will ride buses if stations are clean and safe.', exampleVi: 'Người dân sẽ đi xe buýt nếu bến trạm sạch sẽ và an toàn.' },
      { id: 't1ad-14', stt: 14, term: 'daily expenses', ipa: '/ˈdeɪ.li ɪkˈspen.sɪz/', pos: 'n', meaningVi: 'chi phí sinh hoạt hằng ngày', exampleEn: 'High petrol costs increase daily expenses for workers.', exampleVi: 'Giá xăng cao làm tăng chi phí sinh hoạt hằng ngày.' },
      { id: 't1ad-15', stt: 15, term: 'traffic accidents', ipa: '/ˈtræf.ɪk ˈæk.sɪ.dənts/', pos: 'n', meaningVi: 'tai nạn giao thông', exampleEn: 'Fewer motorbikes on streets reduce traffic accidents.', exampleVi: 'Ít xe máy ngoài đường giúp giảm tai nạn giao thông.' },
      { id: 't1ad-16', stt: 16, term: 'equal access', ipa: '/ˈiː.kwəl ˈæk.ses/', pos: 'n', meaningVi: 'cơ hội tiếp cận bình đẳng', exampleEn: 'Free transit gives everyone equal access to jobs.', exampleVi: 'Đi lại miễn phí giúp mọi người tiếp cận việc làm bình đẳng.' },
      { id: 't1ad-17', stt: 17, term: 'public health', ipa: '/ˈpʌb.lɪk helθ/', pos: 'n', meaningVi: 'sức khỏe cộng đồng', exampleEn: 'Cleaner air leads to better public health.', exampleVi: 'Không khí sạch hơn giúp cải thiện sức khỏe cộng đồng.' },
      { id: 't1ad-18', stt: 18, term: 'practical solution', ipa: '/ˈpræk.tɪ.kəl səˈluː.ʃən/', pos: 'n', meaningVi: 'giải pháp thiết thực', exampleEn: 'Free bus tickets can be a practical solution for crowded cities.', exampleVi: 'Vé xe buýt miễn phí có thể là giải pháp thiết thực cho đô thị đông đúc.' },
      { id: 't1ad-19', stt: 19, term: 'maintain buses', ipa: '/meɪnˈteɪn ˈbʌs.ɪz/', pos: 'phr', meaningVi: 'bảo dưỡng xe buýt', exampleEn: 'Money is also needed to repair and maintain buses.', exampleVi: 'Cần có kinh phí để sửa chữa và bảo dưỡng xe buýt.' },
      { id: 't1ad-20', stt: 20, term: 'social benefit', ipa: '/ˈsəʊ.ʃəl ˈben.ɪ.fɪt/', pos: 'n', meaningVi: 'lợi ích xã hội', exampleEn: 'Cleaner transport brings a clear social benefit to all.', exampleVi: 'Giao thông sạch mang lại lợi ích xã hội rõ ràng cho tất cả mọi người.' },
    ],
    approaches: [
      {
        id: 't1ad-agree',
        titleVi: 'Hướng chuẩn: Đồng ý hoàn toàn (Strongly Agree)',
        stanceEn: 'I completely agree that governments should make public transport free because it lowers traffic pollution and helps low-income citizens.',
        stanceVi: 'Tôi hoàn toàn đồng ý chính phủ nên miễn phí giao thông công cộng vì giúp giảm ô nhiễm kẹt xe và hỗ trợ người thu nhập thấp.',
        introVi: 'Paraphrase ý kiến về việc chính phủ tài trợ miễn phí giao thông công cộng. Khẳng định đồng ý hoàn toàn.',
        body1: {
          pointVi: 'Lý do 1: Khuyến khích người dân bỏ xe cá nhân, giảm tắc đường và ô nhiễm.',
          explainChain: {
            causeA: '(A) Khi xe buýt và tàu điện hoàn toàn miễn phí, người đi làm tiết kiệm được tiền xăng và vé gửi xe.',
            mechanismB: '(B) Nhiều tài xế sẵn sàng để xe máy hoặc ô tô ở nhà và đi làm bằng phương tiện công cộng.',
            outcomeC: '(C) Lượng xe trên đường giảm mạnh, giúp giảm kẹt xe giờ cao điểm và cải thiện không khí sạch hơn.',
          },
          exampleVi: 'Ví dụ: Sau khi Luxembourg miễn phí tàu điện và xe buýt, nhiều người lao động chọn đi tàu thay vì lái ô tô riêng.',
          linkVi: 'Vì vậy, giao thông miễn phí bảo vệ môi trường đô thị rất hiệu quả.',
        },
        body2: {
          pointVi: 'Lý do 2: Giảm gánh nặng tài chính cho học sinh, sinh viên và gia đình thu nhập thấp.',
          explainChain: {
            causeA: '(A) Chi phí đi lại chiếm phần đáng kể trong ngân sách hằng tháng của người lao động nghèo.',
            mechanismB: '(B) Nhờ không phải mua vé tàu xe, các hộ gia đình giữ lại tiền cho ăn uống, học tập và y tế.',
            outcomeC: '(C) Mọi công dân đều có cơ hội tiếp cận việc làm và trường học bình đẳng hơn.',
          },
          exampleVi: 'Ví dụ: Sinh viên đại học sống xa trường không còn lo tốn tiền vé xe buýt mỗi tháng.',
          linkVi: 'Do đó, đầu tư ngân sách công vào vé miễn phí mang lại giá trị công bằng xã hội cao.',
        },
        conclusionVi: 'Tóm lại, chính phủ nên tài trợ miễn phí giao thông công cộng để bảo vệ môi trường và hỗ trợ đời sống người dân.',
        templateFrames: {
          intro: 'Many people argue that governments should pay for public transport so citizens can travel for free. I completely agree with this idea because it reduces pollution and supports poor families.',
          body1: 'First, free buses and trains help solve traffic congestion. When tickets cost nothing, [Cause A], so more commuters [Mechanism B]. As a result, cities enjoy [Outcome C].',
          body2: 'Second, free transport reduces daily expenses for low-income families. Since workers do not pay for tickets, [Mechanism B], which creates [Outcome C].',
          conclusion: 'In conclusion, making public transport free is a smart policy that protects the environment and improves daily life.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro: 'Many people argue that governments should pay for public transport so citizens can travel for free. I completely agree with this idea because it reduces pollution and supports poor families.',
            body1: 'First, free buses and trains help solve traffic congestion. When tickets cost nothing, [Cause A], so more commuters [Mechanism B]. As a result, cities enjoy [Outcome C].',
            body2: 'Second, free transport reduces daily expenses for low-income families. Since workers do not pay for tickets, [Mechanism B], which creates [Outcome C].',
            conclusion: 'In conclusion, making public transport free is a smart policy that protects the environment and improves daily life.',
          },
          '6.0-6.5': {
            intro: 'It is often proposed that state budgets should subsidize public transit completely so passengers ride free of charge. I firmly agree with this policy because it curbs urban pollution and eases financial pressure on lower-income households.',
            body1: 'First, eliminating fares encourages commuters to abandon private vehicles. Once [Cause A], drivers willingly [Mechanism B], thereby achieving [Outcome C].',
            body2: 'Second, complimentary transit promotes equal access to work and schooling. By removing travel costs, [Mechanism B], which delivers [Outcome C].',
            conclusion: 'In conclusion, government-funded free transit offers compelling environmental and social benefits for modern cities.',
          },
        },
        translationScaffolds: {
          '01': 'Nhiều người cho rằng chính phủ nên chi trả cho giao thông công cộng để người dân được đi lại miễn phí. Tôi hoàn toàn đồng ý với ý kiến này vì nó giúp giảm ô nhiễm và hỗ trợ các gia đình thu nhập thấp.',
          '02': 'Thứ nhất, xe buýt và tàu điện miễn phí giúp giảm ùn tắc giao thông. Khi vé không mất tiền, người đi làm tiết kiệm được chi phí hằng ngày nên sẵn sàng bỏ xe cá nhân để đi xe buýt vào giờ cao điểm. Kết quả là thành phố giảm tắc đường và ô nhiễm không khí rõ rệt. Ví dụ, nhiều công nhân chọn đi tàu điện miễn phí thay vì lái xe máy đi làm.',
          '03': 'Thứ hai, giao thông miễn phí làm giảm chi phí sinh hoạt cho các gia đình thu nhập thấp. Vì học sinh và người lao động không phải mua vé mỗi ngày, họ có thể tiết kiệm tiền cho thực phẩm và học tập, tạo cơ hội tiếp cận việc làm bình đẳng hơn. Ví dụ, sinh viên sống xa trường sẽ đỡ gánh nặng tài chính đáng kể.',
          '04': 'Tóm lại, miễn phí giao thông công cộng là một giải pháp thiết thực giúp bảo vệ môi trường và mang lại lợi ích xã hội cho mọi công dân. Nhà nước nên duy trì chất lượng dịch vụ sạch sẽ và an toàn để người dân gắn bó lâu dài với xe buýt và tàu điện.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh đúng ngữ pháp, thể hiện rõ lập trường đồng ý hoàn toàn.',
        },
      },
      {
        id: 't1ad-partly',
        titleVi: 'Hướng 2: Đồng ý một phần (Partly Agree — Nên miễn phí nhưng phải tăng chất lượng & tránh quá tải thuế)',
        stanceEn:
          'While free public transport reduces car dependency and supports poor citizens, I only partly agree because governments also need sufficient revenue to maintain quality and reliability.',
        stanceVi:
          'Dù miễn phí giúp giảm xe cá nhân và hỗ trợ người nghèo, tôi chỉ đồng ý một phần vì nhà nước cần ngân sách duy trì chất lượng dịch vụ và ưu tiên giảm giá cho nhóm yếu thế.',
        introVi:
          'Paraphrase đề xuất miễn phí giao thông công cộng bằng tiền chính phủ. Nêu lập trường Partly Agree: nên trợ giá mạnh nhưng thu phí nhỏ hợp lý để bảo dưỡng xe.',
        body1: {
          pointVi: 'Đoạn 1 (Mặt đồng ý): Vé miễn phí thu hút người dân đi xe buýt và giúp gia đình thu nhập thấp.',
          explainChain: {
            causeA: '(A) Khi không tốn tiền vé, học sinh và công nhân tiết kiệm được khoản chi đi lại hằng ngày.',
            mechanismB: '(B) Nhiều người bỏ xe cá nhân chuyển sang xe buýt hoặc tàu điện.',
            outcomeC: '(C) Giúp giảm ùn tắc giờ cao điểm và giảm ô nhiễm không khí đô thị.',
          },
          exampleVi: 'Ví dụ: Sinh viên ở thành phố lớn tiết kiệm đáng kể chi phí mỗi tháng nếu đi xe buýt miễn phí.',
          linkVi: 'Bởi vậy, trợ giá giao thông công cộng mang lại lợi ích xã hội rõ rệt.',
        },
        body2: {
          pointVi: 'Đoạn 2 (Mặt phản biện): Miễn phí hoàn toàn gây áp lực thuế và dễ làm giảm chất lượng bảo dưỡng.',
          explainChain: {
            causeA: '(A) Vận hành và bảo dưỡng xe buýt, tàu điện đòi hỏi ngân sách chính phủ khổng lồ mỗi năm.',
            mechanismB: '(B) Nếu bỏ hoàn toàn tiền vé, nhà nước phải tăng thuế hoặc cắt kinh phí cho y tế, giáo dục, khiến chất lượng dịch vụ xuống cấp.',
            outcomeC: '(C) Xe cũ bẩn và trễ giờ sẽ làm người dân quay lại dùng xe cá nhân.',
          },
          exampleVi: 'Ví dụ: Thay vì miễn phí cho người giàu, chính phủ nên giữ giá vé rẻ và miễn phí riêng cho học sinh, người cao tuổi.',
          linkVi: 'Do đó, chỉ nên đồng ý một phần để vừa giúp người cần vừa giữ dịch vụ sạch đẹp.',
        },
        conclusionVi:
          'Tóm lại, chính phủ nên trợ giá sâu cho người thu nhập thấp và học sinh hơn là miễn phí hoàn toàn cho mọi người.',
        templateFrames: {
          intro:
            'Some people propose that governments should make all public transport free for citizens. While free travel brings clear benefits, I only partly agree because authorities also need steady funds to keep buses and trains clean and reliable.',
          body1:
            'On the one hand, free tickets encourage people to leave private vehicles at home. When [Cause A], more commuters [Mechanism B], helping cities achieve [Outcome C].',
          body2:
            'On the other hand, completely free transport creates heavy pressure on the government budget. Because [Cause A], removing all ticket income can [Mechanism B], which makes [Outcome C].',
          conclusion:
            'In conclusion, keeping ticket prices very low and offering free passes only to students and poor families is more practical than making transit free for everyone.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Some people propose that governments should make all public transport free for citizens. While free travel brings clear benefits, I only partly agree because authorities also need steady funds to keep buses and trains clean and reliable.',
            body1:
              'On the one hand, free tickets encourage people to leave private vehicles at home. When [Cause A], more commuters [Mechanism B], helping cities achieve [Outcome C].',
            body2:
              'On the other hand, completely free transport creates heavy pressure on the government budget. Because [Cause A], removing all ticket income can [Mechanism B], which makes [Outcome C].',
            conclusion:
              'In conclusion, keeping ticket prices very low and offering free passes only to students and poor families is more practical than making transit free for everyone.',
          },
          '6.0-6.5': {
            intro:
              'It is often suggested that public transit ought to be fully state-funded and free for riders. While free fares stimulate ridership and aid low-income families, I only partially agree since ticket revenue remains vital for service quality.',
            body1:
              'On the one hand, eliminating fares makes buses an attractive daily option. Once [Cause A], commuters shift away from cars and [Mechanism B], reducing [Outcome C].',
            body2:
              'On the other hand, zero-fare systems strain public finances. Given [Cause A], losing all fare revenue may [Mechanism B], ultimately causing [Outcome C].',
            conclusion:
              'In conclusion, subsidized fares targeted at students and low-income workers strike a healthier balance than blanket free transit.',
          },
        },
        translationScaffolds: {
          '01': 'Một số người đề xuất chính phủ nên miễn phí hoàn toàn giao thông công cộng cho người dân. Dù đi lại miễn phí mang lại lợi ích rõ rệt, tôi chỉ đồng ý một phần vì nhà nước vẫn cần nguồn tiền ổn định để giữ xe buýt và tàu điện sạch sẽ, đúng giờ.',
          '02': 'Một mặt, vé miễn phí khuyến khích người dân để xe cá nhân ở nhà. Khi học sinh và người lao động tiết kiệm được chi phí đi lại, nhiều người chọn xe buýt thay cho xe máy, giúp giảm tắc nghẽn giao thông và ô nhiễm không khí.',
          '03': 'Mặt khác, giao thông miễn phí hoàn toàn gây áp lực nặng lên ngân sách chính phủ. Vì việc vận hành và bảo dưỡng xe buýt rất tốn kém, mất hoàn toàn tiền vé có thể buộc nhà nước tăng thuế hoặc để chất lượng dịch vụ xuống cấp. Ví dụ, nên giữ vé giá rẻ và miễn phí riêng cho người thu nhập thấp.',
          '04': 'Tóm lại, giữ giá vé thật rẻ kết hợp miễn phí cho học sinh và gia đình khó khăn sẽ thiết thực hơn miễn phí đại trà. Cách làm này vừa bảo vệ ngân sách công vừa đảm bảo mọi người đều tiếp cận được giao thông sạch và an toàn.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh rõ ràng, thể hiện quan điểm đồng ý một phần.',
        },
      },
      {
        id: 't1ad-disagree',
        titleVi: 'Hướng 3: Không đồng ý (Tài trợ miễn phí tốn thuế & không giải quyết kẹt xe nếu xe buýt chậm)',
        stanceEn:
          'I disagree with making public transport free because it places an unfair burden on taxpayers and fails to attract car owners unless speed and reliability improve first.',
        stanceVi:
          'Tôi không đồng ý miễn phí hoàn toàn vì gây gánh nặng thuế cho người dân và không thể thuyết phục người đi ô tô chuyển sang xe buýt nếu tốc độ và chất lượng chưa tốt.',
        introVi:
          'Paraphrase ý kiến chính phủ chi trả hoàn toàn giao thông công cộng. Khẳng định lập trường không đồng ý: ngân sách nên đầu tư nâng cấp tuyến đường và chất lượng xe thay vì miễn vé.',
        body1: {
          pointVi: 'Lý do 1: Tạo gánh nặng thuế cho mọi người dân, kể cả vùng nông thôn không có tàu điện.',
          explainChain: {
            causeA: '(A) Tiền miễn phí vé thực chất vẫn lấy từ thuế mà công dân đóng hằng năm.',
            mechanismB: '(B) Người dân ở vùng quê hoặc nơi thiếu bến xe buýt phải đóng thuế cho dịch vụ mà họ không dùng, đồng thời ngân sách y tế và trường học có thể bị chia bớt.',
            outcomeC: '(C) Gây bất công tài chính và áp lực lên ngân sách quốc gia.',
          },
          exampleVi: 'Ví dụ: Công nhân ở thị trấn nhỏ không có tàu điện vẫn phải trả thuế nuôi hệ thống tàu điện thành phố lớn.',
          linkVi: 'Vì vậy, miễn phí toàn bộ là chính sách chưa công bằng.',
        },
        body2: {
          pointVi: 'Lý do 2: Người đi xe riêng cần tốc độ và tiện nghi chứ không chỉ vì giá vé rẻ.',
          explainChain: {
            causeA: '(A) Xe buýt hiện nay ở nhiều nơi thường chậm, đông đúc và dễ trễ giờ.',
            mechanismB: '(B) Dù vé có miễn phí, người đi ô tô và xe máy vẫn giữ xe cá nhân để chủ động thời gian đi làm.',
            outcomeC: '(C) Kẹt xe không giảm mà ngân sách lại thất thoát nguồn thu để nâng cấp xe mới.',
          },
          exampleVi: 'Ví dụ: Đầu tư làn đường riêng cho xe buýt nhanh giúp tiết kiệm thời gian và hút khách hiệu quả hơn giảm giá vé.',
          linkVi: 'Do đó, thu phí hợp lý để nâng chất lượng dịch vụ quan trọng hơn miễn phí.',
        },
        conclusionVi:
          'Tóm lại, chính phủ không nên miễn phí hoàn toàn giao thông công cộng mà hãy dùng tiền đó cải thiện tốc độ, độ sạch đẹp và độ phủ tuyến đường.',
        templateFrames: {
          intro:
            'Some people believe public transport should be completely free using government funds. I disagree with this idea because it burdens taxpayers unfairly and fails to improve transport quality.',
          body1:
            'First, free public transport increases financial pressure on all taxpayers. Because [Cause A], rural citizens end up [Mechanism B], creating [Outcome C].',
          body2:
            'Second, free tickets alone cannot convince drivers to stop using private cars. When [Cause A], car owners still [Mechanism B], meaning [Outcome C].',
          conclusion:
            'In conclusion, governments should charge fair ticket prices and invest money in faster, cleaner buses instead of offering free rides.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Some people believe public transport should be completely free using government funds. I disagree with this idea because it burdens taxpayers unfairly and fails to improve transport quality.',
            body1:
              'First, free public transport increases financial pressure on all taxpayers. Because [Cause A], rural citizens end up [Mechanism B], creating [Outcome C].',
            body2:
              'Second, free tickets alone cannot convince drivers to stop using private cars. When [Cause A], car owners still [Mechanism B], meaning [Outcome C].',
            conclusion:
              'In conclusion, governments should charge fair ticket prices and invest money in faster, cleaner buses instead of offering free rides.',
          },
          '6.0-6.5': {
            intro:
              'There is a proposal that governments should abolish public transport fares completely. I disagree with this approach because it imposes hidden tax burdens while failing to upgrade service speed and comfort.',
            body1:
              'First, zero-fare transit shifts expenses onto the broader tax base. Since [Cause A], people in areas without trains [Mechanism B], resulting in [Outcome C].',
            body2:
              'Second, reliability matters far more than price to private motorists. Where [Cause A], commuters continue to [Mechanism B], leaving [Outcome C] unsolved.',
            conclusion:
              'In conclusion, charging modest fares to fund faster, cleaner transit is far more effective than free tickets.',
          },
        },
        translationScaffolds: {
          '01': 'Một số người tin giao thông công cộng nên hoàn toàn miễn phí bằng tiền chính phủ. Tôi không đồng ý với ý kiến này vì nó tạo gánh nặng cho người đóng thuế và không nâng cao chất lượng dịch vụ.',
          '02': 'Thứ nhất, giao thông công cộng miễn phí làm tăng áp lực tài chính lên mọi người đóng thuế. Vì tiền vé được bù bằng thuế quốc gia, người dân ở vùng không có tàu điện phải trả tiền cho dịch vụ họ không dùng, tạo sự thiếu công bằng và áp lực ngân sách.',
          '03': 'Thứ hai, chỉ miễn phí vé không đủ thuyết phục tài xế bỏ xe cá nhân. Khi xe buýt còn chậm và đông vào giờ cao điểm, người đi làm vẫn giữ xe riêng để đúng giờ, khiến kẹt xe vẫn tiếp diễn. Ví dụ, mở làn đường ưu tiên và thêm xe mới hút khách tốt hơn miễn vé.',
          '04': 'Tóm lại, chính phủ nên thu giá vé hợp lý và đầu tư số tiền đó vào xe buýt nhanh, sạch sẽ và an toàn hơn thay vì miễn phí hoàn toàn. Chất lượng dịch vụ tốt mới là yếu tố giữ chân hành khách lâu dài.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh rõ ràng, bảo vệ quan điểm không đồng ý.',
        },
      },
    ],
    independentPromptEn:
      'Some people think governments should spend money on railways rather than roads. To what extent do you agree or disagree?',
    independentPromptVi:
      'Một số người cho rằng chính phủ nên đầu tư tiền vào đường sắt thay vì đường bộ. Bạn đồng ý hay không đồng ý ở mức độ nào?',
  },
  {
    id: 't1-discuss-both',
    bandTier: '4.5-5.5',
    essayTypeKey: 'discuss_both',
    examSourceVi: 'Đề thi thật IDP / British Council (2024–2025)',
    categoryVi: 'Giáo dục & Kiến thức thế giới',
    questionTypeVi: 'Discuss Both Views and Give Your Opinion',
    titleVi: 'Học sinh trung học học tin tức quốc tế như một môn học chính khóa',
    promptEn:
      'Some believe secondary students should learn international news as a subject at school, while some think it is a waste of time. Discuss both views and give your opinion.',
    promptVi:
      'Một số người tin rằng học sinh trung học nên học tin tức quốc tế như một môn học ở trường, trong khi người khác cho rằng điều đó lãng phí thời gian. Hãy thảo luận cả hai quan điểm và nêu ý kiến của bạn.',
    keywords: ['secondary students', 'international news', 'subject at school', 'waste of time', 'discuss both views'],
    pitfallsVi: [
      'Chỉ phân tích lợi ích mà quên giải thích vì sao một số người coi môn tin tức là lãng phí thời gian.',
      'Quên nêu quan điểm cá nhân rõ ràng.',
    ],
    backgroundKnowledgeVi: {
      title: 'Kiến thức nền: Giáo dục công dân toàn cầu & Tải lượng chương trình học',
      summary:
        'Hiểu biết thời sự thế giới giúp học sinh trung học mở rộng tư duy, ngoại ngữ và nhận thức xã hội. Ngược lại, phụ huynh lo lắng lịch học vốn đã nặng với toán, khoa học và thi cử sẽ bị phân tán nếu thêm môn mới.',
      keyFacts: [
        'Tin tức quốc tế giúp học sinh hiểu biến đổi khí hậu, kinh tế và văn hóa đa quốc gia.',
        'Nhiều người lo học sinh thiếu thời gian ôn các môn thi chính hoặc dễ bị quá tải thông tin tiêu cực.',
      ],
    },
    vocabList: [
      { id: 't1db-1', stt: 1, term: 'international news', ipa: '/ˌɪn.təˈnæʃ.ən.əl njuːz/', pos: 'n', meaningVi: 'tin tức quốc tế', exampleEn: 'Reading international news helps teenagers understand global events.', exampleVi: 'Đọc tin tức quốc tế giúp thanh thiếu niên hiểu các sự kiện toàn cầu.' },
      { id: 't1db-2', stt: 2, term: 'secondary students', ipa: '/ˈsek.ən.dər.i ˈstjuː.dənts/', pos: 'n', meaningVi: 'học sinh trung học', exampleEn: 'Secondary students already study many compulsory subjects.', exampleVi: 'Học sinh trung học đã phải học nhiều môn bắt buộc.' },
      { id: 't1db-3', stt: 3, term: 'waste of time', ipa: '/weɪst əv taɪm/', pos: 'phr', meaningVi: 'sự lãng phí thời gian', exampleEn: 'Some parents view extra non-exam lessons as a waste of time.', exampleVi: 'Một số phụ huynh coi các giờ học không thi cử là lãng phí thời gian.' },
      { id: 't1db-4', stt: 4, term: 'broaden knowledge', ipa: '/ˈbrɔː.dən ˈnɒl.ɪdʒ/', pos: 'phr', meaningVi: 'mở rộng kiến thức', exampleEn: 'Global articles broaden knowledge about other cultures.', exampleVi: 'Bài báo quốc tế giúp mở rộng kiến thức về các nền văn hóa khác.' },
      { id: 't1db-5', stt: 5, term: 'heavy workload', ipa: '/ˈhev.i ˈwɜːk.ləʊd/', pos: 'n', meaningVi: 'khối lượng bài vở nặng', exampleEn: 'Adding another subject may create a heavy workload.', exampleVi: 'Thêm môn học mới có thể tạo khối lượng bài vở nặng.' },
      { id: 't1db-6', stt: 6, term: 'core subjects', ipa: '/kɔː ˈsʌb.dʒekts/', pos: 'n', meaningVi: 'các môn học cốt lõi', exampleEn: 'Students must focus on core subjects like maths and science.', exampleVi: 'Học sinh cần tập trung vào các môn cốt lõi như toán và khoa học.' },
      { id: 't1db-7', stt: 7, term: 'critical thinking', ipa: '/ˈkrɪt.ɪ.kəl ˈθɪŋ.kɪŋ/', pos: 'n', meaningVi: 'tư duy phản biện', exampleEn: 'Discussing news articles builds critical thinking in class.', exampleVi: 'Thảo luận bài báo trên lớp giúp rèn tư duy phản biện.' },
      { id: 't1db-8', stt: 8, term: 'global issues', ipa: '/ˈɡləʊ.bəl ˈɪʃ.uːz/', pos: 'n', meaningVi: 'các vấn đề toàn cầu', exampleEn: 'Climate change is one of the biggest global issues today.', exampleVi: 'Biến đổi khí hậu là một trong những vấn đề toàn cầu lớn nhất.' },
      { id: 't1db-9', stt: 9, term: 'exam results', ipa: '/ɪɡˈzæm rɪˈzʌlts/', pos: 'n', meaningVi: 'kết quả thi cử', exampleEn: 'High schoolers feel pressured to get high exam results.', exampleVi: 'Học sinh cấp ba chịu áp lực đạt kết quả thi cử cao.' },
      { id: 't1db-10', stt: 10, term: 'school timetable', ipa: '/skuːl ˈtaɪmˌteɪ.bəl/', pos: 'n', meaningVi: 'thời khóa biểu ở trường', exampleEn: 'There is little space left in the school timetable.', exampleVi: 'Thời khóa biểu ở trường không còn nhiều tiết trống.' },
      { id: 't1db-11', stt: 11, term: 'reliable sources', ipa: '/rɪˈlaɪ.ə.bəl ˈsɔː.sɪz/', pos: 'n', meaningVi: 'nguồn thông tin đáng tin cậy', exampleEn: 'Teachers can guide students to read reliable sources.', exampleVi: 'Giáo viên có thể hướng dẫn học sinh đọc nguồn tin đáng tin cậy.' },
      { id: 't1db-12', stt: 12, term: 'fake news', ipa: '/feɪk njuːz/', pos: 'n', meaningVi: 'tin giả', exampleEn: 'Young users easily believe fake news on social media.', exampleVi: 'Người dùng trẻ dễ tin vào tin giả trên mạng xã hội.' },
      { id: 't1db-13', stt: 13, term: 'future careers', ipa: '/ˈfjuː.tʃər kəˈrɪəz/', pos: 'n', meaningVi: 'nghề nghiệp tương lai', exampleEn: 'Understanding world economics helps students choose future careers.', exampleVi: 'Hiểu kinh tế thế giới giúp học sinh định hướng nghề nghiệp tương lai.' },
      { id: 't1db-14', stt: 14, term: 'communication skills', ipa: '/kəˌmjuː.nɪˈkeɪ.ʃən skɪlz/', pos: 'n', meaningVi: 'kỹ năng giao tiếp', exampleEn: 'Debating weekly news improves students’ communication skills.', exampleVi: 'Tranh luận tin tức hằng tuần cải thiện kỹ năng giao tiếp.' },
      { id: 't1db-15', stt: 15, term: 'become stressed', ipa: '/bɪˈkʌm strest/', pos: 'phr', meaningVi: 'trở nên căng thẳng', exampleEn: 'Teenagers can become stressed if they have too many tests.', exampleVi: 'Học sinh dễ căng thẳng nếu có quá nhiều bài kiểm tra.' },
      { id: 't1db-16', stt: 16, term: 'short sessions', ipa: '/ʃɔːt ˈseʃ.ənz/', pos: 'n', meaningVi: 'các buổi học ngắn', exampleEn: 'News can be taught through short sessions once a week.', exampleVi: 'Tin tức có thể được lồng ghép qua các buổi ngắn mỗi tuần một lần.' },
      { id: 't1db-17', stt: 17, term: 'social awareness', ipa: '/ˈsəʊ.ʃəl əˈweə.nəs/', pos: 'n', meaningVi: 'nhận thức xã hội', exampleEn: 'Following world events increases young people’s social awareness.', exampleVi: 'Theo dõi sự kiện thế giới nâng cao nhận thức xã hội của người trẻ.' },
      { id: 't1db-18', stt: 18, term: 'practical value', ipa: '/ˈpræk.tɪ.kəl ˈvæl.juː/', pos: 'n', meaningVi: 'giá trị thực tiễn', exampleEn: 'Learning about real-world issues brings strong practical value.', exampleVi: 'Học về các vấn đề thực tế mang lại giá trị thực tiễn cao.' },
      { id: 't1db-19', stt: 19, term: 'balance study time', ipa: '/ˈbæl.əns ˈstʌd.i taɪm/', pos: 'phr', meaningVi: 'cân bằng thời gian học', exampleEn: 'Schools need to balance study time for every subject.', exampleVi: 'Nhà trường cần cân bằng thời gian học cho mọi môn.' },
      { id: 't1db-20', stt: 20, term: 'well-informed citizens', ipa: '/wel ɪnˈfɔːmd ˈsɪt.ɪ.zənz/', pos: 'n', meaningVi: 'những công dân am hiểu', exampleEn: 'Good education prepares students to become well-informed citizens.', exampleVi: 'Giáo dục tốt chuẩn bị học sinh trở thành những công dân am hiểu.' },
    ],
    approaches: [
      {
        id: 't1db-support-light',
        titleVi: 'Hướng chuẩn: Thảo luận 2 chiều & Ủng hộ học tin tức vừa phải',
        stanceEn: 'While adding an extra subject could increase study pressure, I believe teaching international news in short weekly sessions helps students become well-informed citizens.',
        stanceVi: 'Dù thêm môn có thể tăng áp lực học, tôi tin dạy tin tức quốc tế qua các buổi ngắn giúp học sinh trở thành công dân am hiểu.',
        introVi: 'Giới thiệu hai luồng ý kiến về việc đưa tin tức quốc tế thành môn học ở bậc trung học. Nêu quan điểm cá nhân ủng hộ tích hợp hợp lý.',
        body1: {
          pointVi: 'Quan điểm 1: Vì sao nhiều người nghĩ môn học này lãng phí thời gian.',
          explainChain: {
            causeA: '(A) Học sinh trung học đã có thời khóa biểu dày đặc với toán, khoa học và ngoại ngữ.',
            mechanismB: '(B) Nếu thêm một môn mới kèm bài kiểm tra, các em bị tăng khối lượng bài vở và giảm thời gian ôn môn thi chính.',
            outcomeC: '(C) Điều này khiến học sinh căng thẳng và có thể ảnh hưởng kết quả thi cử.',
          },
          exampleVi: 'Ví dụ: Học sinh cuối cấp phải ôn thi tốt nghiệp thường không còn thời gian đọc thêm báo dài.',
          linkVi: 'Bởi vậy, lo ngại về quá tải chương trình là hoàn toàn có cơ sở.',
        },
        body2: {
          pointVi: 'Quan điểm 2 & Ý kiến cá nhân: Lợi ích thiết thực của tin tức quốc tế khi dạy khéo léo.',
          explainChain: {
            causeA: '(A) Giáo viên hướng dẫn học sinh đọc tin tức từ các nguồn đáng tin cậy mỗi tuần.',
            mechanismB: '(B) Học sinh biết cách phân biệt tin giả trên mạng và hiểu rõ các vấn đề toàn cầu như khí hậu hay kinh tế.',
            outcomeC: '(C) Các em rèn được tư duy phản biện và trở thành công dân am hiểu hơn.',
          },
          exampleVi: 'Ví dụ: Một tiết thảo luận tin tức ngắn mỗi tuần trong giờ tiếng Anh vừa mở rộng kiến thức vừa không gây áp lực thi cử.',
          linkVi: 'Vì thế, học tin tức quốc tế rất hữu ích nếu được tổ chức nhẹ nhàng.',
        },
        conclusionVi: 'Tóm lại, dù lo ngại quá tải thời khóa biểu là đúng, việc lồng ghép tin tức quốc tế giúp học sinh mở rộng hiểu biết thực tế.',
        templateFrames: {
          intro: 'Some people think secondary students should study international news as a school subject, while others consider it a waste of time. This essay will discuss both views and explain why learning global news in a balanced way is beneficial.',
          body1: 'On the one hand, critics worry about adding more lessons to a busy school timetable. Because students already [Cause A], a new subject can [Mechanism B], causing [Outcome C].',
          body2: 'On the other hand, studying world events brings clear practical value. When teachers guide students to [Cause A], teenagers learn to [Mechanism B], which helps them [Outcome C].',
          conclusion: 'In conclusion, although students need time for core subjects, short weekly sessions on international news help young people become well-informed citizens.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro: 'Some people think secondary students should study international news as a school subject, while others consider it a waste of time. This essay will discuss both views and explain why learning global news in a balanced way is beneficial.',
            body1: 'On the one hand, critics worry about adding more lessons to a busy school timetable. Because students already [Cause A], a new subject can [Mechanism B], causing [Outcome C].',
            body2: 'On the other hand, studying world events brings clear practical value. When teachers guide students to [Cause A], teenagers learn to [Mechanism B], which helps them [Outcome C].',
            conclusion: 'In conclusion, although students need time for core subjects, short weekly sessions on international news help young people become well-informed citizens.',
          },
          '6.0-6.5': {
            intro: 'Whether secondary schools should introduce international news as a formal subject sparks considerable debate. While opponents fear an excessive academic burden, I believe guided exposure to global affairs equips teenagers with vital critical thinking skills.',
            body1: 'On the one hand, skeptics argue that expanding the curriculum risks undermining core subjects. Since [Cause A], extra assignments can [Mechanism B], ultimately harming [Outcome C].',
            body2: 'On the other hand, structured discussion of world events counters misinformation. By helping students [Cause A], schools enable them to [Mechanism B], fostering [Outcome C].',
            conclusion: 'In conclusion, rather than overloading students with exams, incorporating brief news discussions creates well-informed future citizens.',
          },
        },
        translationScaffolds: {
          '01': 'Một số người nghĩ học sinh trung học nên học tin tức quốc tế như một môn ở trường, trong khi người khác coi đó là lãng phí thời gian. Bài viết sẽ bàn luận cả hai quan điểm và giải thích vì sao học tin tức thế giới một cách cân bằng mang lại nhiều lợi ích.',
          '02': 'Một mặt, nhiều người lo lắng khi thêm tiết học vào thời khóa biểu vốn đã bận rộn. Vì học sinh đã phải học nhiều môn cốt lõi, một môn học mới có thể tạo khối lượng bài vở nặng và làm các em căng thẳng, ảnh hưởng tới kết quả thi cử. Ví dụ, học sinh năm cuối cần tập trung ôn toán và ngoại ngữ cho kỳ thi lớn.',
          '03': 'Mặt khác, tìm hiểu các sự kiện thế giới mang lại giá trị thực tiễn cao. Khi giáo viên hướng dẫn học sinh đọc nguồn tin đáng tin cậy, các em học được cách tránh tin giả và hiểu rõ các vấn đề toàn cầu, giúp phát triển tư duy phản biện. Ví dụ, một buổi thảo luận ngắn mỗi tuần giúp học sinh trở thành công dân am hiểu hơn.',
          '04': 'Tóm lại, dù học sinh cần thời gian cho các môn chính, các buổi học ngắn về tin tức quốc tế rất có ích cho nhận thức xã hội của giới trẻ. Nhà trường nên tổ chức tiết thảo luận nhẹ nhàng mỗi tuần để vừa mở rộng hiểu biết vừa không gây áp lực thi cử.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh mạch lạc, đảm bảo phân tích đủ 2 quan điểm và ý kiến cá nhân.',
        },
      },
      {
        id: 't1db-compulsory',
        titleVi: 'Hướng 2: Thảo luận 2 chiều & Ủng hộ học chính thức như môn công dân toàn cầu',
        stanceEn:
          'While opponents fear extra homework, I believe making international news a regular school subject is worthwhile because it protects youth from fake news and prepares them for global careers.',
        stanceVi:
          'Dù có lo ngại về bài tập thêm, tôi tin đưa tin tức quốc tế thành môn chính thức rất xứng đáng vì giúp học sinh tránh tin giả và sẵn sàng cho nghề nghiệp toàn cầu.',
        introVi:
          'Nêu tranh luận về việc dạy tin tức quốc tế như môn học chính thức. Thảo luận hai phía và khẳng định ủng hộ đưa vào chương trình chính khóa.',
        body1: {
          pointVi: 'Quan điểm 1: Lo ngại việc thêm môn làm phân tán thời gian ôn các môn thi cốt lõi.',
          explainChain: {
            causeA: '(A) Nhiều phụ huynh chỉ quan tâm điểm số các môn bắt buộc như toán và khoa học.',
            mechanismB: '(B) Họ lo lắng thêm một môn thời sự sẽ làm học sinh tốn thời gian đọc báo thay vì làm bài tập thi.',
            outcomeC: '(C) Do đó coi môn tin tức là không cần thiết cho kỳ thi đại học.',
          },
          exampleVi: 'Ví dụ: Nhiều gia đình cho con học thêm toán buổi tối và hạn chế con xem thời sự.',
          linkVi: 'Tuy vậy, chỉ học để thi khiến nhiều bạn trẻ thiếu hiểu biết về thế giới thực.',
        },
        body2: {
          pointVi: 'Quan điểm 2 & Ủng hộ: Môn tin tức giúp chống tin giả và mở rộng tầm nhìn nghề nghiệp.',
          explainChain: {
            causeA: '(A) Thanh thiếu niên dành nhiều giờ trên mạng xã hội nơi tin giả lan truyền nhanh.',
            mechanismB: '(B) Nếu được giáo viên hướng dẫn đọc nguồn tin đáng tin cậy và thảo luận các vấn đề toàn cầu ngay tại trường.',
            outcomeC: '(C) Học sinh rèn kỹ năng giao tiếp, tư duy phản biện và chọn được nghề nghiệp tương lai phù hợp xu thế.',
          },
          exampleVi: 'Ví dụ: Hiểu về xu hướng năng lượng xanh hay công nghệ AI giúp học sinh chọn đúng ngành học đại học.',
          linkVi: 'Vì thế, dạy tin tức quốc tế chính thức mang lại giá trị thực tiễn vượt trội.',
        },
        conclusionVi:
          'Tóm lại, dù cần sắp xếp lịch hợp lý, dạy tin tức quốc tế như một môn học sẽ giúp học sinh trở nên am hiểu và bản lĩnh hơn trong thế giới hiện đại.',
        templateFrames: {
          intro:
            'There is debate about whether secondary schools should teach international news as a school subject. Although some parents see it as a waste of time, I believe it is an essential subject in today’s connected world.',
          body1:
            'On the one hand, opponents prioritize traditional exam subjects. Because [Cause A], parents worry extra news lessons might [Mechanism B], which could affect [Outcome C].',
          body2:
            'On the other hand, learning world news builds vital modern skills. When [Cause A], guided classroom reading helps students [Mechanism B], improving [Outcome C].',
          conclusion:
            'In conclusion, teaching international news is not a waste of time; it equips young people with critical thinking and real-world awareness.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'There is debate about whether secondary schools should teach international news as a school subject. Although some parents see it as a waste of time, I believe it is an essential subject in today’s connected world.',
            body1:
              'On the one hand, opponents prioritize traditional exam subjects. Because [Cause A], parents worry extra news lessons might [Mechanism B], which could affect [Outcome C].',
            body2:
              'On the other hand, learning world news builds vital modern skills. When [Cause A], guided classroom reading helps students [Mechanism B], improving [Outcome C].',
            conclusion:
              'In conclusion, teaching international news is not a waste of time; it equips young people with critical thinking and real-world awareness.',
          },
          '6.0-6.5': {
            intro:
              'Schools are divided over whether to establish international news as a formal subject. While skeptics view it as an unnecessary distraction from core exams, I contend it plays a crucial role in preparing youth for global citizenship.',
            body1:
              'On the one hand, critics concentrate narrowly on university entrance scores. Given [Cause A], families fear an extra module could [Mechanism B], risking [Outcome C].',
            body2:
              'On the other hand, media literacy is indispensable in the digital age. Because [Cause A], structured lessons train pupils to [Mechanism B], strengthening [Outcome C].',
            conclusion:
              'In conclusion, integrating international news into the curriculum protects students from misinformation and broadens future horizons.',
          },
        },
        translationScaffolds: {
          '01': 'Có nhiều tranh luận về việc trường trung học có nên dạy tin tức quốc tế như một môn học chính khóa hay không. Dù một số phụ huynh coi đây là lãng phí thời gian, tôi tin đó là môn học thiết yếu trong thế giới kết nối ngày nay.',
          '02': 'Một mặt, người phản đối đặt nặng các môn thi truyền thống. Vì cha mẹ muốn con đạt điểm cao ở toán và khoa học, họ lo thêm tiết thời sự sẽ lấy mất giờ ôn bài và ảnh hưởng kết quả thi cử.',
          '03': 'Mặt khác, học tin tức thế giới xây dựng những kỹ năng hiện đại quan trọng. Khi học sinh tiếp xúc nhiều tin giả trên mạng, giờ đọc báo có giáo viên hướng dẫn giúp các em phân biệt nguồn đáng tin cậy, cải thiện tư duy phản biện và định hướng nghề nghiệp tương lai.',
          '04': 'Tóm lại, dạy tin tức quốc tế không hề lãng phí thời gian mà trang bị cho người trẻ nhận thức xã hội và tư duy sắc bén. Nhà trường chỉ cần giảm bớt bài kiểm tra nặng nề để học sinh tiếp thu tự nhiên và hiệu quả.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh, thể hiện rõ 2 quan điểm và lập trường ủng hộ.',
        },
      },
      {
        id: 't1db-keep-optional',
        titleVi: 'Hướng 3: Thảo luận 2 chiều & Không nên bắt buộc thành môn riêng (Nên để học sinh tự chọn)',
        stanceEn:
          'Although global awareness is useful, I believe international news should not become a compulsory school subject because students already face heavy workloads and can read news freely outside class.',
        stanceVi:
          'Dù hiểu biết thế giới rất hữu ích, tôi tin không nên biến tin tức quốc tế thành môn bắt buộc vì học sinh đã quá tải và hoàn toàn có thể đọc tin tự do ngoài giờ.',
        introVi:
          'Nêu tranh luận về việc thêm môn tin tức quốc tế ở cấp hai/cấp ba. Thảo luận hai chiều và nêu quan điểm không nên biến thành môn bắt buộc riêng biệt.',
        body1: {
          pointVi: 'Quan điểm ủng hộ: Học tin tức giúp mở rộng kiến thức và hiểu vấn đề toàn cầu.',
          explainChain: {
            causeA: '(A) Tin tức quốc tế đề cập tới kinh tế, môi trường và văn hóa nhiều nước.',
            mechanismB: '(B) Học sinh biết thêm thông tin thực tế ngoài sách giáo khoa và rèn kỹ năng giao tiếp.',
            outcomeC: '(C) Giúp giới trẻ quan tâm hơn tới xã hội xung quanh.',
          },
          exampleVi: 'Ví dụ: Biết về biến đổi khí hậu giúp học sinh có ý thức tiết kiệm điện nước hơn.',
          linkVi: 'Dù vậy, không nhất thiết phải biến kiến thức này thành một môn học chấm điểm riêng.',
        },
        body2: {
          pointVi: 'Quan điểm phản đối (Ưu tiên cá nhân): Áp lực lịch học và sự sẵn có của tin tức miễn phí.',
          explainChain: {
            causeA: '(A) Thời khóa biểu hiện tại đã kín các môn cốt lõi và học sinh dễ bị căng thẳng vì thi cử.',
            mechanismB: '(B) Đồng thời, tin tức thế giới ngày nay miễn phí, dễ đọc trên điện thoại và tin thời sự thường nhiều tin tiêu cực gây lo âu.',
            outcomeC: '(C) Ép học sinh học thêm một môn mới gây quá tải không cần thiết.',
          },
          exampleVi: 'Ví dụ: Học sinh quan tâm có thể theo dõi bản tin 10 phút mỗi tối cùng gia đình thay vì ngồi học thêm một tiết ở trường.',
          linkVi: 'Bởi thế, để tin tức là hoạt động tự chọn ngoại khóa hợp lý hơn môn chính khóa.',
        },
        conclusionVi:
          'Tóm lại, tuy hiểu biết tin tức quốc tế là tốt, nhà trường không nên biến nó thành môn học bắt buộc để bảo vệ thời gian và sức khỏe tinh thần cho học sinh.',
        templateFrames: {
          intro:
            'Some people suggest teaching international news as a school subject for teenagers, while others disagree. While following world events has clear value, I believe schools should not make it a separate compulsory subject.',
          body1:
            'On the one hand, reading global news helps broaden students’ knowledge. By learning about [Cause A], teenagers can [Mechanism B], which strengthens [Outcome C].',
          body2:
            'On the other hand, adding a new school subject brings unnecessary stress. Since [Cause A], forcing pupils to study news in class can [Mechanism B], leading to [Outcome C].',
          conclusion:
            'In conclusion, global news should remain an optional hobby outside class rather than an extra compulsory subject in a crowded timetable.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Some people suggest teaching international news as a school subject for teenagers, while others disagree. While following world events has clear value, I believe schools should not make it a separate compulsory subject.',
            body1:
              'On the one hand, reading global news helps broaden students’ knowledge. By learning about [Cause A], teenagers can [Mechanism B], which strengthens [Outcome C].',
            body2:
              'On the other hand, adding a new school subject brings unnecessary stress. Since [Cause A], forcing pupils to study news in class can [Mechanism B], leading to [Outcome C].',
            conclusion:
              'In conclusion, global news should remain an optional hobby outside class rather than an extra compulsory subject in a crowded timetable.',
          },
          '6.0-6.5': {
            intro:
              'Whether international news belongs on the secondary school timetable generates considerable debate. Although global awareness benefits adolescents, I contend that turning current affairs into a mandatory subject is unnecessary.',
            body1:
              'On the one hand, following world news undeniably widens horizons. Exposure to [Cause A] enables young people to [Mechanism B], promoting [Outcome C].',
            body2:
              'On the other hand, school timetables are already saturated with academic pressures. Given [Cause A], formalizing news lessons risks [Mechanism B], triggering [Outcome C].',
            conclusion:
              'In conclusion, encouraging voluntary news reading at home is far wiser than adding another compulsory school subject.',
          },
        },
        translationScaffolds: {
          '01': 'Một số người đề xuất dạy tin tức quốc tế như một môn học ở trường cho thanh thiếu niên, trong khi người khác phản đối. Dù theo dõi sự kiện thế giới có giá trị rõ ràng, tôi tin nhà trường không nên biến nó thành một môn bắt buộc riêng biệt.',
          '02': 'Một mặt, đọc tin tức toàn cầu giúp mở rộng kiến thức của học sinh. Khi tìm hiểu các vấn đề kinh tế và môi trường, thanh thiếu niên rèn kỹ năng giao tiếp và nâng cao nhận thức xã hội.',
          '03': 'Mặt khác, thêm môn học mới tạo căng thẳng không cần thiết. Vì thời khóa biểu đã chật kín môn cốt lõi và tin tức luôn có sẵn miễn phí ngoài giờ, ép học sinh học thời sự trên lớp sẽ tăng khối lượng bài vở nặng và gây áp lực thêm.',
          '04': 'Tóm lại, tin tức quốc tế nên là thói quen tự chọn ngoài giờ học thay vì một môn bắt buộc trong thời khóa biểu vốn đã dày đặc. Nhà trường nên tập trung nâng cao chất lượng các môn nền tảng cho học sinh.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh, trình bày rõ hai chiều và lập trường không nên bắt buộc.',
        },
      },
    ],
    independentPromptEn:
      'Some people think schools should teach students how to manage money, while others believe academic subjects are more important. Discuss both views and give your opinion.',
    independentPromptVi:
      'Một số người cho rằng trường học nên dạy học sinh cách quản lý tiền bạc, trong khi người khác tin các môn học thuật quan trọng hơn. Thảo luận hai quan điểm và nêu ý kiến của bạn.',
  },
  {
    id: 't1-adv-disadv',
    bandTier: '4.5-5.5',
    essayTypeKey: 'adv_disadv',
    examSourceVi: 'Đề thi thật IELTS (2024)',
    categoryVi: 'Giáo dục Đại học & Tự lập',
    questionTypeVi: 'Advantages Outweigh Disadvantages',
    titleVi: 'Sinh viên đại học sống xa gia đình ở thành phố khác',
    promptEn:
      'In some countries, students live with their family while studying at a university. In other countries, students attend university in another city. Do the advantages of living away from the family home while attending university outweigh the disadvantages?',
    promptVi:
      'Ở một số nước, sinh viên sống cùng gia đình khi học đại học, trong khi ở nước khác họ tới thành phố khác học tập. Lợi ích của việc sống xa nhà khi học đại học có vượt trội hơn bất lợi không?',
    keywords: ['students', 'living away from family home', 'another city', 'advantages outweigh disadvantages'],
    pitfallsVi: [
      'Liệt kê cả lợi và hại nhưng không kết luận rõ bên nào nặng hơn.',
      'Quên nhắc tới yếu tố chi phí sinh hoạt hoặc nỗi nhớ nhà ở phần bất lợi.',
    ],
    backgroundKnowledgeVi: {
      title: 'Kiến thức nền: Cuộc sống tự lập của tân sinh viên',
      summary:
        'Rời gia đình lên thành phố lớn học đại học buộc sinh viên tự lo thuê trọ, nấu ăn, quản lý tiền bạc và lịch học. Dù giai đoạn đầu có thể tốn kém và cô đơn, kỹ năng tự lập này giúp các em trưởng thành nhanh chóng.',
      keyFacts: [
        'Bất lợi chính: tiền thuê phòng, tiền ăn cao hơn và cảm giác nhớ nhà (homesickness).',
        'Lợi ích lớn hơn: rèn tính tự lập, quản lý thời gian, giao lưu bạn mới và mở rộng cơ hội việc làm tại đô thị lớn.',
      ],
    },
    vocabList: [
      { id: 't1av-1', stt: 1, term: 'live away from home', ipa: '/lɪv əˈweɪ frəm həʊm/', pos: 'phr', meaningVi: 'sống xa nhà', exampleEn: 'Living away from home teaches teenagers how to solve daily problems.', exampleVi: 'Sống xa nhà dạy người trẻ cách tự giải quyết vấn đề hằng ngày.' },
      { id: 't1av-2', stt: 2, term: 'become independent', ipa: '/bɪˈkʌm ˌɪn.dɪˈpen.dənt/', pos: 'phr', meaningVi: 'trở nên tự lập', exampleEn: 'University life helps young adults become independent quickly.', exampleVi: 'Đời sống đại học giúp người trẻ nhanh chóng tự lập.' },
      { id: 't1av-3', stt: 3, term: 'living costs', ipa: '/ˈlɪv.ɪŋ kɒsts/', pos: 'n', meaningVi: 'chi phí sinh hoạt', exampleEn: 'Rent and food make living costs high in big cities.', exampleVi: 'Tiền thuê nhà và ăn uống khiến chi phí sinh hoạt ở thành phố lớn cao.' },
      { id: 't1av-4', stt: 4, term: 'feel homesick', ipa: '/fiːl ˈhəʊm.sɪk/', pos: 'phr', meaningVi: 'cảm thấy nhớ nhà', exampleEn: 'First-year students often feel homesick during the first month.', exampleVi: 'Sinh viên năm nhất thường thấy nhớ nhà trong tháng đầu.' },
      { id: 't1av-5', stt: 5, term: 'manage a budget', ipa: '/ˈmæn.ɪdʒ ə ˈbʌdʒ.ɪt/', pos: 'phr', meaningVi: 'quản lý ngân sách chi tiêu', exampleEn: 'Students must learn to manage a budget carefully each month.', exampleVi: 'Sinh viên phải học cách quản lý chi tiêu cẩn thận mỗi tháng.' },
      { id: 't1av-6', stt: 6, term: 'part-time job', ipa: '/ˈpɑːt taɪm dʒɒb/', pos: 'n', meaningVi: 'công việc làm thêm', exampleEn: 'Working a part-time job helps cover monthly rent.', exampleVi: 'Đi làm thêm giúp trang trải tiền thuê nhà hằng tháng.' },
      { id: 't1av-7', stt: 7, term: 'life skills', ipa: '/laɪf skɪlz/', pos: 'n', meaningVi: 'kỹ năng sống', exampleEn: 'Cooking and cleaning are essential life skills for adults.', exampleVi: 'Nấu ăn và dọn dẹp là kỹ năng sống thiết yếu của người trưởng thành.' },
      { id: 't1av-8', stt: 8, term: 'pay rent', ipa: '/peɪ rent/', pos: 'phr', meaningVi: 'trả tiền thuê trọ', exampleEn: 'Sharing an apartment helps friends pay rent more easily.', exampleVi: 'Ở ghép giúp bạn bè trả tiền thuê phòng dễ dàng hơn.' },
      { id: 't1av-9', stt: 9, term: 'make new friends', ipa: '/meɪk njuː frendz/', pos: 'phr', meaningVi: 'kết bạn mới', exampleEn: 'Living in a dormitory makes it easy to make new friends.', exampleVi: 'Ở ký túc xá giúp dễ dàng kết bạn mới.' },
      { id: 't1av-10', stt: 10, term: 'job opportunities', ipa: '/dʒɒb ˌɒp.əˈtjuː.nə.tiz/', pos: 'n', meaningVi: 'cơ hội việc làm', exampleEn: 'Large cities offer better job opportunities after graduation.', exampleVi: 'Các thành phố lớn mang lại cơ hội việc làm tốt hơn sau tốt nghiệp.' },
      { id: 't1av-11', stt: 11, term: 'time management', ipa: '/taɪm ˈmæn.ɪdʒ.mənt/', pos: 'n', meaningVi: 'quản lý thời gian', exampleEn: 'Balancing housework and study improves time management.', exampleVi: 'Cân bằng việc nhà và học tập giúp cải thiện quản lý thời gian.' },
      { id: 't1av-12', stt: 12, term: 'family support', ipa: '/ˈfæm.əl.i səˈpɔːt/', pos: 'n', meaningVi: 'sự hỗ trợ từ gia đình', exampleEn: 'Living at home gives students daily family support.', exampleVi: 'Ở nhà giúp sinh viên nhận được sự hỗ trợ hằng ngày từ gia đình.' },
      { id: 't1av-13', stt: 13, term: 'personal responsibility', ipa: '/ˈpɜː.sən.əl rɪˌspɒn.səˈbɪl.ə.ti/', pos: 'n', meaningVi: 'trách nhiệm cá nhân', exampleEn: 'Living alone strengthens a student’s personal responsibility.', exampleVi: 'Sống tự lập củng cố tinh thần trách nhiệm cá nhân.' },
      { id: 't1av-14', stt: 14, term: 'top universities', ipa: '/tɒp ˌjuː.nɪˈvɜː.sə.tiz/', pos: 'n', meaningVi: 'các trường đại học hàng đầu', exampleEn: 'Many top universities are located in major cities.', exampleVi: 'Nhiều trường đại học hàng đầu nằm ở các đô thị lớn.' },
      { id: 't1av-15', stt: 15, term: 'social network', ipa: '/ˈsəʊ.ʃəl ˈnet.wɜːk/', pos: 'n', meaningVi: 'mạng lưới quan hệ xã hội', exampleEn: 'Meeting classmates from different regions widens your social network.', exampleVi: 'Gặp bạn học từ nhiều vùng giúp mở rộng quan hệ xã hội.' },
      { id: 't1av-16', stt: 16, term: 'temporary difficulty', ipa: '/ˈtem.pər.ər.i ˈdɪf.ɪ.kəl.ti/', pos: 'n', meaningVi: 'khó khăn tạm thời', exampleEn: 'Homesickness is usually just a temporary difficulty.', exampleVi: 'Nỗi nhớ nhà thường chỉ là khó khăn tạm thời.' },
      { id: 't1av-17', stt: 17, term: 'grow into adults', ipa: '/ɡrəʊ ˈɪn.tuː ˈæd.ʌlts/', pos: 'phr', meaningVi: 'trưởng thành thành người lớn', exampleEn: 'Facing challenges alone helps students grow into adults.', exampleVi: 'Đối mặt thử thách một mình giúp sinh viên trưởng thành.' },
      { id: 't1av-18', stt: 18, term: 'long-term benefits', ipa: '/lɒŋ tɜːm ˈben.ɪ.fɪts/', pos: 'n', meaningVi: 'lợi ích lâu dài', exampleEn: 'Independence brings priceless long-term benefits.', exampleVi: 'Sự tự lập mang lại lợi ích lâu dài vô giá.' },
      { id: 't1av-19', stt: 19, term: 'save commuting time', ipa: '/seɪv kəˈmjuː.tɪŋ taɪm/', pos: 'phr', meaningVi: 'tiết kiệm thời gian đi lại', exampleEn: 'Renting near campus helps students save commuting time.', exampleVi: 'Thuê trọ gần trường giúp tiết kiệm thời gian di chuyển.' },
      { id: 't1av-20', stt: 20, term: 'outweigh the drawbacks', ipa: '/ˌaʊtˈweɪ ðə ˈdrɔː.bæks/', pos: 'phr', meaningVi: 'vượt trội hơn bất lợi', exampleEn: 'Overall, the benefits clearly outweigh the drawbacks.', exampleVi: 'Tổng thể, lợi ích vượt trội rõ rệt hơn bất lợi.' },
    ],
    approaches: [
      {
        id: 't1av-advantages',
        titleVi: 'Hướng chuẩn: Lợi ích vượt trội hơn bất lợi (Advantages Outweigh)',
        stanceEn: 'Although living away from home involves higher living expenses and homesickness, I believe the advantages of independence and career readiness far outweigh these drawbacks.',
        stanceVi: 'Dù sống xa nhà tốn chi phí và nhớ nhà lúc đầu, tôi tin lợi ích về tính tự lập và cơ hội nghề nghiệp vượt trội hơn hẳn.',
        introVi: 'Giới thiệu việc sinh viên rời nhà lên thành phố khác học đại học. Nêu rõ lập trường: lợi ích vượt trội hơn bất lợi.',
        body1: {
          pointVi: 'Đoạn 1 (Bất lợi): Chi phí sinh hoạt cao và cảm giác nhớ nhà ban đầu.',
          explainChain: {
            causeA: '(A) Sinh viên phải tự trả tiền thuê phòng, điện nước và ăn uống ở thành phố đắt đỏ.',
            mechanismB: '(B) Nếu thiếu kinh nghiệm chi tiêu và không có bố mẹ chăm sóc hằng ngày, các em dễ thiếu tiền hoặc cảm thấy nhớ nhà.',
            outcomeC: '(C) Áp lực tài chính và cô đơn có thể gây mệt mỏi trong học kỳ đầu.',
          },
          exampleVi: 'Ví dụ: Nhiều tân sinh viên phải tìm việc làm thêm để phụ giúp tiền trọ hằng tháng.',
          linkVi: 'Tuy vậy, đây chủ yếu là những khó khăn tạm thời trong thời gian đầu.',
        },
        body2: {
          pointVi: 'Đoạn 2 (Lợi ích lớn hơn): Rèn kỹ năng sống, tính tự lập và mở rộng cơ hội việc làm.',
          explainChain: {
            causeA: '(A) Tự mình xử lý mọi việc từ nấu ăn, quản lý ngân sách đến tìm nhà trọ.',
            mechanismB: '(B) Sinh viên hình thành thói quen quản lý thời gian, trách nhiệm cá nhân và kết nối nhiều bạn bè mới.',
            outcomeC: '(C) Các em trưởng thành nhanh chóng và tự tin nắm bắt cơ hội việc làm tốt tại đô thị lớn.',
          },
          exampleVi: 'Ví dụ: Sinh viên ở ký túc xá thường quen biết bạn từ nhiều tỉnh thành và dễ tìm thực tập sớm.',
          linkVi: 'Bởi vậy, lợi ích lâu dài cho tương lai vượt xa bất lợi ngắn hạn.',
        },
        conclusionVi: 'Tóm lại, dù chi phí cao và nỗi nhớ nhà có thể xuất hiện lúc đầu, lợi ích tự lập khi học xa nhà hoàn toàn vượt trội.',
        templateFrames: {
          intro: 'Many university students move to another city instead of living with their parents. Although this choice brings extra costs and loneliness, I believe the advantages clearly outweigh the disadvantages.',
          body1: 'On the one hand, moving away creates financial pressure and emotional challenges. When students [Cause A], they may [Mechanism B], leading to [Outcome C].',
          body2: 'On the other hand, living independently provides priceless life skills. Because young adults must [Cause A], they quickly develop [Mechanism B], which prepares them for [Outcome C].',
          conclusion: 'In conclusion, while living costs can be stressful at first, the personal growth gained from studying in another city is far more valuable.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro: 'Many university students move to another city instead of living with their parents. Although this choice brings extra costs and loneliness, I believe the advantages clearly outweigh the disadvantages.',
            body1: 'On the one hand, moving away creates financial pressure and emotional challenges. When students [Cause A], they may [Mechanism B], leading to [Outcome C].',
            body2: 'On the other hand, living independently provides priceless life skills. Because young adults must [Cause A], they quickly develop [Mechanism B], which prepares them for [Outcome C].',
            conclusion: 'In conclusion, while living costs can be stressful at first, the personal growth gained from studying in another city is far more valuable.',
          },
          '6.0-6.5': {
            intro: 'Attending university away from the family home has become common for young adults. Even though relocation entails higher living expenses and initial homesickness, I contend that its long-term benefits far outweigh these drawbacks.',
            body1: 'On the one hand, independent accommodation imposes tangible financial and emotional burdens. As students [Cause A], managing unfamiliar routines can [Mechanism B], resulting in [Outcome C].',
            body2: 'On the other hand, self-reliance accelerates personal maturity and career readiness. By learning to [Cause A], undergraduates strengthen [Mechanism B], ultimately unlocking [Outcome C].',
            conclusion: 'In conclusion, temporary hurdles such as rent or homesickness are overshadowed by the lifelong resilience gained from living away from home.',
          },
        },
        translationScaffolds: {
          '01': 'Nhiều sinh viên đại học chuyển tới thành phố khác thay vì sống cùng cha mẹ. Dù lựa chọn này gây thêm chi phí và nỗi nhớ nhà, tôi tin rằng lợi ích rõ ràng vượt trội hơn bất lợi.',
          '02': 'Một mặt, sống xa nhà tạo áp lực tài chính và thử thách tâm lý. Khi sinh viên phải tự trả tiền thuê trọ và ăn uống ở thành phố lớn, các em dễ gặp khó khăn nếu chưa quen quản lý chi tiêu và thường nhớ nhà trong tháng đầu. Ví dụ, nhiều bạn phải đi làm thêm để trang trải chi phí sinh hoạt.',
          '03': 'Mặt khác, cuộc sống tự lập rèn luyện những kỹ năng sống vô giá. Vì phải tự nấu ăn và quản lý thời gian, sinh viên nhanh chóng trở nên tự lập, tăng trách nhiệm cá nhân và mở rộng cơ hội việc làm tại đô thị lớn. Ví dụ, sinh viên ở ký túc xá dễ kết bạn mới và tìm việc thực tập thuận lợi.',
          '04': 'Tóm lại, dù tiền thuê phòng có thể gây áp lực ban đầu, sự trưởng thành khi học đại học xa nhà mang lại lợi ích lâu dài vượt trội. Sinh viên nên chủ động rèn kỹ năng quản lý tài chính và thời gian ngay từ học kỳ đầu để thích nghi vững vàng.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh chuẩn chỉnh, làm nổi bật lợi ích vượt trội hơn bất lợi.',
        },
      },
      {
        id: 't1av-disadvantages',
        titleVi: 'Hướng 2: Bất lợi vượt trội hơn (Gánh nặng tiền bạc & cô đơn với sinh viên trẻ)',
        stanceEn:
          'Although living away from home builds independence, I believe the disadvantages of high living costs, financial stress, and emotional loneliness outweigh the benefits for many young students.',
        stanceVi:
          'Dù sống xa nhà rèn tính tự lập, tôi tin bất lợi về chi phí sinh hoạt đắt đỏ, áp lực làm thêm và nỗi cô đơn vượt trội hơn đối với nhiều sinh viên trẻ.',
        introVi:
          'Giới thiệu việc nhiều sinh viên rời gia đình lên thành phố khác học đại học. Nêu lập trường rõ: với phần đông sinh viên tuổi 18, bất lợi vượt trội hơn lợi ích.',
        body1: {
          pointVi: 'Đoạn 1 (Ưu điểm thừa nhận): Có cơ hội học trường đại học lớn và tự lập hơn.',
          explainChain: {
            causeA: '(A) Nhiều trường đại học hàng đầu chỉ tập trung ở các thành phố lớn.',
            mechanismB: '(B) Lên thành phố khác giúp sinh viên tiếp cận thư viện tốt, kết bạn mới và tự tập nấu ăn.',
            outcomeC: '(C) Tạo điều kiện phát triển trách nhiệm cá nhân sớm.',
          },
          exampleVi: 'Ví dụ: Sinh viên tự thuê trọ phải biết tự quản lý lịch học và dọn phòng.',
          linkVi: 'Tuy vậy, cái giá phải trả cho sự tự lập quá sớm này thường rất nặng nề.',
        },
        body2: {
          pointVi: 'Đoạn 2 (Bất lợi lớn hơn): Chi phí cao buộc phải làm thêm nhiều & dễ nhớ nhà ảnh hưởng học tập.',
          explainChain: {
            causeA: '(A) Tiền thuê trọ, ăn uống và đi lại ở đô thị lớn vượt quá khả năng chi trả của nhiều gia đình.',
            mechanismB: '(B) Sinh viên phải làm thêm nhiều giờ ban đêm, cộng với nỗi nhớ nhà và thiếu sự chăm sóc từ gia đình.',
            outcomeC: '(C) Các em mệt mỏi, kiệt sức và kết quả học tập đại học bị sụt giảm.',
          },
          exampleVi: 'Ví dụ: Nhiều sinh viên năm nhất phải chạy bàn tới khuya để đủ tiền trả trọ nên thường ngủ quên giờ học sáng.',
          linkVi: 'Vì vậy, sống gần gia đình để tập trung toàn lực cho việc học vẫn tốt hơn.',
        },
        conclusionVi:
          'Tóm lại, dù sống xa nhà dạy kỹ năng sống, áp lực tài chính và tinh thần khiến bất lợi của lựa chọn này vượt trội hơn.',
        templateFrames: {
          intro:
            'Moving to another city for university is common in many nations. While living independently teaches life skills, I believe the disadvantages of high costs and emotional stress outweigh the benefits.',
          body1:
            'Admittedly, studying away from parents offers positive experiences. Because [Cause A], students can [Mechanism B], helping them develop [Outcome C].',
          body2:
            'However, the financial and mental drawbacks are much heavier. Since [Cause A], many young adults must [Mechanism B], which leads to [Outcome C].',
          conclusion:
            'In conclusion, unless a family is financially comfortable, staying near home during university is safer and better for academic success.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Moving to another city for university is common in many nations. While living independently teaches life skills, I believe the disadvantages of high costs and emotional stress outweigh the benefits.',
            body1:
              'Admittedly, studying away from parents offers positive experiences. Because [Cause A], students can [Mechanism B], helping them develop [Outcome C].',
            body2:
              'However, the financial and mental drawbacks are much heavier. Since [Cause A], many young adults must [Mechanism B], which leads to [Outcome C].',
            conclusion:
              'In conclusion, unless a family is financially comfortable, staying near home during university is safer and better for academic success.',
          },
          '6.0-6.5': {
            intro:
              'Relocating to another city for university education is increasingly popular. Although independence encourages maturity, I contend that the financial strain and psychological isolation outweigh these advantages for many undergraduates.',
            body1:
              'Admittedly, leaving the family home brings meaningful personal growth. Because [Cause A], learners gain [Mechanism B], fostering [Outcome C].',
            body2:
              'Nevertheless, steep urban living expenses create serious hurdles. Given [Cause A], undergraduates frequently [Mechanism B], ultimately undermining [Outcome C].',
            conclusion:
              'In conclusion, excessive debt and homesickness make living away from home more disadvantageous than beneficial for average families.',
          },
        },
        translationScaffolds: {
          '01': 'Chuyển tới thành phố khác học đại học là điều phổ biến ở nhiều quốc gia. Dù sống tự lập dạy nhiều kỹ năng sống, tôi tin rằng những bất lợi về chi phí cao và căng thẳng tinh thần vượt trội hơn lợi ích.',
          '02': 'Phải thừa nhận rằng học xa cha mẹ mang lại nhiều trải nghiệm tích cực. Vì nhiều trường đại học hàng đầu nằm ở đô thị lớn, sinh viên có thể kết bạn mới và phát triển trách nhiệm cá nhân sớm.',
          '03': 'Tuy nhiên, những bất lợi về tài chính và tâm lý nặng nề hơn nhiều. Vì chi phí sinh hoạt và tiền thuê trọ đắt đỏ, nhiều bạn trẻ phải đi làm thêm quá giờ và thường nhớ nhà, dẫn tới mệt mỏi và giảm kết quả học tập. Ví dụ, sinh viên làm phục vụ ban đêm dễ mất tập trung vào sáng hôm sau.',
          '04': 'Tóm lại, trừ khi gia đình có điều kiện tài chính dư dả, sống cùng gia đình khi học đại học vẫn an toàn và thuận lợi hơn cho thành tích học tập. Cha mẹ và sinh viên cần cân nhắc kỹ ngân sách trước khi quyết định học xa nhà.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh đúng ngữ pháp, làm rõ bên bất lợi nặng hơn bên lợi ích.',
        },
      },
      {
        id: 't1av-balanced-conditional',
        titleVi: 'Hướng 3: Lợi ích vượt trội CÓ ĐIỀU KIỆN (Nếu chuẩn bị kỹ tài chính & kỹ năng tự lập)',
        stanceEn:
          'Living away from family offers transformative maturity that outweighs its problems, provided students prepare basic budgeting skills and maintain regular communication with relatives.',
        stanceVi:
          'Sống xa nhà mang lại sự trưởng thành vượt trội hơn bất lợi, với điều kiện sinh viên biết quản lý ngân sách từ đầu và giữ kết nối đều đặn với gia đình.',
        introVi:
          'Giới thiệu lựa chọn ở nhà hay đi thành phố khác học đại học. Nêu lập trường: lợi ích vượt trội hơn nếu sinh viên chuẩn bị tốt về tài chính và tinh thần.',
        body1: {
          pointVi: 'Đoạn 1 (Bất lợi nếu thiếu chuẩn bị): Sốc chi tiêu và nỗi nhớ nhà trong kỳ đầu.',
          explainChain: {
            causeA: '(A) Nhiều bạn trẻ chưa từng tự đi chợ hay quản lý ngân sách trước khi vào đại học.',
            mechanismB: '(B) Khi phải tự trả tiền thuê phòng và sống xa sự hỗ trợ của gia đình, các em dễ tiêu quá tay hoặc cảm thấy cô đơn.',
            outcomeC: '(C) Có thể gặp khó khăn tạm thời trong vài tháng đầu.',
          },
          exampleVi: 'Ví dụ: Tháng đầu tiên nhiều tân sinh viên tiêu hết tiền sinh hoạt chỉ trong hai tuần.',
          linkVi: 'Tuy nhiên, các vấn đề này dễ dàng khắc phục khi các em có kế hoạch từ trước.',
        },
        body2: {
          pointVi: 'Đoạn 2 (Lợi ích vượt trội): Tự chủ cuộc sống, tiết kiệm thời gian đi lại và cơ hội việc làm.',
          explainChain: {
            causeA: '(A) Thuê trọ gần trường giúp tiết kiệm thời gian đi lại hằng ngày và tự rèn kỹ năng quản lý thời gian.',
            mechanismB: '(B) Sinh viên chủ động lập ngân sách tháng, tham gia câu lạc bộ và xây dựng mạng lưới quan hệ xã hội.',
            outcomeC: '(C) Trưởng thành thành người lớn tự tin và sẵn sàng nắm bắt cơ hội việc làm sau khi tốt nghiệp.',
          },
          exampleVi: 'Ví dụ: Ở gần trường giúp sinh viên dễ tham gia hội thảo nghề nghiệp buổi tối và học nhóm thư viện.',
          linkVi: 'Bởi thế, với sự chuẩn bị tốt, lợi ích vượt xa bất lợi.',
        },
        conclusionVi:
          'Tóm lại, sống xa nhà học đại học mang lại nhiều lợi ích vượt trội nếu sinh viên chuẩn bị kỹ kỹ năng quản lý tiền và giữ liên lạc với gia đình.',
        templateFrames: {
          intro:
            'Many young adults debate whether to stay with their family or study in another city. I believe living away from home offers greater advantages, provided students plan their budget carefully and stay connected with loved ones.',
          body1:
            'On the one hand, living alone can feel tough without preparation. When [Cause A], first-year students may [Mechanism B], causing [Outcome C].',
          body2:
            'On the other hand, moving near campus brings lasting growth when handled well. By learning to [Cause A], undergraduates build [Mechanism B] and enjoy [Outcome C].',
          conclusion:
            'In conclusion, temporary hurdles like rent and homesickness are minor compared to the independence gained, as long as students prepare wisely.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Many young adults debate whether to stay with their family or study in another city. I believe living away from home offers greater advantages, provided students plan their budget carefully and stay connected with loved ones.',
            body1:
              'On the one hand, living alone can feel tough without preparation. When [Cause A], first-year students may [Mechanism B], causing [Outcome C].',
            body2:
              'On the other hand, moving near campus brings lasting growth when handled well. By learning to [Cause A], undergraduates build [Mechanism B] and enjoy [Outcome C].',
            conclusion:
              'In conclusion, temporary hurdles like rent and homesickness are minor compared to the independence gained, as long as students prepare wisely.',
          },
          '6.0-6.5': {
            intro:
              'Studying at university in another city has become a defining step into adulthood. I maintain that its developmental benefits outweigh the drawbacks, provided undergraduates prepare sound financial habits and emotional support networks.',
            body1:
              'On the one hand, abrupt relocation poses early hurdles for unprepared youth. When [Cause A], newcomers often [Mechanism B], resulting in [Outcome C].',
            body2:
              'On the other hand, living near campus rewards proactive students enormously. By choosing to [Cause A], young adults cultivate [Mechanism B], achieving [Outcome C].',
            conclusion:
              'In conclusion, with sensible budgeting and regular family contact, living away from home delivers benefits that far exceed its risks.',
          },
        },
        translationScaffolds: {
          '01': 'Nhiều bạn trẻ cân nhắc nên ở cùng gia đình hay sang thành phố khác học đại học. Tôi tin sống xa nhà mang lại nhiều lợi ích hơn, miễn là sinh viên lập kế hoạch ngân sách cẩn thận và giữ liên lạc với người thân.',
          '02': 'Một mặt, sống một mình có thể gây bỡ ngỡ nếu thiếu chuẩn bị. Khi tân sinh viên chưa quen tự nấu ăn và quản lý chi tiêu, các em dễ gặp áp lực tiền bạc hoặc thấy nhớ nhà trong vài tháng đầu.',
          '03': 'Mặt khác, chuyển tới gần trường mang lại sự trưởng thành lâu dài nếu biết sắp xếp tốt. Nhờ tiết kiệm thời gian đi lại và tự quản lý thời gian, sinh viên mở rộng mạng lưới quan hệ xã hội và có cơ hội việc làm tốt hơn sau tốt nghiệp.',
          '04': 'Tóm lại, những trở ngại tạm thời như tiền thuê phòng hay nỗi nhớ nhà rất nhỏ so với tính tự lập đạt được, miễn là sinh viên chuẩn bị khéo léo từ đầu. Gia đình có thể hướng dẫn con cách chi tiêu trước khi nhập học để hành trình tự lập diễn ra suôn sẻ.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh đúng ngữ pháp, làm rõ điều kiện để lợi ích vượt trội hơn.',
        },
      },
    ],
    independentPromptEn:
      'More young adults today are choosing to live alone in big cities. Do the advantages of living alone outweigh the disadvantages?',
    independentPromptVi:
      'Ngày nay nhiều người trẻ chọn sống một mình tại các thành phố lớn. Lợi ích của việc sống một mình có vượt trội hơn bất lợi không?',
  },
  {
    id: 't1-cause-sol',
    bandTier: '4.5-5.5',
    essayTypeKey: 'cause_solution',
    examSourceVi: 'Đề thi thật IELTS · 22/03/2025 (TalkFirst)',
    categoryVi: 'Giáo dục & Tâm lý trẻ em',
    questionTypeVi: 'Causes / Reasons & Solutions',
    titleVi: 'Trẻ em khó tập trung chú ý tại trường học',
    promptEn:
      'Nowadays, children find it difficult to concentrate or pay attention in school. What are the causes of this problem? What solutions can be suggested?',
    promptVi:
      'Ngày nay, trẻ em gặp khó khăn trong việc tập trung hoặc chú ý ở trường. Nguyên nhân của vấn đề này là gì? Có thể đề xuất những giải pháp nào?',
    keywords: ['children', 'difficult to concentrate', 'pay attention in school', 'causes', 'solutions'],
    pitfallsVi: [
      'Nêu nguyên nhân về điện thoại nhưng giải pháp lại nói sang việc khác không liên quan.',
      'Viết phần giải pháp quá ngắn, thiếu cụ thể ai thực hiện (cha mẹ / giáo viên).',
    ],
    backgroundKnowledgeVi: {
      title: 'Kiến thức nền: Mất tập trung ở học sinh & Thời đại màn hình',
      summary:
        'Video ngắn, trò chơi điện tử và thiếu ngủ khiến trẻ quen với kích thích nhanh nên thấy bài giảng truyền thống nhàm chán. Kết hợp kiểm soát giờ dùng thiết bị tại nhà với phương pháp dạy tương tác ở trường giúp cải thiện rõ rệt.',
      keyFacts: [
        'Nguyên nhân chính: dùng điện thoại/mạng xã hội quá nhiều, thiếu ngủ và giờ học thụ động.',
        'Giải pháp khớp nguyên nhân: giới hạn thời gian màn hình ở nhà, ngủ đủ giấc và tổ chức hoạt động nhóm sinh động trên lớp.',
      ],
    },
    vocabList: [
      { id: 't1cs-1', stt: 1, term: 'pay attention in class', ipa: '/peɪ əˈten.ʃən ɪn klɑːs/', pos: 'phr', meaningVi: 'chú ý nghe giảng trên lớp', exampleEn: 'Tired students struggle to pay attention in class.', exampleVi: 'Học sinh mệt mỏi rất khó chú ý nghe giảng trên lớp.' },
      { id: 't1cs-2', stt: 2, term: 'electronic devices', ipa: '/ˌel.ekˈtrɒn.ɪk dɪˈvaɪ.sɪz/', pos: 'n', meaningVi: 'thiết bị điện tử', exampleEn: 'Children spend hours looking at electronic devices every evening.', exampleVi: 'Trẻ em dành hàng giờ nhìn thiết bị điện tử mỗi tối.' },
      { id: 't1cs-3', stt: 3, term: 'lack of sleep', ipa: '/læk əv sliːp/', pos: 'n', meaningVi: 'tình trạng thiếu ngủ', exampleEn: 'A lack of sleep makes children feel sleepy at school.', exampleVi: 'Thiếu ngủ khiến trẻ cảm thấy buồn ngủ ở trường.' },
      { id: 't1cs-4', stt: 4, term: 'short videos', ipa: '/ʃɔːt ˈvɪd.i.əʊz/', pos: 'n', meaningVi: 'các video ngắn', exampleEn: 'Watching fast short videos weakens patience for reading.', exampleVi: 'Xem video ngắn tốc độ nhanh làm giảm kiên nhẫn đọc sách.' },
      { id: 't1cs-5', stt: 5, term: 'teaching methods', ipa: '/ˈtiː.tʃɪŋ ˈmeθ.ədz/', pos: 'n', meaningVi: 'phương pháp giảng dạy', exampleEn: 'Interesting teaching methods keep young learners focused.', exampleVi: 'Phương pháp giảng dạy thú vị giúp học sinh nhỏ tuổi tập trung.' },
      { id: 't1cs-6', stt: 6, term: 'limit screen time', ipa: '/ˈlɪm.ɪt skriːn taɪm/', pos: 'phr', meaningVi: 'giới hạn thời gian xem màn hình', exampleEn: 'Parents must limit screen time before bedtime.', exampleVi: 'Cha mẹ phải giới hạn thời gian dùng màn hình trước giờ ngủ.' },
      { id: 't1cs-7', stt: 7, term: 'lose focus', ipa: '/luːz ˈfəʊ.kəs/', pos: 'phr', meaningVi: 'mất tập trung', exampleEn: 'Long lectures often cause young kids to lose focus.', exampleVi: 'Bài giảng dài thường khiến trẻ nhỏ mất tập trung.' },
      { id: 't1cs-8', stt: 8, term: 'classroom activities', ipa: '/ˈklɑːs.rʊm ækˈtɪv.ə.tiz/', pos: 'n', meaningVi: 'hoạt động trên lớp', exampleEn: 'Fun classroom activities make lessons more memorable.', exampleVi: 'Hoạt động trên lớp vui nhộn giúp bài học dễ nhớ hơn.' },
      { id: 't1cs-9', stt: 9, term: 'healthy routine', ipa: '/ˈhel.θi ruːˈtiːn/', pos: 'n', meaningVi: 'thói quen sinh hoạt lành mạnh', exampleEn: 'A healthy routine includes sleeping early and eating breakfast.', exampleVi: 'Thói quen lành mạnh gồm ngủ sớm và ăn sáng đầy đủ.' },
      { id: 't1cs-10', stt: 10, term: 'feel bored', ipa: '/fiːl bɔːd/', pos: 'phr', meaningVi: 'cảm thấy nhàm chán', exampleEn: 'Students feel bored when they only listen without speaking.', exampleVi: 'Học sinh thấy chán khi chỉ nghe giảng mà không được nói.' },
      { id: 't1cs-11', stt: 11, term: 'solve this problem', ipa: '/sɒlv ðɪs ˈprɒb.ləm/', pos: 'phr', meaningVi: 'giải quyết vấn đề này', exampleEn: 'Both families and schools must work together to solve this problem.', exampleVi: 'Cả gia đình và nhà trường cần phối hợp để giải quyết vấn đề này.' },
      { id: 't1cs-12', stt: 12, term: 'group discussions', ipa: '/ɡruːp dɪˈskʌʃ.ənz/', pos: 'n', meaningVi: 'thảo luận nhóm', exampleEn: 'Short group discussions encourage children to share ideas.', exampleVi: 'Thảo luận nhóm ngắn khuyến khích trẻ chia sẻ ý tưởng.' },
      { id: 't1cs-13', stt: 13, term: 'academic performance', ipa: '/ˌæk.əˈdem.ɪk pəˈfɔː.məns/', pos: 'n', meaningVi: 'kết quả học tập', exampleEn: 'Better concentration leads to stronger academic performance.', exampleVi: 'Tập trung tốt hơn giúp nâng cao kết quả học tập.' },
      { id: 't1cs-14', stt: 14, term: 'visual aids', ipa: '/ˈvɪʒ.u.əl eɪdz/', pos: 'n', meaningVi: 'học liệu trực quan (hình ảnh/video)', exampleEn: 'Teachers can use visual aids to explain difficult ideas.', exampleVi: 'Giáo viên có thể dùng hình ảnh trực quan để giải thích ý khó.' },
      { id: 't1cs-15', stt: 15, term: 'play outside', ipa: '/pleɪ ˌaʊtˈsaɪd/', pos: 'phr', meaningVi: 'chơi ngoài trời', exampleEn: 'Encouraging kids to play outside refreshes their minds.', exampleVi: 'Khuyến khích trẻ chơi ngoài trời giúp tinh thần tỉnh táo.' },
      { id: 't1cs-16', stt: 16, term: 'check homework', ipa: '/tʃek ˈhəʊm.wɜːk/', pos: 'phr', meaningVi: 'kiểm tra bài tập về nhà', exampleEn: 'Parents should sit down and check homework calmly.', exampleVi: 'Cha mẹ nên ngồi kiểm tra bài tập cùng con nhẹ nhàng.' },
      { id: 't1cs-17', stt: 17, term: 'heavy pressure', ipa: '/ˈhev.i ˈpreʃ.ər/', pos: 'n', meaningVi: 'áp lực nặng nề', exampleEn: 'Heavy pressure from tests can tire young minds.', exampleVi: 'Áp lực nặng nề từ bài kiểm tra làm đầu óc trẻ mệt mỏi.' },
      { id: 't1cs-18', stt: 18, term: 'take short breaks', ipa: '/teɪk ʃɔːt breɪks/', pos: 'phr', meaningVi: 'nghỉ giải lao ngắn', exampleEn: 'Kids focus better when they take short breaks between tasks.', exampleVi: 'Trẻ tập trung tốt hơn khi được nghỉ ngắn giữa các nhiệm vụ.' },
      { id: 't1cs-19', stt: 19, term: 'parental guidance', ipa: '/pəˈren.təl ˈɡaɪ.dəns/', pos: 'n', meaningVi: 'sự hướng dẫn của cha mẹ', exampleEn: 'Clear parental guidance helps build discipline early.', exampleVi: 'Sự hướng dẫn rõ ràng của cha mẹ giúp rèn kỷ luật sớm.' },
      { id: 't1cs-20', stt: 20, term: 'improve concentration', ipa: '/ɪmˈpruːv ˌkɒn.sənˈtreɪ.ʃən/', pos: 'phr', meaningVi: 'cải thiện sự tập trung', exampleEn: 'Adequate rest and interactive lessons improve concentration.', exampleVi: 'Nghỉ ngơi đủ và bài học tương tác giúp cải thiện sự tập trung.' },
    ],
    approaches: [
      {
        id: 't1cs-balanced',
        titleVi: 'Hướng chuẩn: 2 Nguyên nhân (Thiết bị + Cách dạy) & 2 Giải pháp tương ứng',
        stanceEn: 'Children struggle to focus mainly due to excessive screen time and passive lessons, which can be addressed by family limits and interactive teaching.',
        stanceVi: 'Trẻ khó tập trung chủ yếu do xem màn hình quá nhiều và bài học thụ động; giải pháp là gia đình kiểm soát giờ dùng máy và trường đổi mới cách dạy.',
        introVi: 'Giới thiệu thực trạng trẻ em ngày nay khó giữ tập trung ở trường. Nêu rõ bài viết sẽ trình bày các nguyên nhân chính và giải pháp khắc phục.',
        body1: {
          pointVi: 'Đoạn 1 (Causes): Lạm dụng thiết bị điện tử gây thiếu ngủ & bài giảng dài thiếu tương tác.',
          explainChain: {
            causeA: '(A) Nhiều em xem video ngắn và chơi game khuya trên điện thoại hoặc máy tính bảng.',
            mechanismB: '(B) Não bộ quen kích thích nhanh và thiếu ngủ trầm trọng vào sáng hôm sau.',
            outcomeC: '(C) Khi ngồi nghe giảng lý thuyết dài trên lớp, trẻ nhanh chóng thấy chán và mất tập trung.',
          },
          exampleVi: 'Ví dụ: Học sinh thức khuya xem điện thoại thường ngủ gật hoặc sao nhãng trong tiết học buổi sáng.',
          linkVi: 'Đây chính là hai nguyên nhân trực tiếp khiến trẻ mất chú ý.',
        },
        body2: {
          pointVi: 'Đoạn 2 (Solutions): Cha mẹ giới hạn thời gian màn hình & giáo viên tăng hoạt động tương tác.',
          explainChain: {
            causeA: '(A) Cha mẹ đặt quy định không dùng điện thoại trước giờ ngủ và cho con ngủ đủ giấc.',
            mechanismB: '(B) Song song đó, giáo viên chia nhỏ bài học kết hợp thảo luận nhóm và học liệu trực quan.',
            outcomeC: '(C) Trẻ tỉnh táo hơn và hứng thú tham gia phát biểu, cải thiện rõ rệt khả năng tập trung.',
          },
          exampleVi: 'Ví dụ: Dùng trò chơi đố vui 5 phút giữa tiết giúp cả lớp tập trung trở lại ngay lập tức.',
          linkVi: 'Do đó, phối hợp gia đình và nhà trường là chìa khóa giải quyết vấn đề.',
        },
        conclusionVi: 'Tóm lại, kiểm soát thiết bị điện tử tại nhà kết hợp bài giảng sinh động ở trường sẽ giúp trẻ tập trung tốt hơn.',
        templateFrames: {
          intro: 'Many children today struggle to stay focused during school lessons. This problem is mainly caused by excessive screen use and boring lessons, and it requires action from both parents and teachers.',
          body1: 'There are two major causes of poor concentration at school. First, when children [Cause A], they suffer from [Mechanism B], which makes them [Outcome C]. In addition, long lectures without interaction quickly make young students feel bored.',
          body2: 'Fortunately, practical steps can solve this problem. Parents should [Cause A] so children rest well. At the same time, teachers can [Mechanism B], helping students [Outcome C].',
          conclusion: 'In conclusion, limiting screen time at home and making lessons more interactive will significantly improve children’s concentration.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro: 'Many children today struggle to stay focused during school lessons. This problem is mainly caused by excessive screen use and boring lessons, and it requires action from both parents and teachers.',
            body1: 'There are two major causes of poor concentration at school. First, when children [Cause A], they suffer from [Mechanism B], which makes them [Outcome C]. In addition, long lectures without interaction quickly make young students feel bored.',
            body2: 'Fortunately, practical steps can solve this problem. Parents should [Cause A] so children rest well. At the same time, teachers can [Mechanism B], helping students [Outcome C].',
            conclusion: 'In conclusion, limiting screen time at home and making lessons more interactive will significantly improve children’s concentration.',
          },
          '6.0-6.5': {
            intro: 'A growing number of schoolchildren find it difficult to maintain attention in class. This decline largely stems from digital overexposure and passive instruction, yet coordinated efforts from families and educators can effectively resolve it.',
            body1: 'Two primary factors undermine students’ focus. First, because youngsters frequently [Cause A], resulting [Mechanism B] causes them to [Outcome C]. Moreover, traditional one-way teaching fails to engage modern learners.',
            body2: 'Addressing these root causes demands complementary measures. Families must [Cause A] to restore healthy routines, while educators should [Mechanism B], thereby enabling pupils to [Outcome C].',
            conclusion: 'In conclusion, regulating screen habits alongside adopting interactive pedagogy provides a reliable remedy for classroom distraction.',
          },
        },
        translationScaffolds: {
          '01': 'Ngày nay, nhiều trẻ em gặp khó khăn khi giữ tập trung trong giờ học ở trường. Vấn đề này chủ yếu bắt nguồn từ việc dùng thiết bị điện tử quá mức và bài giảng nhàm chán, và cần sự chung tay từ cả cha mẹ lẫn giáo viên.',
          '02': 'Có hai nguyên nhân chính dẫn đến việc mất tập trung. Thứ nhất, khi trẻ xem video ngắn quá khuya trên điện thoại, các em bị thiếu ngủ và quen kích thích nhanh, khiến trẻ dễ mất tập trung trên lớp. Ngoài ra, bài giảng dài thiếu tương tác làm học sinh cảm thấy chán. Ví dụ, trẻ thức khuya thường buồn ngủ vào tiết sáng.',
          '03': 'May mắn là có những biện pháp thiết thực để giải quyết vấn đề này. Cha mẹ nên giới hạn thời gian dùng màn hình trước giờ ngủ để trẻ nghỉ ngơi đủ. Đồng thời, giáo viên có thể thêm thảo luận nhóm và hình ảnh trực quan, giúp học sinh cải thiện sự tập trung và kết quả học tập.',
          '04': 'Tóm lại, hạn chế thời gian xem màn hình ở nhà kết hợp với phương pháp dạy học sinh động sẽ giúp trẻ tập trung hơn rất nhiều. Gia đình và giáo viên cần phối hợp đều đặn để xây dựng thói quen nghỉ ngơi và học tập lành mạnh cho học sinh.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh, nêu rõ 2 nguyên nhân và 2 giải pháp tương ứng.',
        },
      },
      {
        id: 't1cs-lifestyle-health',
        titleVi: 'Hướng 2: Gốc rễ Sức khỏe – Dinh dưỡng & Lịch học nặng → Giải pháp Nghỉ ngắn + Thể chất',
        stanceEn:
          'Poor classroom concentration often results from unhealthy diets, lack of outdoor play, and exam pressure, which schools and parents can fix with regular breaks and healthy routines.',
        stanceVi:
          'Mất tập trung thường do ăn uống thiếu chất, ít vận động ngoài trời và áp lực thi cử; giải pháp là nghỉ giải lao ngắn giữa tiết và xây dựng thói quen sinh hoạt lành mạnh.',
        introVi:
          'Giới thiệu tình trạng trẻ em khó chú ý trên lớp. Nêu hướng tiếp cận sức khỏe & lịch học: nguyên nhân đến từ thiếu vận động, bỏ bữa sáng, áp lực kiểm tra và cách khắc phục.',
        body1: {
          pointVi: 'Đoạn 1 (Causes): Thiếu dinh dưỡng buổi sáng, ít chơi ngoài trời và lịch học dày đặc.',
          explainChain: {
            causeA: '(A) Nhiều học sinh vội đi học không ăn sáng hoặc ăn nhiều đồ ngọt, đồng thời ngồi học liên tục nhiều giờ liền.',
            mechanismB: '(B) Não bộ thiếu năng lượng ổn định và không có thời gian nghỉ giải lao để phục hồi.',
            outcomeC: '(C) Trẻ nhanh chóng mệt mỏi, mất tập trung và giảm kết quả học tập.',
          },
          exampleVi: 'Ví dụ: Học sinh phải ngồi im suốt hai tiếng buổi chiều mà không ra sân chơi thường ngáp ngủ và sao nhãng.',
          linkVi: 'Đây là những nguyên nhân thể chất thường bị bỏ qua ở nhà trường.',
        },
        body2: {
          pointVi: 'Đoạn 2 (Solutions): Duy trì bữa sáng lành mạnh + chia tiết nghỉ giải lao ngắn vận động.',
          explainChain: {
            causeA: '(A) Cha mẹ chuẩn bị bữa sáng đủ chất và cho con ngủ đủ giấc mỗi đêm.',
            mechanismB: '(B) Tại trường, giáo viên cho học sinh nghỉ giải lao ngắn 5–10 phút và khuyến khích chơi ngoài trời giữa các giờ học.',
            outcomeC: '(C) Đầu óc trẻ tỉnh táo, giảm áp lực nặng nề và cải thiện sự tập trung rõ rệt.',
          },
          exampleVi: 'Ví dụ: Các trường cho học sinh ra sân 15 phút giữa buổi sáng ghi nhận sự chú ý trong lớp tăng rõ rệt.',
          linkVi: 'Nhờ vậy, học sinh tiếp thu bài học tự nhiên và hiệu quả hơn.',
        },
        conclusionVi:
          'Tóm lại, chăm lo thói quen ăn ngủ lành mạnh kết hợp giờ nghỉ vận động sẽ giúp trẻ duy trì sự tập trung bền vững ở trường.',
        templateFrames: {
          intro:
            'Many young pupils find it hard to pay attention in class nowadays. This issue frequently stems from unhealthy daily routines and heavy academic pressure, yet simple lifestyle and schedule changes can solve it.',
          body1:
            'Two physical and school-related factors weaken children’s focus. First, when kids [Cause A], their brains suffer from [Mechanism B]. Moreover, sitting for long hours without breaks leads to [Outcome C].',
          body2:
            'Fortunately, families and schools can restore strong attention easily. Parents should build [Cause A], while schools ought to let children [Mechanism B], helping improve [Outcome C].',
          conclusion:
            'In conclusion, healthy breakfast habits, adequate rest, and short outdoor breaks are essential to keep young learners focused at school.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Many young pupils find it hard to pay attention in class nowadays. This issue frequently stems from unhealthy daily routines and heavy academic pressure, yet simple lifestyle and schedule changes can solve it.',
            body1:
              'Two physical and school-related factors weaken children’s focus. First, when kids [Cause A], their brains suffer from [Mechanism B]. Moreover, sitting for long hours without breaks leads to [Outcome C].',
            body2:
              'Fortunately, families and schools can restore strong attention easily. Parents should build [Cause A], while schools ought to let children [Mechanism B], helping improve [Outcome C].',
            conclusion:
              'In conclusion, healthy breakfast habits, adequate rest, and short outdoor breaks are essential to keep young learners focused at school.',
          },
          '6.0-6.5': {
            intro:
              'Diminishing classroom concentration among schoolchildren has become a widespread concern. Rather than stemming solely from technology, this problem often arises from poor nutrition, sedentary schedules, and test anxiety, all of which require holistic solutions.',
            body1:
              'Children’s attention falters when basic physical needs are neglected. Because [Cause A], sustained [Mechanism B] drains mental stamina and triggers [Outcome C].',
            body2:
              'Restoring focus demands healthier daily rhythms. If households ensure [Cause A] while educators allow students to [Mechanism B], schools can steadily boost [Outcome C].',
            conclusion:
              'In conclusion, balancing academic study with wholesome nutrition and active breaks provides a sustainable cure for inattention.',
          },
        },
        translationScaffolds: {
          '01': 'Nhiều học sinh nhỏ ngày nay thấy khó chú ý nghe giảng trên lớp. Vấn đề này thường bắt nguồn từ thói quen sinh hoạt thiếu lành mạnh và áp lực học tập nặng nề, nhưng những thay đổi đơn giản về lối sống và lịch học có thể giải quyết được.',
          '02': 'Có hai yếu tố thể chất và trường học làm yếu sự tập trung của trẻ. Thứ nhất, khi trẻ bỏ bữa sáng hoặc thiếu ngủ, não bộ không đủ năng lượng ổn định. Hơn nữa, ngồi học liên tục không có giờ nghỉ khiến các em mệt mỏi và giảm kết quả học tập.',
          '03': 'May mắn là gia đình và nhà trường có thể phục hồi sự tập trung dễ dàng. Cha mẹ nên xây dựng thói quen sinh hoạt lành mạnh, trong khi trường học cho trẻ nghỉ giải lao ngắn và chơi ngoài trời giữa buổi để cải thiện sự tập trung.',
          '04': 'Tóm lại, thói quen ăn sáng đủ chất, ngủ sớm và những giờ nghỉ vận động ngắn là chìa khóa giúp học sinh chú ý tốt trên lớp. Sự phối hợp nhẹ nhàng giữa gia đình và nhà trường sẽ giúp trẻ học tập vui vẻ và hiệu quả hơn.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh, nêu rõ nguyên nhân sức khỏe/lịch học và giải pháp tương ứng.',
        },
      },
      {
        id: 't1cs-environment-guidance',
        titleVi: 'Hướng 3: Gốc rễ Sĩ số lớp đông & Ít kèm cặp → Giải pháp Chia nhóm nhỏ & Kỷ luật tích cực',
        stanceEn:
          'Lack of focus in school also happens because large class sizes limit individual teacher attention and parents rarely guide study habits, requiring smaller learning groups and better parental support.',
        stanceVi:
          'Trẻ mất tập trung còn do lớp quá đông khiến giáo viên khó theo sát từng em và thiếu hướng dẫn học tại nhà; giải pháp là chia nhóm nhỏ hỗ trợ và tăng đồng hành của cha mẹ.',
        introVi:
          'Nêu vấn đề trẻ mất tập trung trên lớp. Hướng tiếp cận quản lý lớp học và gia đình: sĩ số lớp đông, thiếu rèn nề nếp từ nhỏ và các giải pháp đồng hành.',
        body1: {
          pointVi: 'Đoạn 1 (Causes): Lớp học quá đông học sinh & cha mẹ bận rộn ít hướng dẫn thói quen học.',
          explainChain: {
            causeA: '(A) Nhiều lớp học có tới bốn mươi học sinh trong một phòng ồn ào.',
            mechanismB: '(B) Giáo viên không thể quan sát từng em, trong khi ở nhà cha mẹ bận việc ít ngồi kiểm tra bài và rèn tính kiên nhẫn cho con.',
            outcomeC: '(C) Trẻ dễ nói chuyện riêng, xao nhãng bởi bạn bè xung quanh và mất chú ý.',
          },
          exampleVi: 'Ví dụ: Học sinh ngồi bàn cuối trong lớp đông thường khó nhìn bảng và dễ mất tập trung.',
          linkVi: 'Vì vậy, thiếu sự quan tâm cá nhân là nguyên nhân lớn gây sao nhãng.',
        },
        body2: {
          pointVi: 'Đoạn 2 (Solutions): Chia nhóm thảo luận nhỏ trong lớp + Cha mẹ rèn nề nếp học nhẹ nhàng ở nhà.',
          explainChain: {
            causeA: '(A) Nhà trường giảm sĩ số lớp hoặc chia nhóm nhỏ với nhiệm vụ cụ thể để mọi học sinh cùng tham gia.',
            mechanismB: '(B) Đồng thời, cha mẹ dành thời gian kiểm tra bài tập bình tĩnh và khen ngợi khi con hoàn thành nhiệm vụ đúng giờ.',
            outcomeC: '(C) Trẻ hình thành kỷ luật tự giác và giữ chú ý lâu hơn trên lớp.',
          },
          exampleVi: 'Ví dụ: Khi được giao vai trò trong nhóm 4 bạn, học sinh ít khi bị phân tâm hơn ngồi nghe thụ động.',
          linkVi: 'Nhờ đó, khả năng tập trung của trẻ tiến bộ từng ngày.',
        },
        conclusionVi:
          'Tóm lại, thu nhỏ quy mô nhóm học kết hợp với sự hướng dẫn kiên nhẫn từ cha mẹ sẽ khắc phục hiệu quả tình trạng mất tập trung ở học sinh.',
        templateFrames: {
          intro:
            'Difficulty concentrating at school is a growing problem among young children. This issue often arises from overcrowded classrooms and weak study habits at home, and it can be improved through smaller learning groups and consistent parental guidance.',
          body1:
            'Two environmental factors explain why pupils lose focus. First, because [Cause A], teachers cannot [Mechanism B]. In addition, busy parents rarely guide daily study routines, causing [Outcome C].',
          body2:
            'Solving this issue requires better classroom organization and home support. Schools should [Cause A], while parents need to [Mechanism B], which helps children [Outcome C].',
          conclusion:
            'In conclusion, smaller class groups and calm parental guidance are practical ways to strengthen children’s concentration.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Difficulty concentrating at school is a growing problem among young children. This issue often arises from overcrowded classrooms and weak study habits at home, and it can be improved through smaller learning groups and consistent parental guidance.',
            body1:
              'Two environmental factors explain why pupils lose focus. First, because [Cause A], teachers cannot [Mechanism B]. In addition, busy parents rarely guide daily study routines, causing [Outcome C].',
            body2:
              'Solving this issue requires better classroom organization and home support. Schools should [Cause A], while parents need to [Mechanism B], which helps children [Outcome C].',
            conclusion:
              'In conclusion, smaller class groups and calm parental guidance are practical ways to strengthen children’s concentration.',
          },
          '6.0-6.5': {
            intro:
              'Maintaining classroom attention has grown increasingly challenging for elementary and secondary pupils. This trend often stems from oversized classes and insufficient home supervision, demanding structural classroom reforms alongside stronger parental involvement.',
            body1:
              'Overcrowded learning spaces and inconsistent discipline undermine focus. When [Cause A], instructors struggle to [Mechanism B], ultimately leading to [Outcome C].',
            body2:
              'Targeted support at both school and home can reverse this decline. By organizing [Cause A] and encouraging parents to [Mechanism B], adults help students [Outcome C].',
            conclusion:
              'In conclusion, combining smaller interactive groups with steady parental guidance fosters lasting academic focus.',
          },
        },
        translationScaffolds: {
          '01': 'Khó khăn trong việc tập trung ở trường là vấn đề ngày càng tăng ở trẻ nhỏ. Tình trạng này thường xuất phát từ lớp học quá đông và thói quen học ở nhà chưa tốt, và có thể cải thiện nhờ chia nhóm học nhỏ hơn cùng sự hướng dẫn đều đặn của cha mẹ.',
          '02': 'Hai yếu tố môi trường giải thích vì sao học sinh mất tập trung. Thứ nhất, vì lớp học quá đông ồn ào, giáo viên không thể theo sát từng em. Ngoài ra, cha mẹ bận rộn ít hướng dẫn thói quen học hằng ngày, khiến trẻ dễ nói chuyện riêng và mất tập trung.',
          '03': 'Giải quyết vấn đề đòi hỏi tổ chức lớp học tốt hơn và sự đồng hành tại nhà. Nhà trường nên chia nhóm thảo luận nhỏ để em nào cũng tham gia, trong khi cha mẹ bình tĩnh kiểm tra bài tập hằng ngày giúp trẻ cải thiện sự tập trung.',
          '04': 'Tóm lại, nhóm học nhỏ hơn và sự hướng dẫn kiên nhẫn của cha mẹ là những cách thiết thực để nâng cao khả năng tập trung của trẻ. Khi cảm thấy được lắng nghe và hỗ trợ đúng lúc, học sinh sẽ hứng thú hơn với bài giảng trên lớp.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh, làm rõ 2 nguyên nhân và 2 giải pháp tương ứng.',
        },
      },
    ],
    independentPromptEn:
      'In many cities, traffic congestion is getting worse every year. What are the causes of this problem, and what measures can governments take to solve it?',
    independentPromptVi:
      'Tại nhiều thành phố, tắc nghẽn giao thông ngày càng nghiêm trọng mỗi năm. Nguyên nhân là gì và chính phủ có thể thực hiện biện pháp nào?',
  },

  // ============================================================================
  // BẬC 2 (Band 6.0 - 6.5): 5 DẠNG BÀI CHUẨN IELTS - CHỦ ĐỀ MỚI HOÀN TOÀN
  // ============================================================================
  {
    id: 't2-pos-neg',
    bandTier: '6.0-6.5',
    essayTypeKey: 'pos_neg',
    examSourceVi: 'Đề thi thật IDP / British Council · 01/2025 (TalkFirst)',
    categoryVi: 'Tiêu dùng & Môi trường gia đình',
    questionTypeVi: 'Positive or Negative Development (Opinion)',
    titleVi: 'Xu hướng mua sắm ngày càng nhiều đồ gia dụng',
    promptEn:
      'More and more people are buying a wide range of household goods. Do you think it is a negative or positive development?',
    promptVi:
      'Ngày càng có nhiều người mua sắm đa dạng các mặt hàng đồ gia dụng. Bạn nghĩ đây là xu hướng tiêu cực hay tích cực?',
    keywords: ['buying', 'wide range', 'household goods', 'negative or positive development'],
    pitfallsVi: [
      'Chỉ nói đồ gia dụng tiện lợi mà bỏ qua tác động rác thải nhựa, điện tử và tiêu dùng quá mức.',
      'Lẫn lộn giữa đồ thiết yếu nâng cao chất lượng sống và văn hóa mua sắm lãng phí.',
    ],
    backgroundKnowledgeVi: {
      title: 'Kiến thức nền: Kinh tế tiêu dùng hiện đại & Rác thải gia dụng',
      summary:
        'Máy giặt, robot hút bụi và thiết bị bếp thông minh giúp giảm gánh nặng việc nhà, nhất là cho người đi làm bận rộn. Tuy nhiên, sản xuất hàng loạt và vòng đời sản phẩm ngắn tạo núi rác thải và áp lực tài chính cho các hộ gia đình.',
      keyFacts: [
        'Tích cực ngắn hạn: tiết kiệm thời gian nội trợ và kích thích sản xuất công nghiệp.',
        'Tiêu cực dài hạn: văn hóa dùng một lần (throwaway culture), rác thải điện tử và chi tiêu vượt thu nhập.',
      ],
    },
    vocabList: [
      { id: 't2pn-1', stt: 1, term: 'household appliances', ipa: '/ˈhaʊs.həʊld əˈplaɪ.ən.sɪz/', pos: 'n', meaningVi: 'thiết bị gia dụng', exampleEn: 'Modern household appliances save families hours of chores.', exampleVi: 'Thiết bị gia dụng hiện đại giúp gia đình tiết kiệm hàng giờ làm việc nhà.' },
      { id: 't2pn-2', stt: 2, term: 'consumerism', ipa: '/kənˈsjuː.mə.rɪ.zəm/', pos: 'n', meaningVi: 'chủ nghĩa tiêu dùng', exampleEn: 'Aggressive marketing fuels excessive consumerism.', exampleVi: 'Quảng cáo dồn dập thúc đẩy chủ nghĩa tiêu dùng quá mức.' },
      { id: 't2pn-3', stt: 3, term: 'throwaway culture', ipa: '/ˈθrəʊ.ə.weɪ ˈkʌl.tʃər/', pos: 'n', meaningVi: 'văn hóa dùng rồi vứt bỏ', exampleEn: 'Cheap electronics encourage a harmful throwaway culture.', exampleVi: 'Đồ điện tử rẻ tiền thúc đẩy văn hóa dùng rồi bỏ đầy hại.' },
      { id: 't2pn-4', stt: 4, term: 'domestic chores', ipa: '/dəˈmes.tɪk tʃɔːz/', pos: 'n', meaningVi: 'việc vặt trong nhà', exampleEn: 'Dishwashers lighten domestic chores for working parents.', exampleVi: 'Máy rửa bát giảm nhẹ việc nhà cho cha mẹ đi làm.' },
      { id: 't2pn-5', stt: 5, term: 'environmental degradation', ipa: '/ɪnˌvaɪ.rənˈmen.təl ˌdeɡ.rəˈdeɪ.ʃən/', pos: 'n', meaningVi: 'suy thoái môi trường', exampleEn: 'Overproduction accelerates environmental degradation worldwide.', exampleVi: 'Sản xuất thừa làm tăng tốc suy thoái môi trường toàn cầu.' },
      { id: 't2pn-6', stt: 6, term: 'impulse buying', ipa: '/ˈɪm.pʌls ˈbaɪ.ɪŋ/', pos: 'n', meaningVi: 'mua sắm bốc đồng', exampleEn: 'Online flash sales trigger unnecessary impulse buying.', exampleVi: 'Khuyến mãi chớp nhoáng trực tuyến kích thích mua sắm bốc đồng.' },
      { id: 't2pn-7', stt: 7, term: 'electronic waste', ipa: '/ˌel.ekˈtrɒn.ɪk weɪst/', pos: 'n', meaningVi: 'rác thải điện tử', exampleEn: 'Discarded gadgets generate toxic electronic waste.', exampleVi: 'Thiết bị bị vứt bỏ tạo ra rác thải điện tử độc hại.' },
      { id: 't2pn-8', stt: 8, term: 'standard of living', ipa: '/ˈstæn.dəd əv ˈlɪv.ɪŋ/', pos: 'n', meaningVi: 'mức sống', exampleEn: 'Useful home devices clearly raise the standard of living.', exampleVi: 'Thiết bị gia đình hữu ích nâng cao rõ rệt mức sống.' },
      { id: 't2pn-9', stt: 9, term: 'natural resources', ipa: '/ˈnætʃ.ər.əl rɪˈzɔː.sɪz/', pos: 'n', meaningVi: 'tài nguyên thiên nhiên', exampleEn: 'Manufacturing millions of items drains natural resources.', exampleVi: 'Sản xuất hàng triệu món đồ làm cạn kiệt tài nguyên thiên nhiên.' },
      { id: 't2pn-10', stt: 10, term: 'personal debt', ipa: '/ˈpɜː.sən.əl det/', pos: 'n', meaningVi: 'nợ cá nhân', exampleEn: 'Overspending on non-essential goods pushes households into personal debt.', exampleVi: 'Chi tiêu quá tay vào đồ không thiết yếu đẩy hộ gia đình vào nợ nần.' },
      { id: 't2pn-11', stt: 11, term: 'economic growth', ipa: '/ˌiː.kəˈnɒm.ɪk ɡrəʊθ/', pos: 'n', meaningVi: 'tăng trưởng kinh tế', exampleEn: 'Retail sales contribute to short-term economic growth.', exampleVi: 'Doanh số bán lẻ đóng góp vào tăng trưởng kinh tế ngắn hạn.' },
      { id: 't2pn-12', stt: 12, term: 'short lifespan', ipa: '/ʃɔːt ˈlaɪf.spæn/', pos: 'n', meaningVi: 'tuổi thọ sản phẩm ngắn', exampleEn: 'Low-cost appliances often have a disappointingly short lifespan.', exampleVi: 'Đồ gia dụng giá rẻ thường có tuổi thọ rất ngắn.' },
      { id: 't2pn-13', stt: 13, term: 'landfill sites', ipa: '/ˈlænd.fɪl saɪts/', pos: 'n', meaningVi: 'bãi chôn lấp rác', exampleEn: 'Broken plastic items quickly overflow local landfill sites.', exampleVi: 'Đồ nhựa hỏng nhanh chóng làm quá tải các bãi rác.' },
      { id: 't2pn-14', stt: 14, term: 'material comfort', ipa: '/məˈtɪə.ri.əl ˈkʌm.fət/', pos: 'n', meaningVi: 'tiện nghi vật chất', exampleEn: 'People equate owning extra gadgets with material comfort.', exampleVi: 'Nhiều người đánh đồng việc sở hữu nhiều thiết bị với tiện nghi.' },
      { id: 't2pn-15', stt: 15, term: 'financial strain', ipa: '/faɪˈnæn.ʃəl streɪn/', pos: 'n', meaningVi: 'căng thẳng tài chính', exampleEn: 'Constantly upgrading appliances creates unnecessary financial strain.', exampleVi: 'Liên tục nâng cấp đồ dùng gây căng thẳng tài chính không đáng có.' },
      { id: 't2pn-16', stt: 16, term: 'repair rather than replace', ipa: '/rɪˈpeər ˈrɑː.ðər ðæn rɪˈpleɪs/', pos: 'phr', meaningVi: 'sửa chữa thay vì mua mới', exampleEn: 'Consumers should repair rather than replace slightly damaged items.', exampleVi: 'Người tiêu dùng nên sửa chữa thay vì thay mới đồ hơi hỏng.' },
      { id: 't2pn-17', stt: 17, term: 'eco-friendly habits', ipa: '/ˌiː.kəʊ ˈfrend.li ˈhæb.ɪts/', pos: 'n', meaningVi: 'thói quen thân thiện môi trường', exampleEn: 'Minimalist living promotes sustainable eco-friendly habits.', exampleVi: 'Sống tối giản thúc đẩy các thói quen thân thiện môi trường.' },
      { id: 't2pn-18', stt: 18, term: 'mass production', ipa: '/mæs prəˈdʌk.ʃən/', pos: 'n', meaningVi: 'sản xuất hàng loạt', exampleEn: 'Mass production lowers prices but increases factory emissions.', exampleVi: 'Sản xuất hàng loạt giảm giá thành nhưng tăng khí thải nhà máy.' },
      { id: 't2pn-19', stt: 19, term: 'long-term consequences', ipa: '/lɒŋ tɜːm ˈkɒn.sɪ.kwən.sɪz/', pos: 'n', meaningVi: 'hệ quả lâu dài', exampleEn: 'Overconsumption carries serious long-term consequences for nature.', exampleVi: 'Tiêu dùng quá mức mang lại hệ quả lâu dài cho tự nhiên.' },
      { id: 't2pn-20', stt: 20, term: 'mindful consumption', ipa: '/ˈmaɪnd.fəl kənˈsʌmp.ʃən/', pos: 'n', meaningVi: 'tiêu dùng có ý thức', exampleEn: 'Society should shift toward mindful consumption and durability.', exampleVi: 'Xã hội nên chuyển sang tiêu dùng có ý thức và chuộng độ bền.' },
    ],
    approaches: [
      {
        id: 't2pn-negative',
        titleVi: 'Hướng chuẩn: Nghiêng Tiêu cực (Nhấn mạnh rác thải & áp lực tài chính)',
        stanceEn: 'While diverse household appliances enhance domestic convenience, I contend that excessive purchasing is largely a negative trend due to environmental waste and household debt.',
        stanceVi: 'Dù đồ gia dụng tăng tiện nghi, tôi cho rằng mua sắm ồ ạt là xu hướng tiêu cực vì gây rác thải môi trường và nợ nần hộ gia đình.',
        introVi: 'Paraphrase xu hướng người dân mua đa dạng đồ gia dụng. Thừa nhận mặt tiện nghi nhỏ nhưng khẳng định tổng thể là xu hướng tiêu cực.',
        body1: {
          pointVi: 'Đoạn 1: Gây rác thải công nghiệp, rác điện tử và cạn kiệt tài nguyên.',
          explainChain: {
            causeA: '(A) Người tiêu dùng liên tục mua thiết bị giá rẻ và thay mới theo xu hướng.',
            mechanismB: '(B) Sản xuất hàng loạt tiêu tốn nguyên liệu thô trong khi đồ cũ nhanh chóng bị vứt bỏ vì khó sửa.',
            outcomeC: '(C) Lượng rác thải điện tử và rác nhựa tăng vọt tại các bãi rác, đẩy nhanh suy thoái môi trường.',
          },
          exampleVi: 'Ví dụ: Nhiều máy xay hay thiết bị bếp giá rẻ bị bỏ đi chỉ sau một năm sử dụng khi hỏng chi tiết nhỏ.',
          linkVi: 'Do đó, văn hóa tiêu dùng này tạo gánh nặng sinh thái nghiêm trọng.',
        },
        body2: {
          pointVi: 'Đoạn 2: Kích thích mua sắm bốc đồng và gây áp lực tài chính cá nhân.',
          explainChain: {
            causeA: '(A) Chiến dịch quảng cáo và giảm giá trực tuyến tạo cảm giác thiếu thốn tiện nghi.',
            mechanismB: '(B) Nhiều gia đình chi tiền mua thiết bị ít dùng đến bằng thẻ tín dụng hoặc tiền tiết kiệm.',
            outcomeC: '(C) Điều này kéo theo căng thẳng tài chính và nợ cá nhân mà không thực sự tăng hạnh phúc bền vững.',
          },
          exampleVi: 'Ví dụ: Nhiều hộ gia đình sở hữu hàng loạt máy móc nhà bếp đắt tiền nhưng bỏ xó trong tủ.',
          linkVi: 'Bởi vậy, lợi ích tiện nghi ngắn hạn không bù đắp được tác hại lâu dài.',
        },
        conclusionVi: 'Tóm lại, việc mua sắm tràn lan đồ gia dụng là xu hướng tiêu cực, đòi hỏi người dân chuyển sang tiêu dùng có ý thức.',
        templateFrames: {
          intro: 'An increasing number of consumers are purchasing an extensive variety of household goods. Although modern appliances can lighten domestic chores, I believe this trend is predominantly negative because it worsens environmental degradation and household financial strain.',
          body1: 'First, excessive purchasing accelerates resource depletion and waste. When consumers [Cause A], factories rely on [Mechanism B], which inevitably generates [Outcome C].',
          body2: 'Second, constant shopping fosters impulse buying rather than lasting well-being. Driven by online promotions, families often [Mechanism B], resulting in [Outcome C].',
          conclusion: 'In conclusion, despite minor gains in material comfort, overconsumption of household items is a negative development requiring mindful consumption.',
        },
        bandTemplates: {
          '6.0-6.5': {
            intro: 'An increasing number of consumers are purchasing an extensive variety of household goods. Although modern appliances can lighten domestic chores, I believe this trend is predominantly negative because it worsens environmental degradation and household financial strain.',
            body1: 'First, excessive purchasing accelerates resource depletion and waste. When consumers [Cause A], factories rely on [Mechanism B], which inevitably generates [Outcome C].',
            body2: 'Second, constant shopping fosters impulse buying rather than lasting well-being. Driven by online promotions, families often [Mechanism B], resulting in [Outcome C].',
            conclusion: 'In conclusion, despite minor gains in material comfort, overconsumption of household items is a negative development requiring mindful consumption.',
          },
          '7.0-7.5': {
            intro: 'Consumer appetite for diverse household goods has surged globally. While labor-saving appliances enhance domestic convenience, I contend that this trajectory is largely detrimental owing to ecological strain and personal debt.',
            body1: 'Primarily, rampant consumption fuels a throwaway culture. Because [Cause A], unchecked [Mechanism B] precipitates [Outcome C].',
            body2: 'Equally concerning is the psychological trap of impulse buying. As retailers aggressively market upgrades, households [Mechanism B], thereby aggravating [Outcome C].',
            conclusion: 'In conclusion, prioritizing transient material comfort over durability represents a harmful trend in the long run.',
          },
        },
        translationScaffolds: {
          '01': 'Ngày càng nhiều người tiêu dùng mua sắm đa dạng các mặt hàng gia dụng. Dù thiết bị hiện đại giúp giảm nhẹ việc nhà, tôi tin xu hướng này chủ yếu tiêu cực vì làm trầm trọng suy thoái môi trường và căng thẳng tài chính.',
          '02': 'Thứ nhất, mua sắm quá mức thúc đẩy cạn kiệt tài nguyên và rác thải. Khi người tiêu dùng liên tục thay đồ mới giá rẻ, sản xuất hàng loạt tiêu tốn nhiều nguyên liệu và tạo ra rác thải điện tử làm quá tải bãi rác. Ví dụ, nhiều thiết bị bếp bị vứt bỏ chỉ sau một năm sử dụng.',
          '03': 'Thứ hai, mua sắm liên tục nuôi dưỡng thói quen mua bốc đồng thay vì hạnh phúc bền vững. Bị thu hút bởi khuyến mãi trực tuyến, nhiều gia đình chi tiền vào đồ dùng không thiết yếu, dẫn tới nợ cá nhân và áp lực tài chính. Ví dụ, nhiều máy móc đắt tiền bị bỏ không trong tủ bếp.',
          '04': 'Tóm lại, bất chấp tiện nghi vật chất trước mắt, tiêu dùng quá mức đồ gia dụng là xu hướng tiêu cực về lâu dài. Người tiêu dùng cần ưu tiên các sản phẩm bền vững, có thể sửa chữa thay vì chạy theo xu hướng mua sắm bốc đồng.',
          '05': 'Hãy dịch hoàn chỉnh cả bài 4 đoạn sang tiếng Anh chuẩn Band 6.5 với lập luận nhân–quả chặt chẽ.',
        },
      },
      {
        id: 't2pn-balanced',
        titleVi: 'Hướng 2: Cân bằng 2 chiều (Tiện nghi cuộc sống & kinh tế, nhưng tiêu cực nếu chạy theo tiêu dùng lãng phí)',
        stanceEn:
          'While purchasing diverse household goods simplifies domestic chores and boosts economic activity, this trend becomes negative if it fuels throwaway consumerism and electronic waste.',
        stanceVi:
          'Dù mua sắm đồ gia dụng giúp giảm nhẹ việc nhà và kích thích kinh tế, xu hướng này trở nên tiêu cực nếu cổ súy văn hóa dùng một lần và rác thải điện tử.',
        introVi:
          'Paraphrase hiện tượng người dân mua sắm ngày càng nhiều đồ gia dụng. Nêu góc nhìn cân bằng: tốt khi đáp ứng nhu cầu nâng cao mức sống, nhưng tiêu cực khi mua quá mức gây lãng phí.',
        body1: {
          pointVi: 'Đoạn 1 (Mặt tích cực): Giải phóng sức lao động việc nhà và thúc đẩy tăng trưởng kinh tế.',
          explainChain: {
            causeA: '(A) Các gia đình hiện đại có lịch làm việc bận rộn cả ngày.',
            mechanismB: '(B) Thiết bị gia dụng tiện ích như máy rửa bát hay máy hút bụi giúp giảm việc vặt trong nhà, đồng thời nhu cầu mua sắm tạo việc làm trong ngành bán lẻ.',
            outcomeC: '(C) Nâng cao mức sống và cho các thành viên thêm thời gian nghỉ ngơi bên nhau.',
          },
          exampleVi: 'Ví dụ: Máy giặt tự động giúp cha mẹ đi làm có thêm buổi tối kèm con học bài.',
          linkVi: 'Bởi thế, việc mua sắm đồ dùng thiết yếu mang lại lợi ích rõ rệt cho đời sống hiện đại.',
        },
        body2: {
          pointVi: 'Đoạn 2 (Mặt tiêu cực đáng lo ngại): Chủ nghĩa tiêu dùng quá mức tạo rác thải và áp lực tài chính.',
          explainChain: {
            causeA: '(A) Nhiều sản phẩm giá rẻ có tuổi thọ ngắn kết hợp quảng cáo kích thích mua sắm bốc đồng.',
            mechanismB: '(B) Người dân vứt bỏ đồ cũ để chạy theo mẫu mới thay vì sửa chữa, chất đầy rác thải điện tử tại bãi rác.',
            outcomeC: '(C) Gây suy thoái môi trường và căng thẳng tài chính khi tiêu quá thu nhập.',
          },
          exampleVi: 'Ví dụ: Rất nhiều ấm đun nước hay thiết bị nhỏ giá rẻ bị thải bỏ ngay khi hết bảo hành.',
          linkVi: 'Vì vậy, xu hướng chỉ thực sự tích cực khi đi kèm thói quen tiêu dùng có ý thức.',
        },
        conclusionVi:
          'Tóm lại, mua nhiều đồ gia dụng vừa nâng cao tiện nghi sống vừa ẩn chứa rủi ro rác thải; người tiêu dùng cần ưu tiên độ bền và sửa chữa thay vì thay mới liên tục.',
        templateFrames: {
          intro:
            'People today buy a wider range of household goods than ever before. Although modern appliances raise living standards and support economic growth, I believe this trend turns negative whenever it encourages wasteful throwaway habits.',
          body1:
            'On the one hand, purchasing useful home devices brings clear practical benefits. Because [Cause A], appliances help families [Mechanism B], resulting in [Outcome C].',
          body2:
            'On the other hand, unchecked buying harms both nature and household budgets. When [Cause A], consumers routinely [Mechanism B], which triggers [Outcome C].',
          conclusion:
            'In conclusion, owning helpful household appliances is positive in moderation, yet society must avoid mindless consumerism by choosing durable products.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Nowadays, people buy many kinds of household goods. While home machines save time for busy families, I think this trend becomes negative if people waste money and throw things away quickly.',
            body1:
              'On the one hand, modern home goods make daily life much easier. Because [Cause A], useful machines help people [Mechanism B], leading to [Outcome C].',
            body2:
              'On the other hand, buying too many cheap items creates serious waste. When [Cause A], people often [Mechanism B], which causes [Outcome C].',
            conclusion:
              'In conclusion, buying helpful home items is good, but people should buy less and keep things longer.',
          },
          '6.0-6.5': {
            intro:
              'People today buy a wider range of household goods than ever before. Although modern appliances raise living standards and support economic growth, I believe this trend turns negative whenever it encourages wasteful throwaway habits.',
            body1:
              'On the one hand, purchasing useful home devices brings clear practical benefits. Because [Cause A], appliances help families [Mechanism B], resulting in [Outcome C].',
            body2:
              'On the other hand, unchecked buying harms both nature and household budgets. When [Cause A], consumers routinely [Mechanism B], which triggers [Outcome C].',
            conclusion:
              'In conclusion, owning helpful household appliances is positive in moderation, yet society must avoid mindless consumerism by choosing durable products.',
          },
          '7.0-7.5': {
            intro:
              'Consumers are acquiring an unprecedented array of household goods. While domestic technology elevates convenience and stimulates retail output, I contend this pattern becomes detrimental once driven by planned obsolescence and impulse buying.',
            body1:
              'Admittedly, labor-saving appliances meaningfully improve daily life. Given [Cause A], automated tools [Mechanism B], thereby fostering [Outcome C].',
            body2:
              'Conversely, excessive acquisition carries severe ecological and fiscal costs. Where [Cause A], households habitually [Mechanism B], precipitating [Outcome C].',
            conclusion:
              'In conclusion, household innovation remains beneficial only when paired with mindful consumption and repairable design.',
          },
        },
        translationScaffolds: {
          '01': 'Ngày nay, người dân mua sắm đa dạng các mặt hàng gia dụng hơn bao giờ hết. Dù thiết bị hiện đại nâng cao mức sống và hỗ trợ tăng trưởng kinh tế, tôi tin xu hướng này trở nên tiêu cực khi khuyến khích thói quen dùng rồi vứt bỏ lãng phí.',
          '02': 'Một mặt, mua thiết bị gia đình hữu ích mang lại lợi ích thực tế rõ rệt. Vì các gia đình hiện đại rất bận rộn, đồ gia dụng giúp giảm nhẹ việc vặt trong nhà, qua đó nâng cao mức sống và tạo thêm thời gian nghỉ ngơi.',
          '03': 'Mặt khác, mua sắm thiếu kiểm soát gây hại cho cả thiên nhiên lẫn ngân sách gia đình. Khi sản phẩm giá rẻ có tuổi thọ ngắn và kích thích mua bốc đồng, người tiêu dùng thường vứt bỏ thay vì sửa chữa, dẫn tới rác thải điện tử và căng thẳng tài chính.',
          '04': 'Tóm lại, sở hữu thiết bị gia dụng hữu ích là tích cực ở mức độ hợp lý, nhưng xã hội cần tránh chủ nghĩa tiêu dùng mù quáng bằng cách chọn sản phẩm bền lâu. Tiêu dùng có ý thức sẽ giúp hài hòa giữa tiện nghi gia đình và bảo vệ môi trường.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh chuẩn Band 6.5, làm rõ hai chiều tích cực và tiêu cực.',
        },
      },
      {
        id: 't2pn-positive',
        titleVi: 'Hướng 3: Nghiêng Tích cực (Nâng cao chất lượng sống, giải phóng phụ nữ & thúc đẩy kinh tế)',
        stanceEn:
          'Buying a wider variety of household goods is predominantly a positive development because it elevates living standards, frees up time from chores, and stimulates manufacturing employment.',
        stanceVi:
          'Mua sắm đa dạng đồ gia dụng nhìn chung là xu hướng tích cực vì nâng cao tiện nghi sống, giải phóng thời gian làm việc nhà và thúc đẩy việc làm sản xuất.',
        introVi:
          'Giới thiệu xu hướng mua nhiều loại đồ gia dụng hơn. Khẳng định lập trường tích cực: mang lại tiện nghi, bình đẳng việc nhà và động lực cho kinh tế.',
        body1: {
          pointVi: 'Đoạn 1: Tiết kiệm hàng giờ việc vặt trong nhà và nâng cao chất lượng sống.',
          explainChain: {
            causeA: '(A) Máy giặt, tủ lạnh thông minh và thiết bị bếp chuyên dụng ngày càng phổ biến với giá hợp lý.',
            mechanismB: '(B) Công việc nội trợ nặng nhọc được tự động hóa, giảm gánh nặng cho cha mẹ đi làm và người cao tuổi.',
            outcomeC: '(C) Cải thiện sức khỏe, mức sống và giúp mọi người có thời gian cho học tập hay gia đình.',
          },
          exampleVi: 'Ví dụ: Gia đình có máy hút bụi robot và máy rửa bát tiết kiệm được gần một giờ mỗi tối để nghỉ ngơi.',
          linkVi: 'Rõ ràng, sự đa dạng đồ gia dụng nâng tầm tiện nghi vật chất hàng ngày.',
        },
        body2: {
          pointVi: 'Đoạn 2: Kích thích tăng trưởng kinh tế và đổi mới công nghệ tiết kiệm năng lượng.',
          explainChain: {
            causeA: '(A) Nhu cầu tiêu dùng cao tạo doanh thu ổn định cho ngành sản xuất, vận tải và bán lẻ.',
            mechanismB: '(B) Doanh nghiệp mở rộng việc làm cho công nhân kỹ sư, đồng thời cạnh tranh thiết kế các dòng máy tiết kiệm điện nước hơn.',
            outcomeC: '(C) Thúc đẩy tăng trưởng kinh tế bền vững và lan tỏa tiện ích hiện đại tới nhiều tầng lớp.',
          },
          exampleVi: 'Ví dụ: Cạnh tranh giữa các hãng điện máy đã tạo ra nhiều mẫu điều hòa tiết kiệm điện với giá dễ tiếp cận.',
          linkVi: 'Do đó, xu hướng này đóng góp tích cực cho cả hộ gia đình lẫn nền kinh tế.',
        },
        conclusionVi:
          'Tóm lại, mua sắm đa dạng đồ gia dụng là bước phát triển tích cực giúp giải phóng sức lao động gia đình và tạo động lực kinh tế mạnh mẽ.',
        templateFrames: {
          intro:
            'In modern society, consumers are purchasing an increasingly wide variety of household goods. I strongly view this as a positive development because it improves daily living standards and drives economic growth.',
          body1:
            'First, diverse home appliances save valuable time and physical effort. Because [Cause A], families can automate [Mechanism B], leading to [Outcome C].',
          body2:
            'Second, strong consumer demand brings clear economic and technological benefits. As [Cause A], businesses invest in [Mechanism B], which promotes [Outcome C].',
          conclusion:
            'In conclusion, expanding access to household goods is a positive trend that enriches family comfort and supports national prosperity.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Today, people are buying many more types of household goods than in the past. I believe this is a positive trend because modern items make home life easier and help the economy grow.',
            body1:
              'First, useful appliances save time for working families. Because [Cause A], parents can reduce [Mechanism B], bringing [Outcome C].',
            body2:
              'Second, strong shopping demand creates many jobs. When [Cause A], factories and shops [Mechanism B], supporting [Outcome C].',
            conclusion:
              'In conclusion, buying diverse home goods is a positive change for families and businesses.',
          },
          '6.0-6.5': {
            intro:
              'In modern society, consumers are purchasing an increasingly wide variety of household goods. I strongly view this as a positive development because it improves daily living standards and drives economic growth.',
            body1:
              'First, diverse home appliances save valuable time and physical effort. Because [Cause A], families can automate [Mechanism B], leading to [Outcome C].',
            body2:
              'Second, strong consumer demand brings clear economic and technological benefits. As [Cause A], businesses invest in [Mechanism B], which promotes [Outcome C].',
            conclusion:
              'In conclusion, expanding access to household goods is a positive trend that enriches family comfort and supports national prosperity.',
          },
          '7.0-7.5': {
            intro:
              'Households today acquire a remarkably broad spectrum of domestic goods. I contend that this trend is predominantly positive, as modern appliances enhance quality of life while fueling industrial innovation and employment.',
            body1:
              'Foremost among its merits is the liberation of families from time-consuming domestic chores. Given [Cause A], households readily [Mechanism B], yielding [Outcome C].',
            body2:
              'Equally significant is the stimulus provided to manufacturing and eco-engineering. Because [Cause A], competitive enterprises [Mechanism B], fostering [Outcome C].',
            conclusion:
              'In conclusion, broader ownership of household technologies represents constructive material and economic progress.',
          },
        },
        translationScaffolds: {
          '01': 'Trong xã hội hiện đại, người tiêu dùng đang mua sắm ngày càng đa dạng các mặt hàng gia dụng. Tôi hoàn toàn xem đây là một xu hướng tích cực vì nó cải thiện mức sống hằng ngày và thúc đẩy tăng trưởng kinh tế.',
          '02': 'Thứ nhất, các thiết bị gia dụng đa dạng giúp tiết kiệm thời gian và công sức quý báu. Vì các thiết bị thông minh ngày càng phổ biến, gia đình có thể tự động hóa công việc vặt trong nhà, nâng cao mức sống và dành thời gian cho người thân. Ví dụ, máy hút bụi robot và máy rửa bát giải phóng gần một giờ buổi tối.',
          '03': 'Thứ hai, nhu cầu tiêu dùng mạnh mẽ mang lại lợi ích kinh tế và công nghệ rõ rệt. Khi doanh số bán lẻ tăng, các doanh nghiệp tạo thêm việc làm và đầu tư sản xuất thiết bị tiết kiệm năng lượng, thúc đẩy tăng trưởng kinh tế bền vững.',
          '04': 'Tóm lại, việc tiếp cận rộng rãi các mặt hàng gia dụng là xu hướng tích cực giúp làm phong phú tiện nghi gia đình và hỗ trợ thịnh vượng chung. Nếu kết hợp lựa chọn sản phẩm tiết kiệm điện và tái chế đúng cách, lợi ích càng thêm bền vững.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh chuẩn Band 6.5, bảo vệ quan điểm tích cực.',
        },
      },
    ],
    independentPromptEn:
      'In many countries, fast fashion encourages people to buy cheap clothes and throw them away quickly. Is this a positive or negative development?',
    independentPromptVi:
      'Ở nhiều nước, thời trang nhanh khiến người dân mua quần áo rẻ và vứt bỏ nhanh chóng. Đây là xu hướng tích cực hay tiêu cực?',
  },
  {
    id: 't2-agree-disagree',
    bandTier: '6.0-6.5',
    essayTypeKey: 'agree_disagree',
    examSourceVi: 'Đề thi thật IELTS tại Anh (IELTS-Blog · 2024–2025)',
    categoryVi: 'Công nghệ & Cân bằng cuộc sống',
    questionTypeVi: 'Agree or Disagree (Opinion)',
    titleVi: 'Công nghệ thế kỷ 21 có giúp con người có thêm thời gian rảnh?',
    promptEn:
      'Some people believe that advancements in technology in the 21st century have allowed people to have more free time. To what extent do you agree or disagree with this statement?',
    promptVi:
      'Một số người tin rằng những tiến bộ công nghệ trong thế kỷ 21 đã giúp con người có nhiều thời gian rảnh hơn. Bạn đồng ý hay không đồng ý ở mức độ nào?',
    keywords: ['advancements in technology', '21st century', 'more free time', 'agree or disagree'],
    pitfallsVi: [
      'Chỉ khen công nghệ tiết kiệm thời gian mà quên thực tế điện thoại khiến ranh giới công việc–nghỉ ngơi bị xóa nhòa.',
      'Chưa trả lời rõ "To what extent" (đồng ý một phần hay không đồng ý).',
    ],
    backgroundKnowledgeVi: {
      title: 'Kiến thức nền: Nghịch lý thời gian trong kỷ nguyên số',
      summary:
        'Công nghệ rút ngắn thời gian giặt giũ, di chuyển và gửi tài liệu chỉ còn vài giây. Tuy nhiên, kết nối 24/7 qua email công việc và mạng xã hội lại lấn chiếm buổi tối, khiến nhiều người cảm thấy bận rộn hơn trước.',
      keyFacts: [
        'Mặt tiết kiệm thời gian: mua sắm online, ngân hàng số, tự động hóa việc nhà.',
        'Mặt đánh mất thời gian rảnh: áp lực trả lời tin nhắn công việc ngoài giờ và nghiện lướt mạng xã hội.',
      ],
    },
    vocabList: [
      { id: 't2ad-1', stt: 1, term: 'technological advancements', ipa: '/ˌtek.nəˈlɒdʒ.ɪ.kəl ədˈvɑːns.mənts/', pos: 'n', meaningVi: 'tiến bộ công nghệ', exampleEn: 'Technological advancements have reshaped how we work and rest.', exampleVi: 'Tiến bộ công nghệ đã định hình lại cách chúng ta làm việc và nghỉ ngơi.' },
      { id: 't2ad-2', stt: 2, term: 'blur the boundary between', ipa: '/blɜː ðə ˈbaʊn.dər.i bɪˈtwiːn/', pos: 'phr', meaningVi: 'làm mờ ranh giới giữa', exampleEn: 'Smartphones blur the boundary between office hours and family time.', exampleVi: 'Điện thoại thông minh làm mờ ranh giới giữa giờ làm và thời gian gia đình.' },
      { id: 't2ad-3', stt: 3, term: 'constant connectivity', ipa: '/ˈkɒn.stənt ˌkɒn.ekˈtɪv.ə.ti/', pos: 'n', meaningVi: 'sự kết nối liên tục', exampleEn: 'Constant connectivity leaves employees unable to switch off.', exampleVi: 'Kết nối liên tục khiến nhân viên không thể ngắt khỏi công việc.' },
      { id: 't2ad-4', stt: 4, term: 'time-saving tools', ipa: '/ˈtaɪm ˌseɪ.vɪŋ tuːlz/', pos: 'n', meaningVi: 'công cụ tiết kiệm thời gian', exampleEn: 'Online banking apps act as reliable time-saving tools.', exampleVi: 'Ứng dụng ngân hàng trực tuyến là công cụ tiết kiệm thời gian đáng tin cậy.' },
      { id: 't2ad-5', stt: 5, term: 'work-life balance', ipa: '/ˌwɜːk laɪf ˈbæl.əns/', pos: 'n', meaningVi: 'cân bằng công việc – cuộc sống', exampleEn: 'Late-night work messages undermine healthy work-life balance.', exampleVi: 'Tin nhắn công việc ban đêm làm suy yếu cân bằng cuộc sống.' },
      { id: 't2ad-6', stt: 6, term: 'digital distractions', ipa: '/ˈdɪdʒ.ɪ.təl dɪˈstræk.ʃənz/', pos: 'n', meaningVi: 'những phiền nhiễu kỹ thuật số', exampleEn: 'Social notifications create frequent digital distractions.', exampleVi: 'Thông báo mạng xã hội tạo ra nhiều phiền nhiễu số.' },
      { id: 't2ad-7', stt: 7, term: 'leisure hours', ipa: '/ˈleʒ.ər aʊəz/', pos: 'n', meaningVi: 'giờ nghỉ ngơi giải trí', exampleEn: 'Many workers fail to protect genuine leisure hours.', exampleVi: 'Nhiều người lao động không bảo vệ được giờ nghỉ ngơi thực thụ.' },
      { id: 't2ad-8', stt: 8, term: 'automate routine tasks', ipa: '/ˈɔː.tə.meɪt ruːˈtiːn tɑːsks/', pos: 'phr', meaningVi: 'tự động hóa việc thường ngày', exampleEn: 'Software helps accountants automate routine tasks quickly.', exampleVi: 'Phần mềm giúp kế toán tự động hóa các tác vụ thường ngày nhanh chóng.' },
      { id: 't2ad-9', stt: 9, term: 'respond immediately', ipa: '/rɪˈspɒnd ɪˈmiː.di.ət.li/', pos: 'phr', meaningVi: 'phản hồi ngay lập tức', exampleEn: 'Managers often expect staff to respond immediately to emails.', exampleVi: 'Quản lý thường kỳ vọng nhân viên phản hồi email ngay lập tức.' },
      { id: 't2ad-10', stt: 10, term: 'mental fatigue', ipa: '/ˈmen.təl fəˈtiːɡ/', pos: 'n', meaningVi: 'sự mệt mỏi tinh thần', exampleEn: 'Endless screen exposure triggers severe mental fatigue.', exampleVi: 'Tiếp xúc màn hình liên tục gây mệt mỏi tinh thần nặng.' },
      { id: 't2ad-11', stt: 11, term: 'online transactions', ipa: '/ˈɒn.laɪn trænˈzæk.ʃənz/', pos: 'n', meaningVi: 'giao dịch trực tuyến', exampleEn: 'Online transactions eliminate waiting in long bank queues.', exampleVi: 'Giao dịch trực tuyến loại bỏ cảnh xếp hàng dài ở ngân hàng.' },
      { id: 't2ad-12', stt: 12, term: 'rising expectations', ipa: '/ˈraɪ.zɪŋ ˌek.spekˈteɪ.ʃənz/', pos: 'n', meaningVi: 'kỳ vọng ngày càng tăng', exampleEn: 'Faster tools bring rising expectations for higher output.', exampleVi: 'Công cụ nhanh hơn kéo theo kỳ vọng sản lượng cao hơn.' },
      { id: 't2ad-13', stt: 13, term: 'extend working hours', ipa: '/ɪkˈstend ˈwɜː.kɪŋ aʊəz/', pos: 'phr', meaningVi: 'kéo dài giờ làm việc', exampleEn: 'Laptops allow employees to extend working hours into weekends.', exampleVi: 'Laptop khiến nhân viên kéo dài giờ làm sang cả cuối tuần.' },
      { id: 't2ad-14', stt: 14, term: 'quality time', ipa: '/ˈkwɒl.ə.ti taɪm/', pos: 'n', meaningVi: 'thời gian chất lượng', exampleEn: 'Families struggle to enjoy uninterrupted quality time together.', exampleVi: 'Các gia đình chật vật để có thời gian chất lượng trọn vẹn bên nhau.' },
      { id: 't2ad-15', stt: 15, term: 'paradoxically', ipa: '/ˌpær.əˈdɒk.sɪ.kəl.i/', pos: 'adv', meaningVi: 'một cách nghịch lý', exampleEn: 'Paradoxically, faster communication makes people feel busier.', exampleVi: 'Nghịch lý là giao tiếp nhanh hơn lại khiến con người thấy bận hơn.' },
      { id: 't2ad-16', stt: 16, term: 'personal discipline', ipa: '/ˈpɜː.sən.əl ˈdɪs.ə.plɪn/', pos: 'n', meaningVi: 'kỷ luật cá nhân', exampleEn: 'Restoring free time requires strong personal discipline.', exampleVi: 'Giành lại thời gian rảnh đòi hỏi kỷ luật cá nhân vững vàng.' },
      { id: 't2ad-17', stt: 17, term: 'handle errands', ipa: '/ˈhæn.dəl ˈer.əndz/', pos: 'phr', meaningVi: 'xử lý việc vặt hằng ngày', exampleEn: 'Delivery apps help busy professionals handle errands swiftly.', exampleVi: 'Ứng dụng giao hàng giúp người bận rộn xử lý việc vặt nhanh chóng.' },
      { id: 't2ad-18', stt: 18, term: 'consume spare moments', ipa: '/kənˈsjuːm speər ˈməʊ.mənts/', pos: 'phr', meaningVi: 'ngốn hết phút rảnh rỗi', exampleEn: 'Video feeds silently consume spare moments every night.', exampleVi: 'Luồng video âm thầm ngốn hết các khoảng rảnh mỗi tối.' },
      { id: 't2ad-19', stt: 19, term: 'genuine relaxation', ipa: '/ˈdʒen.ju.ɪn ˌriː.lækˈseɪ.ʃən/', pos: 'n', meaningVi: 'sự thư giãn đích thực', exampleEn: 'Walking outdoors brings genuine relaxation away from screens.', exampleVi: 'Đi bộ ngoài trời mang lại thư giãn đích thực xa rời màn hình.' },
      { id: 't2ad-20', stt: 20, term: 'only partly true', ipa: '/ˈəʊn.li ˈpɑːt.li truː/', pos: 'phr', meaningVi: 'chỉ đúng một phần', exampleEn: 'The claim that tech guarantees leisure is only partly true.', exampleVi: 'Nhận định công nghệ đảm bảo thời gian rảnh chỉ đúng một phần.' },
    ],
    approaches: [
      {
        id: 't2ad-partly',
        titleVi: 'Hướng chuẩn: Đồng ý một phần (Partly Agree — Tiện hơn nhưng bận hơn)',
        stanceEn: 'While modern technology undeniably saves time on routine errands, I only partly agree because constant connectivity blurs work boundaries and reduces genuine leisure.',
        stanceVi: 'Dù công nghệ giúp tiết kiệm thời gian việc vặt, tôi chỉ đồng ý một phần vì kết nối 24/7 làm mờ ranh giới công việc và giảm thư giãn thực thụ.',
        introVi: 'Paraphrase nhận định công nghệ thế kỷ 21 mang lại thêm thời gian rảnh. Nêu lập trường Partly Agree.',
        body1: {
          pointVi: 'Đoạn 1 (Mặt đồng ý): Công nghệ giúp tự động hóa việc nhà và giao dịch nhanh chóng.',
          explainChain: {
            causeA: '(A) Ngân hàng trực tuyến, ứng dụng giao hàng và thiết bị gia dụng thông minh thay thế công việc thủ công.',
            mechanismB: '(B) Người dân không phải xếp hàng hay tốn nhiều giờ đi chợ, dọn dẹp.',
            outcomeC: '(C) Về lý thuyết, họ giải phóng được đáng kể thời gian trống trong ngày.',
          },
          exampleVi: 'Ví dụ: Thanh toán hóa đơn điện nước qua điện thoại chỉ mất vài giây thay vì nửa buổi.',
          linkVi: 'Do đó, công nghệ thực sự tạo ra tiềm năng tiết kiệm thời gian rõ rệt.',
        },
        body2: {
          pointVi: 'Đoạn 2 (Mặt phản biện): Kết nối liên tục kéo dài giờ làm và lấn chiếm giờ nghỉ.',
          explainChain: {
            causeA: '(A) Điện thoại và email cho phép cấp trên và khách hàng liên lạc mọi lúc.',
            mechanismB: '(B) Nhân viên chịu áp lực phản hồi ngay ngoài giờ hành chính, đồng thời dễ bị mạng xã hội ngốn hết thời gian rảnh.',
            outcomeC: '(C) Nghịch lý là con người mất đi sự thư giãn đích thực và cảm thấy mệt mỏi tinh thần hơn.',
          },
          exampleVi: 'Ví dụ: Nhiều nhân viên văn phòng vẫn phải kiểm tra tin nhắn nhóm công việc lúc 10 giờ đêm.',
          linkVi: 'Vì vậy, thời gian tiết kiệm được thường bị chính công nghệ lấy lại.',
        },
        conclusionVi: 'Tóm lại, công nghệ chỉ giúp tạo thêm thời gian rảnh một phần nếu người dùng kiểm soát được ranh giới làm việc và giải trí.',
        templateFrames: {
          intro: 'It is often argued that 21st-century technology has given people greater leisure time. While digital tools streamline daily errands, I only partly agree because constant connectivity frequently encroaches on personal rest.',
          body1: 'Admittedly, technological advancements offer impressive time-saving benefits. When [Cause A], citizens avoid [Mechanism B], which frees up [Outcome C].',
          body2: 'However, these gains are often offset by blurred work-life boundaries. Because [Cause A], employees feel compelled to [Mechanism B], paradoxically resulting in [Outcome C].',
          conclusion: 'In conclusion, modern technology creates potential free time, yet genuine relaxation still depends on setting clear limits on digital connectivity.',
        },
        bandTemplates: {
          '6.0-6.5': {
            intro: 'It is often argued that 21st-century technology has given people greater leisure time. While digital tools streamline daily errands, I only partly agree because constant connectivity frequently encroaches on personal rest.',
            body1: 'Admittedly, technological advancements offer impressive time-saving benefits. When [Cause A], citizens avoid [Mechanism B], which frees up [Outcome C].',
            body2: 'However, these gains are often offset by blurred work-life boundaries. Because [Cause A], employees feel compelled to [Mechanism B], paradoxically resulting in [Outcome C].',
            conclusion: 'In conclusion, modern technology creates potential free time, yet genuine relaxation still depends on setting clear limits on digital connectivity.',
          },
          '7.0-7.5': {
            intro: 'Proponents of innovation contend that 21st-century breakthroughs have expanded human leisure. Although automation accelerates routine tasks, I only partially agree since ubiquitous connectivity blurs professional boundaries and erodes restorative rest.',
            body1: 'On the one hand, digital infrastructure serves as a powerful time-saving instrument. By enabling [Cause A], software eliminates [Mechanism B], thereby liberating [Outcome C].',
            body2: 'On the other hand, constant connectivity breeds rising productivity expectations. When [Cause A], staff routinely [Mechanism B], culminating in [Outcome C].',
            conclusion: 'In conclusion, technology grants spare minutes only when individuals exercise personal discipline to disconnect after hours.',
          },
        },
        translationScaffolds: {
          '01': 'Nhiều người cho rằng công nghệ thế kỷ 21 đã giúp con người có thêm thời gian rảnh. Dù các công cụ số tối ưu hóa việc vặt hằng ngày, tôi chỉ đồng ý một phần vì sự kết nối liên tục thường xâm lấn giờ nghỉ ngơi cá nhân.',
          '02': 'Phải thừa nhận rằng tiến bộ công nghệ mang lại lợi ích tiết kiệm thời gian ấn tượng. Khi giao dịch trực tuyến và thiết bị thông minh xử lý việc nhà nhanh chóng, người dân không phải xếp hàng dài, qua đó giải phóng đáng kể thời gian trống. Ví dụ, đóng tiền điện qua ứng dụng chỉ tốn vài giây.',
          '03': 'Tuy nhiên, lợi ích này thường bị triệt tiêu bởi ranh giới công việc – cuộc sống bị xóa nhòa. Vì smartphone giữ kết nối liên tục, nhân viên thấy áp lực phải phản hồi email ngay buổi tối và dễ bị mạng xã hội ngốn hết phút rảnh, dẫn tới mệt mỏi tinh thần. Ví dụ, nhiều người vẫn đọc tin nhắn công việc lúc tối muộn.',
          '04': 'Tóm lại, công nghệ hiện đại tạo ra tiềm năng thời gian rảnh, nhưng thư giãn đích thực vẫn phụ thuộc vào việc đặt giới hạn kết nối số. Cả doanh nghiệp lẫn cá nhân nên tôn trọng ranh giới giữa giờ làm việc và thời gian nghỉ ngơi để bảo vệ sức khỏe tinh thần.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh chuẩn Band 6.5, làm rõ hai chiều đồng ý và phản biện.',
        },
      },
      {
        id: 't2ad-agree',
        titleVi: 'Hướng 2: Đồng ý hoàn toàn (Công nghệ giải phóng đáng kể thời gian rảnh & linh hoạt làm việc)',
        stanceEn:
          'I strongly agree that 21st-century technology has given people significantly more free time by automating domestic chores, simplifying administrative tasks, and enabling flexible remote work.',
        stanceVi:
          'Tôi hoàn toàn đồng ý công nghệ thế kỷ 21 mang lại nhiều thời gian rảnh hơn nhờ tự động hóa việc nhà, giao dịch số nhanh gọn và làm việc từ xa tiết kiệm giờ đi lại.',
        introVi:
          'Paraphrase nhận định tiến bộ công nghệ thế kỷ 21 tạo thêm thời gian rảnh. Khẳng định đồng ý hoàn toàn nhờ tự động hóa việc vặt và loại bỏ thời gian di chuyển.',
        body1: {
          pointVi: 'Đoạn 1: Tự động hóa việc nhà, mua sắm và giao dịch trực tuyến tiết kiệm hàng giờ mỗi tuần.',
          explainChain: {
            causeA: '(A) Ngân hàng số, ứng dụng giao đồ và thiết bị thông minh xử lý các tác vụ thường ngày chỉ trong vài chạm.',
            mechanismB: '(B) Người dân không còn tốn thời gian xếp hàng ngân hàng, đi chợ xa hay dọn dẹp thủ công.',
            outcomeC: '(C) Giải phóng hàng giờ rảnh rỗi mỗi tuần cho nghỉ ngơi, gia đình và sở thích cá nhân.',
          },
          exampleVi: 'Ví dụ: Đặt thực phẩm và thanh toán hóa đơn trên điện thoại giúp giải quyết việc vặt trong 5 phút thay vì cả buổi cuối tuần.',
          linkVi: 'Rõ ràng, công nghệ đã cắt giảm đáng kể thời gian cho các công việc lặp đi lặp lại.',
        },
        body2: {
          pointVi: 'Đoạn 2: Công cụ phần mềm và làm việc trực tuyến rút ngắn giờ làm việc hành chính và di chuyển.',
          explainChain: {
            causeA: '(A) Phần mềm tự động hóa báo cáo cùng nền tảng họp trực tuyến cho phép làm việc linh hoạt.',
            mechanismB: '(B) Nhân viên hoàn thành đầu việc nhanh hơn và không mất 1–2 giờ kẹt xe đi làm mỗi ngày.',
            outcomeC: '(C) Tạo thêm thời gian chất lượng bên người thân và thư giãn thực sự sau giờ làm.',
          },
          exampleVi: 'Ví dụ: Nhiều nhân sự làm việc kết hợp (hybrid) có thêm hơn một giờ mỗi sáng để tập thể dục hoặc ăn sáng cùng gia đình.',
          linkVi: 'Vì vậy, tiến bộ công nghệ thực sự mở rộng quỹ thời gian rảnh cho con người hiện đại.',
        },
        conclusionVi:
          'Tóm lại, tôi hoàn toàn đồng ý rằng công nghệ thế kỷ 21 đã tặng cho con người nhiều thời gian rảnh hơn hẳn các thế hệ trước.',
        templateFrames: {
          intro:
            'Advances in 21st-century technology have transformed daily routines worldwide. I strongly agree that these innovations have given people significantly more leisure time by streamlining chores and cutting commuting hours.',
          body1:
            'First, digital tools and smart appliances dramatically reduce time spent on everyday errands. Because [Cause A], households no longer waste hours on [Mechanism B], which liberates [Outcome C].',
          body2:
            'Second, workplace technology makes professional tasks faster and more flexible. By using [Cause A], employees avoid [Mechanism B], giving them [Outcome C].',
          conclusion:
            'In conclusion, modern technological advancements undeniably create greater free time for rest, family, and personal pursuits.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Modern technology in the 21st century has changed how people live and work. I strongly agree that technology gives people more free time because machines do housework and online apps save hours every day.',
            body1:
              'First, smart machines and apps make daily chores much faster. Because [Cause A], families do not spend time on [Mechanism B], giving them [Outcome C].',
            body2:
              'Second, computers and the internet also save time at work. Using [Cause A], workers avoid [Mechanism B] and enjoy [Outcome C].',
            conclusion:
              'In conclusion, 21st-century technology clearly helps people have more free time to relax.',
          },
          '6.0-6.5': {
            intro:
              'Advances in 21st-century technology have transformed daily routines worldwide. I strongly agree that these innovations have given people significantly more leisure time by streamlining chores and cutting commuting hours.',
            body1:
              'First, digital tools and smart appliances dramatically reduce time spent on everyday errands. Because [Cause A], households no longer waste hours on [Mechanism B], which liberates [Outcome C].',
            body2:
              'Second, workplace technology makes professional tasks faster and more flexible. By using [Cause A], employees avoid [Mechanism B], giving them [Outcome C].',
            conclusion:
              'In conclusion, modern technological advancements undeniably create greater free time for rest, family, and personal pursuits.',
          },
          '7.0-7.5': {
            intro:
              'Twenty-first-century technological breakthroughs have fundamentally reorganized how individuals allocate their days. I firmly agree that digital automation and remote connectivity have expanded personal leisure by eliminating tedious chores and lengthy commutes.',
            body1:
              'Foremost is how smart domestic devices and online services compress routine administration. Given [Cause A], citizens effortlessly bypass [Mechanism B], freeing up [Outcome C].',
            body2:
              'Equally impactful is the efficiency of cloud-based collaboration. Leveraging [Cause A], professionals curtail [Mechanism B], thereby reclaiming [Outcome C].',
            conclusion:
              'In conclusion, contemporary technology represents a decisive victory for human leisure when applied thoughtfully.',
          },
        },
        translationScaffolds: {
          '01': 'Những tiến bộ công nghệ trong thế kỷ 21 đã thay đổi thói quen sinh hoạt toàn cầu. Tôi hoàn toàn đồng ý rằng các đổi mới này mang lại cho con người nhiều thời gian rảnh hơn hẳn nhờ tối giản việc vặt và cắt giảm giờ đi lại.',
          '02': 'Thứ nhất, công cụ số và thiết bị thông minh giảm mạnh thời gian làm việc thường ngày. Vì giao dịch trực tuyến và ứng dụng giao hàng xử lý việc vặt trong vài giây, các gia đình không phải xếp hàng dài hay dọn dẹp thủ công, giải phóng hàng giờ nghỉ ngơi mỗi tuần.',
          '03': 'Thứ hai, công nghệ nơi làm việc giúp công việc chuyên môn nhanh và linh hoạt hơn. Nhờ phần mềm tự động hóa và họp trực tuyến, nhân viên tránh được kẹt xe giờ cao điểm và có thêm thời gian chất lượng bên gia đình.',
          '04': 'Tóm lại, tiến bộ công nghệ hiện đại chắc chắn tạo ra nhiều thời gian rảnh hơn cho nghỉ ngơi, gia đình và sở thích cá nhân. Miễn là biết quản lý thiết bị hợp lý, con người hoàn toàn tận hưởng trọn vẹn thành quả tiết kiệm thời gian này.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh chuẩn Band 6.5, bảo vệ quan điểm đồng ý hoàn toàn.',
        },
      },
      {
        id: 't2ad-disagree',
        titleVi: 'Hướng 3: Không đồng ý (Nghịch lý công nghệ khiến con người bận rộn và kiệt sức hơn)',
        stanceEn:
          'I disagree with the belief that modern technology creates more free time, as rising productivity expectations and digital distractions leave people working longer hours and feeling busier than ever.',
        stanceVi:
          'Tôi không đồng ý công nghệ giúp rảnh hơn vì kỳ vọng năng suất tăng theo công cụ và sự xao nhãng mạng xã hội khiến con người làm việc dài giờ và bận rộn hơn xưa.',
        introVi:
          'Paraphrase ý kiến công nghệ thế kỷ 21 giúp có thêm thời gian rảnh. Khẳng định lập trường không đồng ý vì áp lực làm việc 24/7 và bẫy tiêu tốn thời gian của smartphone.',
        body1: {
          pointVi: 'Đoạn 1: Tốc độ công cụ nhanh hơn kéo theo kỳ vọng khối lượng công việc nặng hơn và giờ làm kéo dài.',
          explainChain: {
            causeA: '(A) Khi email và laptop cho phép xử lý công việc nhanh, doanh nghiệp đặt chỉ tiêu sản lượng cao hơn.',
            mechanismB: '(B) Nhân viên bị buộc phải phản hồi tin nhắn ngay cả buổi tối và cuối tuần, làm mờ ranh giới công việc – gia đình.',
            outcomeC: '(C) Thời gian làm việc thực tế bị kéo dài và gây mệt mỏi tinh thần triền miên.',
          },
          exampleVi: 'Ví dụ: Nhiều nhân viên văn phòng mang laptop đi nghỉ mát để kịp trả lời email khẩn của khách hàng.',
          linkVi: 'Vì vậy, thời gian rảnh lẽ ra có được lại bị công việc lấn chiếm hoàn toàn.',
        },
        body2: {
          pointVi: 'Đoạn 2: Khoảng trống thời gian bị mạng xã hội và thuật toán giải trí nuốt chửng.',
          explainChain: {
            causeA: '(A) Các nền tảng video ngắn và thông báo mạng xã hội được thiết kế để giữ chân người dùng liên tục.',
            mechanismB: '(B) Những khoảng rảnh sau giờ làm bị tiêu tốn vào việc lướt màn hình vô thức thay vì nghỉ ngơi thật sự.',
            outcomeC: '(C) Con người cảm thấy thiếu thời gian hơn bao giờ hết và giảm thư giãn đích thực.',
          },
          exampleVi: 'Ví dụ: Nhiều người dự định nghỉ 15 phút buổi tối nhưng lại mất hai giờ lướt video trên điện thoại.',
          linkVi: 'Do đó, công nghệ không hề làm tăng thời gian rảnh thực chất.',
        },
        conclusionVi:
          'Tóm lại, tôi không đồng ý rằng công nghệ hiện đại giúp chúng ta rảnh rỗi hơn; ngược lại, nó làm tăng áp lực công việc và rút cạn sự nghỉ ngơi tinh thần.',
        templateFrames: {
          intro:
            'It is widely claimed that 21st-century technology has expanded people’s free time. I disagree with this view because modern connectivity extends working hours while digital platforms silently consume our spare moments.',
          body1:
            'First, faster tools have triggered rising workplace expectations rather than shorter hours. Because [Cause A], staff feel pressured to [Mechanism B], resulting in [Outcome C].',
          body2:
            'Second, leftover leisure moments are easily absorbed by digital distractions. When [Cause A], people habitually [Mechanism B], which leaves them with [Outcome C].',
          conclusion:
            'In conclusion, rather than liberating free time, contemporary technology has paradoxically made modern life feel busier and more exhausting.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Many people say modern technology gives us more free time. I disagree with this idea because smartphones make people work late and waste hours on social media.',
            body1:
              'First, fast internet often increases work pressure. Because [Cause A], workers have to [Mechanism B], leading to [Outcome C].',
            body2:
              'Second, phones and apps steal our relaxing time at home. When [Cause A], users quickly [Mechanism B], causing [Outcome C].',
            conclusion:
              'In conclusion, 21st-century technology actually makes people feel busier instead of giving them real free time.',
          },
          '6.0-6.5': {
            intro:
              'It is widely claimed that 21st-century technology has expanded people’s free time. I disagree with this view because modern connectivity extends working hours while digital platforms silently consume our spare moments.',
            body1:
              'First, faster tools have triggered rising workplace expectations rather than shorter hours. Because [Cause A], staff feel pressured to [Mechanism B], resulting in [Outcome C].',
            body2:
              'Second, leftover leisure moments are easily absorbed by digital distractions. When [Cause A], people habitually [Mechanism B], which leaves them with [Outcome C].',
            conclusion:
              'In conclusion, rather than liberating free time, contemporary technology has paradoxically made modern life feel busier and more exhausting.',
          },
          '7.0-7.5': {
            intro:
              'While 21st-century technology promises efficiency, I strongly disagree that it has generated greater leisure. On the contrary, hyper-connectivity stretches professional demands into private life while algorithmic feeds erode genuine rest.',
            body1:
              'Primarily, digital efficiency fuels escalating output quotas. Given [Cause A], employees routinely [Mechanism B], culminating in [Outcome C].',
            body2:
              'Compounding this strain, addictive interfaces monetize attention during evenings. Because [Cause A], individuals involuntarily [Mechanism B], forfeiting [Outcome C].',
            conclusion:
              'In conclusion, contemporary technology has paradoxically compressed genuine leisure rather than expanding it.',
          },
        },
        translationScaffolds: {
          '01': 'Nhiều người khẳng định công nghệ thế kỷ 21 đã mở rộng thời gian rảnh của con người. Tôi không đồng ý với quan điểm này vì sự kết nối hiện đại kéo dài giờ làm việc trong khi các nền tảng số âm thầm ngốn hết phút nghỉ ngơi.',
          '02': 'Thứ nhất, công cụ nhanh hơn kéo theo kỳ vọng công việc cao hơn chứ không rút ngắn giờ làm. Vì laptop và email cho phép liên lạc mọi lúc, nhân viên chịu áp lực phản hồi ngay cả buổi tối và cuối tuần, dẫn tới mệt mỏi tinh thần.',
          '03': 'Thứ hai, những khoảng rảnh ít ỏi dễ bị cuốn vào phiền nhiễu kỹ thuật số. Khi thông báo và video ngắn liên tục giữ chân người dùng, con người lướt màn hình vô thức thay vì thư giãn đích thực.',
          '04': 'Tóm lại, thay vì giải phóng thời gian rảnh, công nghệ đương đại nghịch lý thay lại khiến cuộc sống hiện đại bận rộn và kiệt sức hơn. Con người cần chủ động ngắt kết nối số để tìm lại sự nghỉ ngơi thực sự.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh chuẩn Band 6.5, bảo vệ quan điểm không đồng ý.',
        },
      },
    ],
    independentPromptEn:
      'Some people believe that modern technology makes people less social and increases loneliness. To what extent do you agree or disagree?',
    independentPromptVi:
      'Một số người tin rằng công nghệ hiện đại khiến con người ít giao tiếp xã hội và cô đơn hơn. Bạn đồng ý hay không đồng ý ở mức độ nào?',
  },
  {
    id: 't2-discuss-both',
    bandTier: '6.0-6.5',
    essayTypeKey: 'discuss_both',
    examSourceVi: 'Đề thi thật IELTS · Cuối 2025 (OnThiIELTS)',
    categoryVi: 'Giáo dục & Phương pháp xếp lớp',
    questionTypeVi: 'Discuss Both Views and Give Your Opinion',
    titleVi: 'Xếp lớp học sinh theo năng lực học thuật hay học chung đa trình độ',
    promptEn:
      'Some people think that schools should choose students according to their academic abilities, while others think it is better to have students of different abilities studying together. Discuss both views and state your own opinion.',
    promptVi:
      'Một số người cho rằng trường học nên phân lớp học sinh theo năng lực học thuật, trong khi người khác nghĩ học sinh có trình độ khác nhau nên học chung. Thảo luận cả hai quan điểm và nêu ý kiến của bạn.',
    keywords: ['academic abilities', 'different abilities', 'studying together', 'discuss both views'],
    pitfallsVi: [
      'Thiên vị quá mức một bên trong khi đề yêu cầu thảo luận cả 2 quan điểm.',
      'Quên phân tích tác động tâm lý (tự ti / gắn nhãn) của việc tách lớp theo điểm số.',
    ],
    backgroundKnowledgeVi: {
      title: 'Kiến thức nền: Phân lớp chọn (Ability Streaming) vs Lớp học hòa nhập',
      summary:
        'Phân lớp theo năng lực giúp giáo viên điều chỉnh tốc độ giảng phù hợp cho nhóm học giỏi và nhóm cần hỗ trợ thêm. Ngược lại, lớp học đa trình độ khuyến khích học sinh hỗ trợ nhau, giảm tâm lý kỳ thị và phản ánh đúng xã hội thực tế.',
      keyFacts: [
        'Tách lớp theo năng lực: dễ cá nhân hóa tốc độ giảng nhưng dễ gây tự ti cho lớp yếu.',
        'Học chung: nuôi dưỡng tinh thần hợp tác và bình đẳng nhưng đòi hỏi giáo viên khéo léo phân hóa bài tập.',
      ],
    },
    vocabList: [
      { id: 't2db-1', stt: 1, term: 'academic abilities', ipa: '/ˌæk.əˈdem.ɪk əˈbɪl.ə.tiz/', pos: 'n', meaningVi: 'năng lực học thuật', exampleEn: 'Students naturally possess different academic abilities.', exampleVi: 'Học sinh tự nhiên có những năng lực học thuật khác nhau.' },
      { id: 't2db-2', stt: 2, term: 'mixed-ability classes', ipa: '/mɪkst əˈbɪl.ə.ti ˈklɑː.sɪz/', pos: 'n', meaningVi: 'lớp học đa trình độ', exampleEn: 'Mixed-ability classes promote empathy and cooperation.', exampleVi: 'Lớp học đa trình độ thúc đẩy sự đồng cảm và hợp tác.' },
      { id: 't2db-3', stt: 3, term: 'teaching pace', ipa: '/ˈtiː.tʃɪŋ peɪs/', pos: 'n', meaningVi: 'tốc độ giảng dạy', exampleEn: 'Separating classes lets teachers adjust their teaching pace.', exampleVi: 'Tách lớp giúp giáo viên điều chỉnh tốc độ giảng dạy.' },
      { id: 't2db-4', stt: 4, term: 'gifted students', ipa: '/ˈɡɪf.tɪd ˈstjuː.dənts/', pos: 'n', meaningVi: 'học sinh năng khiếu / giỏi', exampleEn: 'Gifted students thrive when given challenging tasks.', exampleVi: 'Học sinh giỏi phát triển mạnh khi được giao bài thử thách.' },
      { id: 't2db-5', stt: 5, term: 'struggling learners', ipa: '/ˈstrʌɡ.lɪŋ ˈlɜː.nəz/', pos: 'n', meaningVi: 'học sinh tiếp thu chậm', exampleEn: 'Struggling learners need patient step-by-step guidance.', exampleVi: 'Học sinh tiếp thu chậm cần hướng dẫn từng bước kiên nhẫn.' },
      { id: 't2db-6', stt: 6, term: 'peer learning', ipa: '/pɪər ˈlɜː.nɪŋ/', pos: 'n', meaningVi: 'học hỏi lẫn nhau giữa bạn bè', exampleEn: 'Group projects encourage valuable peer learning.', exampleVi: 'Dự án nhóm khuyến khích việc học hỏi lẫn nhau hiệu quả.' },
      { id: 't2db-7', stt: 7, term: 'feel inferior', ipa: '/fiːl ɪnˈfɪə.ri.ər/', pos: 'phr', meaningVi: 'cảm thấy tự ti kém cỏi', exampleEn: 'Being placed in a lower group makes children feel inferior.', exampleVi: 'Bị xếp vào nhóm thấp khiến trẻ cảm thấy tự ti.' },
      { id: 't2db-8', stt: 8, term: 'social cohesion', ipa: '/ˈsəʊ.ʃəl kəʊˈhiː.ʒən/', pos: 'n', meaningVi: 'sự gắn kết xã hội', exampleEn: 'Inclusive classrooms strengthen school social cohesion.', exampleVi: 'Lớp học hòa nhập củng cố sự gắn kết xã hội trong trường.' },
      { id: 't2db-9', stt: 9, term: 'tailored instruction', ipa: '/ˈteɪ.ləd ɪnˈstrʌk.ʃən/', pos: 'n', meaningVi: 'hướng dẫn thiết kế riêng', exampleEn: 'Ability grouping enables tailored instruction for each tier.', exampleVi: 'Phân nhóm năng lực cho phép giảng dạy phù hợp từng bậc.' },
      { id: 't2db-10', stt: 10, term: 'lose motivation', ipa: '/luːz ˌməʊ.tɪˈveɪ.ʃən/', pos: 'phr', meaningVi: 'mất động lực học tập', exampleEn: 'Negative labels can cause teenagers to lose motivation.', exampleVi: 'Nhãn mác tiêu cực khiến thanh thiếu niên mất động lực.' },
      { id: 't2db-11', stt: 11, term: 'reach full potential', ipa: '/riːtʃ fʊl pəˈten.ʃəl/', pos: 'phr', meaningVi: 'phát huy hết tiềm năng', exampleEn: 'Advanced workshops help top learners reach full potential.', exampleVi: 'Lớp nâng cao giúp học sinh giỏi phát huy hết tiềm năng.' },
      { id: 't2db-12', stt: 12, term: 'diverse backgrounds', ipa: '/daɪˈvɜːs ˈbæk.ɡraʊndz/', pos: 'n', meaningVi: 'nền tảng đa dạng', exampleEn: 'Working with peers from diverse backgrounds builds tolerance.', exampleVi: 'Học cùng bạn có nền tảng đa dạng rèn sự bao dung.' },
      { id: 't2db-13', stt: 13, term: 'hold back', ipa: '/həʊld bæk/', pos: 'phrasal v', meaningVi: 'kìm hãm lại', exampleEn: 'Slow progress may hold back high-achieving pupils.', exampleVi: 'Tiến độ chậm có thể kìm hãm học sinh xuất sắc.' },
      { id: 't2db-14', stt: 14, term: 'boost self-esteem', ipa: '/buːst ˌself.ɪˈstiːm/', pos: 'phr', meaningVi: 'nâng cao sự tự tin', exampleEn: 'Supportive classmates help boost self-esteem in shy kids.', exampleVi: 'Bạn học thân thiện giúp tăng tự tin cho trẻ rụt rè.' },
      { id: 't2db-15', stt: 15, term: 'inclusive environment', ipa: '/ɪnˈkluː.sɪv ɪnˈvaɪ.rən.mənt/', pos: 'n', meaningVi: 'môi trường hòa nhập', exampleEn: 'Every child deserves an encouraging, inclusive environment.', exampleVi: 'Mọi đứa trẻ xứng đáng có môi trường hòa nhập tích cực.' },
      { id: 't2db-16', stt: 16, term: 'fair opportunity', ipa: '/feər ˌɒp.əˈtjuː.nə.ti/', pos: 'n', meaningVi: 'cơ hội công bằng', exampleEn: 'Shared classrooms guarantee a fair opportunity for growth.', exampleVi: 'Lớp học chung đảm bảo cơ hội công bằng để tiến bộ.' },
      { id: 't2db-17', stt: 17, term: 'mutual respect', ipa: '/ˈmjuː.tʃu.əl rɪˈspekt/', pos: 'n', meaningVi: 'sự tôn trọng lẫn nhau', exampleEn: 'Mixed classrooms cultivate mutual respect early in life.', exampleVi: 'Lớp học đa trình độ nuôi dưỡng sự tôn trọng lẫn nhau.' },
      { id: 't2db-18', stt: 18, term: 'academic pressure', ipa: '/ˌæk.əˈdem.ɪk ˈpreʃ.ər/', pos: 'n', meaningVi: 'áp lực học tập', exampleEn: 'Intense competition creates unhealthy academic pressure.', exampleVi: 'Cạnh tranh gay gắt tạo áp lực học tập không lành mạnh.' },
      { id: 't2db-19', stt: 19, term: 'selective schools', ipa: '/sɪˈlek.tɪv skuːlz/', pos: 'n', meaningVi: 'trường chuyên / lớp chọn', exampleEn: 'Selective schools focus heavily on exam scores.', exampleVi: 'Trường chọn tập trung rất mạnh vào điểm thi.' },
      { id: 't2db-20', stt: 20, term: 'cooperative spirit', ipa: '/kəʊˈɒp.ər.ə.tɪv ˈspɪr.ɪt/', pos: 'n', meaningVi: 'tinh thần hợp tác', exampleEn: 'Mixed groups nurture a lifelong cooperative spirit.', exampleVi: 'Nhóm học chung nuôi dưỡng tinh thần hợp tác suốt đời.' },
    ],
    approaches: [
      {
        id: 't2db-mixed',
        titleVi: 'Hướng chuẩn: Thảo luận 2 chiều & Ủng hộ lớp học chung đa trình độ',
        stanceEn: 'Although ability grouping allows tailored instruction, I believe mixed-ability classes are preferable because they avoid stigma and foster peer learning.',
        stanceVi: 'Dù tách lớp giúp giảng đúng tốc độ, tôi tin lớp học chung tốt hơn vì tránh tâm lý tự ti và thúc đẩy bạn bè hỗ trợ nhau.',
        introVi: 'Nêu tranh luận về phân lớp theo năng lực hay học chung. Bày tỏ quan điểm cá nhân nghiêng về học chung kết hợp hỗ trợ linh hoạt.',
        body1: {
          pointVi: 'Quan điểm 1: Lợi ích sư phạm của việc xếp lớp theo trình độ.',
          explainChain: {
            causeA: '(A) Học sinh có năng lực tương đồng tiếp thu cùng tốc độ.',
            mechanismB: '(B) Giáo viên dễ thiết kế bài giảng nâng cao cho nhóm giỏi hoặc giảng chậm chắc cho nhóm yếu mà không bên nào bị kìm hãm.',
            outcomeC: '(C) Hiệu quả truyền đạt kiến thức và điểm số thi cử có thể tăng nhanh hơn.',
          },
          exampleVi: 'Ví dụ: Trong lớp toán nâng cao, học sinh giải quyết bài khó nhanh mà không phải chờ cả lớp.',
          linkVi: 'Vì vậy, phân lớp theo năng lực có điểm hợp lý về mặt tốc độ dạy.',
        },
        body2: {
          pointVi: 'Quan điểm 2 & Ý kiến cá nhân: Lớp học đa trình độ bảo vệ tâm lý và rèn kỹ năng xã hội.',
          explainChain: {
            causeA: '(A) Việc bị gắn nhãn vào lớp yếu khiến trẻ cảm thấy tự ti và mất động lực.',
            mechanismB: '(B) Ngược lại, trong lớp học chung, học sinh khá giúp đỡ bạn qua hoạt động nhóm và rèn sự tôn trọng lẫn nhau.',
            outcomeC: '(C) Tạo môi trường hòa nhập, củng cố tự tin và tinh thần hợp tác thực tế.',
          },
          exampleVi: 'Ví dụ: Khi làm dự án nhóm chung, học sinh yếu tiến bộ nhờ bạn giải thích lại bài bằng ngôn ngữ gần gũi.',
          linkVi: 'Bởi thế, tôi tin học chung đa trình độ mang lại giá trị giáo dục toàn diện hơn.',
        },
        conclusionVi: 'Tóm lại, dù tách lớp thuận tiện cho tốc độ giảng, lớp học chung vẫn vượt trội nhờ bảo vệ tâm lý tự tin và tinh thần hợp tác.',
        templateFrames: {
          intro: 'Whether schools should group students by academic ability or teach mixed-ability classes remains widely debated. Although ability streaming simplifies lesson pacing, I believe studying together is far better for students’ confidence and social growth.',
          body1: 'Supporters of grouping by ability highlight instructional efficiency. When pupils share similar speeds, teachers can [Mechanism B], helping gifted learners [Outcome C].',
          body2: 'Nevertheless, mixed-ability classes protect emotional well-being and promote peer learning. Separating weaker students often makes them [Cause A], whereas collaborative classes allow peers to [Mechanism B], fostering [Outcome C].',
          conclusion: 'In conclusion, while ability grouping aids exam pacing, inclusive classrooms nurture fairer opportunities and stronger social skills.',
        },
        bandTemplates: {
          '6.0-6.5': {
            intro: 'Whether schools should group students by academic ability or teach mixed-ability classes remains widely debated. Although ability streaming simplifies lesson pacing, I believe studying together is far better for students’ confidence and social growth.',
            body1: 'Supporters of grouping by ability highlight instructional efficiency. When pupils share similar speeds, teachers can [Mechanism B], helping gifted learners [Outcome C].',
            body2: 'Nevertheless, mixed-ability classes protect emotional well-being and promote peer learning. Separating weaker students often makes them [Cause A], whereas collaborative classes allow peers to [Mechanism B], fostering [Outcome C].',
            conclusion: 'In conclusion, while ability grouping aids exam pacing, inclusive classrooms nurture fairer opportunities and stronger social skills.',
          },
          '7.0-7.5': {
            intro: 'Educators hold diverging views on whether pupils ought to be streamed by academic aptitude or educated in mixed-ability cohorts. While selective grouping facilitates tailored instruction, I maintain that inclusive classrooms yield superior holistic outcomes.',
            body1: 'Advocates of streaming rightly emphasize pedagogical pace. By clustering comparable learners, instructors [Mechanism B], thereby preventing [Outcome C].',
            body2: 'Even so, segregating students risks entrenching stigma. Because lower-tier pupils frequently [Cause A], inclusive settings instead cultivate [Mechanism B], strengthening [Outcome C].',
            conclusion: 'In conclusion, mixed-ability education remains preferable because it prioritizes mutual respect and psychological confidence over narrow test efficiency.',
          },
        },
        translationScaffolds: {
          '01': 'Việc trường học nên phân lớp theo năng lực học thuật hay cho học sinh học chung vẫn gây nhiều tranh luận. Dù tách lớp giúp dễ điều chỉnh tốc độ dạy, tôi tin học chung đa trình độ tốt hơn cho sự tự tin và phát triển xã hội.',
          '02': 'Những người ủng hộ xếp lớp theo trình độ nhấn mạnh hiệu quả giảng dạy. Khi học sinh có tốc độ tương đồng, giáo viên có thể thiết kế bài học phù hợp từng nhóm mà không kìm hãm học sinh giỏi, giúp phát huy tiềm năng và nâng cao kết quả thi.',
          '03': 'Tuy nhiên, lớp học đa trình độ bảo vệ tâm lý và thúc đẩy học hỏi lẫn nhau. Việc tách nhóm yếu dễ khiến trẻ cảm thấy tự ti và mất động lực, trong khi học chung giúp bạn bè hỗ trợ nhau qua thảo luận nhóm, nuôi dưỡng sự tôn trọng và tinh thần hợp tác.',
          '04': 'Tóm lại, dù phân nhóm giúp thuận tiện tốc độ giảng, lớp học hòa nhập vẫn mang lại cơ hội công bằng và kỹ năng xã hội vững vàng hơn. Nhà trường có thể kết hợp hỗ trợ phụ đạo cá nhân hóa trong lớp học đa trình độ để không học sinh nào bị bỏ lại phía sau.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh chuẩn Band 6.5, trình bày rõ hai luồng quan điểm và lập trường cá nhân.',
        },
      },
      {
        id: 't2db-streaming',
        titleVi: 'Hướng 2: Thảo luận 2 chiều & Ủng hộ phân lớp theo năng lực (Để dạy đúng trình độ từng nhóm)',
        stanceEn:
          'While mixed classes encourage mutual empathy, I believe grouping students by academic ability is more effective because teachers can tailor instruction to help both gifted and struggling learners progress.',
        stanceVi:
          'Dù lớp chung giúp tăng đồng cảm, tôi tin xếp lớp theo năng lực hiệu quả hơn vì giáo viên điều chỉnh tốc độ dạy sát trình độ, giúp cả học sinh giỏi lẫn yếu tiến bộ tối đa.',
        introVi:
          'Nêu tranh luận xếp lớp theo năng lực hay học chung đa trình độ. Thảo luận cả 2 chiều và nêu quan điểm ủng hộ xếp lớp theo năng lực kèm chuyển lớp linh hoạt.',
        body1: {
          pointVi: 'Quan điểm 1 (Lớp chung): Học chung giúp hòa nhập xã hội và bạn khá kèm bạn yếu.',
          explainChain: {
            causeA: '(A) Học sinh nhiều trình độ cùng chia sẻ một phòng học và dự án nhóm.',
            mechanismB: '(B) Học sinh tiếp thu chậm tránh cảm giác tự ti bị tách biệt và học hỏi cách làm bài từ bạn giỏi.',
            outcomeC: '(C) Góp phần nuôi dưỡng tinh thần hợp tác và sự gắn kết xã hội.',
          },
          exampleVi: 'Ví dụ: Trong giờ thảo luận nhóm, học sinh khác năng lực có thể bổ trợ ý tưởng cho nhau.',
          linkVi: 'Tuy vậy, sự chênh lệch quá lớn về tốc độ tiếp thu gây khó khăn cho giảng dạy trên lớp.',
        },
        body2: {
          pointVi: 'Quan điểm 2 & Ủng hộ (Phân lớp): Giảng đúng tốc độ giúp tối ưu tiềm năng cho mọi nhóm.',
          explainChain: {
            causeA: '(A) Trong một lớp quá chênh lệch trình độ, giáo viên buộc phải dạy ở mức trung bình.',
            mechanismB: '(B) Học sinh năng khiếu bị kìm hãm vì bài quá dễ trong khi học sinh yếu không theo kịp nên dễ nản chí; ngược lại phân nhóm cho phép giảng dạy phù hợp từng bậc.',
            outcomeC: '(C) Học sinh giỏi phát huy hết tiềm năng còn nhóm yếu được giảng kỹ từng bước để lấy lại tự tin.',
          },
          exampleVi: 'Ví dụ: Lớp toán phân theo trình độ cho phép nhóm cần phụ đạo luyện kỹ nền tảng trước khi học phần nâng cao.',
          linkVi: 'Vì thế, phân lớp theo năng lực mang lại hiệu quả học tập cao hơn hẳn.',
        },
        conclusionVi:
          'Tóm lại, dù lớp chung có giá trị hòa nhập, phân nhóm theo năng lực học thuật giúp giáo viên giảng dạy hiệu quả nhất cho từng học sinh.',
        templateFrames: {
          intro:
            'Whether students should be streamed by academic ability or placed in mixed-ability classes sparks ongoing debate. Although mixed classes promote social harmony, I believe ability grouping is preferable because it allows tailored instruction for every learner.',
          body1:
            'On the one hand, inclusive classrooms carry clear social benefits. When [Cause A], struggling students avoid [Mechanism B] and strengthen [Outcome C].',
          body2:
            'On the other hand, separating classes by ability maximizes academic progress. Because [Cause A], ability grouping prevents high achievers from being held back while ensuring weaker pupils receive [Mechanism B], helping everyone reach [Outcome C].',
          conclusion:
            'In conclusion, while social cohesion matters, grouping students by academic ability delivers far stronger educational outcomes.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Some people think schools should group students by ability, while others prefer mixed classes. Even though mixed classes build friendship, I believe ability grouping is better because teachers can teach at the right speed.',
            body1:
              'On the one hand, mixed classes help students learn together. When [Cause A], weaker pupils avoid [Mechanism B] and build [Outcome C].',
            body2:
              'On the other hand, grouping by ability helps every student learn faster. Because [Cause A], teachers can give [Mechanism B], helping students achieve [Outcome C].',
            conclusion:
              'In conclusion, putting students with similar ability in the same class is better for academic success.',
          },
          '6.0-6.5': {
            intro:
              'Whether students should be streamed by academic ability or placed in mixed-ability classes sparks ongoing debate. Although mixed classes promote social harmony, I believe ability grouping is preferable because it allows tailored instruction for every learner.',
            body1:
              'On the one hand, inclusive classrooms carry clear social benefits. When [Cause A], struggling students avoid [Mechanism B] and strengthen [Outcome C].',
            body2:
              'On the other hand, separating classes by ability maximizes academic progress. Because [Cause A], ability grouping prevents high achievers from being held back while ensuring weaker pupils receive [Mechanism B], helping everyone reach [Outcome C].',
            conclusion:
              'In conclusion, while social cohesion matters, grouping students by academic ability delivers far stronger educational outcomes.',
          },
          '7.0-7.5': {
            intro:
              'Schools continue to debate whether academic streaming outperforms mixed-ability classrooms. While inclusive cohorts cultivate social cohesion, I contend that grouping learners by aptitude enables tailored pedagogy that benefits both gifted and struggling pupils.',
            body1:
              'Advocates of mixed classes rightly highlight emotional inclusion. By [Cause A], schools mitigate [Mechanism B] and nurture [Outcome C].',
            body2:
              'Nevertheless, mismatched pacing compromises instructional quality. Because [Cause A], streamed tiers deliver [Mechanism B], empowering each student to achieve [Outcome C].',
            conclusion:
              'In conclusion, flexible ability grouping remains the most effective structure for maximizing academic potential.',
          },
        },
        translationScaffolds: {
          '01': 'Việc trường học nên phân lớp theo năng lực học thuật hay cho học sinh học chung đa trình độ gây nhiều tranh luận. Dù lớp chung thúc đẩy sự hòa nhập xã hội, tôi tin phân nhóm theo năng lực tốt hơn vì cho phép giảng dạy phù hợp cho từng học sinh.',
          '02': 'Một mặt, lớp học hòa nhập mang lại lợi ích xã hội rõ rệt. Khi học sinh nhiều trình độ học chung, các em tiếp thu chậm tránh cảm giác tự ti và tăng cường sự gắn kết bạn bè.',
          '03': 'Mặt khác, tách lớp theo năng lực giúp tối đa hóa tiến bộ học tập. Vì dạy chung dễ làm học sinh giỏi bị kìm hãm còn học sinh yếu mất động lực, phân nhóm giúp giáo viên điều chỉnh tốc độ giảng sát trình độ để mọi em phát huy hết tiềm năng.',
          '04': 'Tóm lại, dù gắn kết xã hội rất quan trọng, xếp lớp theo năng lực học thuật mang lại kết quả giáo dục vượt trội hơn. Nhà trường chỉ cần giữ các hoạt động thể thao và nghệ thuật chung để học sinh vẫn giao lưu đa dạng.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh chuẩn Band 6.5, trình bày rõ hai chiều và bảo vệ hướng phân lớp theo năng lực.',
        },
      },
      {
        id: 't2db-hybrid-subjects',
        titleVi: 'Hướng 3: Mô hình Kết hợp (Học chung các môn xã hội/kỹ năng, chỉ tách nhóm ở môn lõi như Toán/Ngoại ngữ)',
        stanceEn:
          'Because both ability streaming and mixed classrooms have distinct merits, schools should adopt a balanced hybrid model: streaming core subjects like mathematics while keeping arts and humanities mixed.',
        stanceVi:
          'Vì cả hai cách đều có ưu điểm riêng, trường học nên kết hợp linh hoạt: tách nhóm ở các môn lõi có tính phân tầng cao như Toán/Ngoại ngữ nhưng giữ học chung ở các môn xã hội và nghệ thuật.',
        introVi:
          'Nêu tranh luận phân lớp theo năng lực hay học chung. Đề xuất giải pháp dung hòa: kết hợp học chung ở môn kỹ năng/xã hội và phân nhóm linh hoạt ở môn học thuật lõi.',
        body1: {
          pointVi: 'Đoạn 1: Lý do cần phân nhóm cho các môn đòi hỏi nền tảng kế tiếp như Toán và Ngoại ngữ.',
          explainChain: {
            causeA: '(A) Toán học và ngoại ngữ đòi hỏi học sinh nắm chắc từng bậc kiến thức trước khi lên mức khó hơn.',
            mechanismB: '(B) Tách nhóm theo trình độ ở các môn này giúp giáo viên dạy đúng tốc độ và hỗ trợ kịp thời người học yếu.',
            outcomeC: '(C) Tránh tình trạng học sinh giỏi chán nản còn học sinh yếu bị hổng kiến thức.',
          },
          exampleVi: 'Ví dụ: Xếp lớp tiếng Anh theo trình độ đầu vào giúp học sinh tự tin thực hành nói cùng bạn ngang sức.',
          linkVi: 'Bởi thế, phân nhóm môn lõi giải quyết bài toán tốc độ giảng.',
        },
        body2: {
          pointVi: 'Đoạn 2: Lý do nên giữ lớp đa trình độ ở các môn xã hội, thể chất và dự án nhóm.',
          explainChain: {
            causeA: '(A) Các môn lịch sử, giáo dục công dân và nghệ thuật đề cao góc nhìn đa dạng và kỹ năng sống.',
            mechanismB: '(B) Học chung giúp học sinh từ mọi nền tảng giao lưu, học hỏi lẫn nhau và xóa bỏ tâm lý phân biệt lớp chọn – lớp thường.',
            outcomeC: '(C) Tạo môi trường hòa nhập giàu tính tôn trọng lẫn nhau và tinh thần hợp tác.',
          },
          exampleVi: 'Ví dụ: Trong dự án lịch sử hoặc hoạt động ngoại khóa, mọi học sinh đều có thế mạnh riêng để đóng góp.',
          linkVi: 'Do đó, kết hợp hai mô hình giúp tận dụng ưu điểm của cả hai phía.',
        },
        conclusionVi:
          'Tóm lại, thay vì áp dụng cứng nhắc một cách xếp lớp, mô hình kết hợp theo từng môn học là lựa chọn toàn diện và công bằng nhất.',
        templateFrames: {
          intro:
            'Educators often disagree on whether to separate students by academic ability or educate mixed-ability groups together. Since both methods bring valuable benefits, I believe schools should combine them depending on the subject.',
          body1:
            'On the one hand, ability grouping works well for cumulative subjects such as mathematics and languages. Because [Cause A], tailored groups let teachers [Mechanism B], preventing [Outcome C].',
          body2:
            'On the other hand, mixed-ability classes remain essential for humanities, arts, and group projects. When [Cause A], diverse peers learn to [Mechanism B], fostering [Outcome C].',
          conclusion:
            'In conclusion, streaming core academic subjects while keeping other lessons mixed achieves the best balance between academic excellence and social inclusion.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Schools sometimes separate students by ability, while other schools mix all levels together. Since both ideas have good points, I think schools should mix classes for some subjects and group by level for others.',
            body1:
              'On the one hand, grouping by level helps in maths and English. Because [Cause A], teachers can [Mechanism B], helping avoid [Outcome C].',
            body2:
              'On the other hand, mixed classes are great for art, sport, and history. When [Cause A], classmates learn to [Mechanism B] and build [Outcome C].',
            conclusion:
              'In conclusion, combining both methods gives students strong grades and good friendships.',
          },
          '6.0-6.5': {
            intro:
              'Educators often disagree on whether to separate students by academic ability or educate mixed-ability groups together. Since both methods bring valuable benefits, I believe schools should combine them depending on the subject.',
            body1:
              'On the one hand, ability grouping works well for cumulative subjects such as mathematics and languages. Because [Cause A], tailored groups let teachers [Mechanism B], preventing [Outcome C].',
            body2:
              'On the other hand, mixed-ability classes remain essential for humanities, arts, and group projects. When [Cause A], diverse peers learn to [Mechanism B], fostering [Outcome C].',
            conclusion:
              'In conclusion, streaming core academic subjects while keeping other lessons mixed achieves the best balance between academic excellence and social inclusion.',
          },
          '7.0-7.5': {
            intro:
              'Whether pupils ought to be streamed by academic aptitude or taught in mixed cohorts need not be an all-or-nothing choice. I contend that combining ability grouping in sequential subjects with mixed-ability learning in collaborative courses yields optimal outcomes.',
            body1:
              'For cumulative disciplines like mathematics, calibrated grouping is highly effective. Given [Cause A], instructors deliver [Mechanism B], eliminating [Outcome C].',
            body2:
              'Conversely, mixed classrooms excel in fostering civic empathy across humanities and projects. Where [Cause A], pupils practice [Mechanism B], cultivating [Outcome C].',
            conclusion:
              'In conclusion, a hybrid subject-based approach captures academic efficiency without sacrificing an inclusive school culture.',
          },
        },
        translationScaffolds: {
          '01': 'Các nhà giáo dục thường bất đồng về việc tách học sinh theo năng lực học thuật hay dạy chung nhóm đa trình độ. Vì cả hai phương pháp đều mang lại lợi ích giá trị, tôi tin nhà trường nên kết hợp linh hoạt tùy theo từng môn học.',
          '02': 'Một mặt, phân nhóm theo năng lực phát huy hiệu quả ở các môn có tính tích lũy như toán và ngoại ngữ. Vì học sinh cần nắm chắc từng bậc kiến thức, nhóm phù hợp trình độ giúp giáo viên dạy đúng tốc độ và tránh để em giỏi chán hay em yếu hổng bài.',
          '03': 'Mặt khác, lớp học đa trình độ vẫn thiết yếu cho các môn xã hội, nghệ thuật và dự án nhóm. Khi các môn này đề cao góc nhìn đa dạng, bạn học từ nhiều nền tảng hỗ trợ nhau, nuôi dưỡng sự tôn trọng lẫn nhau và môi trường hòa nhập.',
          '04': 'Tóm lại, phân nhóm ở các môn lõi kết hợp học chung ở các môn khác tạo ra sự cân bằng tốt nhất giữa thành tích học thuật và hòa nhập xã hội. Cách làm linh hoạt này vừa giúp từng học sinh tiến bộ vừa giữ tinh thần đoàn kết trong trường.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh chuẩn Band 6.5, trình bày rõ cách kết hợp hai mô hình.',
        },
      },
    ],
    independentPromptEn:
      'Some people think schools should focus only on academic subjects, while others believe practical life skills are equally important. Discuss both views and give your opinion.',
    independentPromptVi:
      'Một số người cho rằng trường học chỉ nên tập trung vào môn học thuật, trong khi người khác tin kỹ năng sống cũng quan trọng tương đương. Thảo luận cả hai quan điểm và nêu ý kiến của bạn.',
  },
  {
    id: 't2-adv-disadv',
    bandTier: '6.0-6.5',
    essayTypeKey: 'adv_disadv',
    examSourceVi: 'Đề thi thật IELTS tại châu Âu / Canada (IELTS-Blog · 2024–2025)',
    categoryVi: 'Du học & Hội nhập quốc tế',
    questionTypeVi: 'Advantages Outweigh Disadvantages',
    titleVi: 'Sinh viên quyết định ra nước ngoài học bậc đại học',
    promptEn:
      'Today, more and more students are deciding to move to a different country for higher studies. Do you think that the benefits of this outweigh the problems?',
    promptVi:
      'Ngày nay, ngày càng có nhiều sinh viên quyết định chuyển sang quốc gia khác để học đại học. Bạn nghĩ lợi ích của việc này có vượt trội hơn các vấn đề phát sinh không?',
    keywords: ['students', 'different country', 'higher studies', 'benefits outweigh problems'],
    pitfallsVi: [
      'Chỉ liệt kê chung "học tiếng Anh tốt" mà không giải thích giá trị bằng cấp và tư duy toàn cầu.',
      'Quên phân tích vấn đề sốc văn hóa và chi phí học phí đắt đỏ.',
    ],
    backgroundKnowledgeVi: {
      title: 'Kiến thức nền: Du học đại học & Kinh nghiệm đa văn hóa',
      summary:
        'Sinh viên quốc tế tiếp cận chương trình đào tạo tiên tiến, mạng lưới bạn bè đa quốc gia và khả năng ngoại ngữ thành thạo. Dù phải đối mặt rào cản ngôn ngữ, sốc văn hóa và học phí cao, giá trị sự nghiệp lâu dài thường vượt trội.',
      keyFacts: [
        'Vấn đề (Problems): chi phí sinh hoạt – học phí cao, sốc văn hóa và nỗi cô đơn xa gia đình.',
        'Lợi ích vượt trội: bằng cấp chuẩn quốc tế, thành thạo ngoại ngữ và khả năng thích ứng toàn cầu.',
      ],
    },
    vocabList: [
      { id: 't2av-1', stt: 1, term: 'higher education', ipa: '/ˌhaɪ.ər edʒ.ʊˈkeɪ.ʃən/', pos: 'n', meaningVi: 'giáo dục bậc đại học', exampleEn: 'Many young people pursue higher education abroad.', exampleVi: 'Nhiều bạn trẻ theo đuổi giáo dục đại học ở nước ngoài.' },
      { id: 't2av-2', stt: 2, term: 'culture shock', ipa: '/ˈkʌl.tʃər ʃɒk/', pos: 'n', meaningVi: 'sốc văn hóa', exampleEn: 'Overseas students may experience mild culture shock initially.', exampleVi: 'Du học sinh ban đầu có thể trải qua sốc văn hóa nhẹ.' },
      { id: 't2av-3', stt: 3, term: 'language barrier', ipa: '/ˈlæŋ.ɡwɪdʒ ˈbær.i.ər/', pos: 'n', meaningVi: 'rào cản ngôn ngữ', exampleEn: 'A language barrier makes early lectures harder to follow.', exampleVi: 'Rào cản ngôn ngữ khiến các bài giảng đầu khó theo dõi hơn.' },
      { id: 't2av-4', stt: 4, term: 'tuition fees', ipa: '/tjuːˈɪʃ.ən fiːz/', pos: 'n', meaningVi: 'học phí', exampleEn: 'International tuition fees often burden middle-income parents.', exampleVi: 'Học phí quốc tế thường gây gánh nặng cho phụ huynh trung lưu.' },
      { id: 't2av-5', stt: 5, term: 'global perspective', ipa: '/ˈɡləʊ.bəl pəˈspek.tɪv/', pos: 'n', meaningVi: 'góc nhìn toàn cầu', exampleEn: 'Living abroad builds a broader global perspective.', exampleVi: 'Sống ở nước ngoài giúp xây dựng góc nhìn toàn cầu rộng mở.' },
      { id: 't2av-6', stt: 6, term: 'career prospects', ipa: '/kəˈrɪər ˈprɒs.pekts/', pos: 'n', meaningVi: 'triển vọng nghề nghiệp', exampleEn: 'Foreign degrees strongly boost graduates’ career prospects.', exampleVi: 'Bằng cấp quốc tế nâng cao mạnh mẽ triển vọng nghề nghiệp.' },
      { id: 't2av-7', stt: 7, term: 'language proficiency', ipa: '/ˈlæŋ.ɡwɪdʒ prəˈfɪʃ.ən.si/', pos: 'n', meaningVi: 'sự thành thạo ngoại ngữ', exampleEn: 'Daily immersion accelerates real language proficiency.', exampleVi: 'Môi trường bản xứ đẩy nhanh sự thành thạo ngôn ngữ thực tế.' },
      { id: 't2av-8', stt: 8, term: 'academic standards', ipa: '/ˌæk.əˈdem.ɪk ˈstæn.dədz/', pos: 'n', meaningVi: 'chuẩn mực học thuật', exampleEn: 'Leading universities maintain rigorous academic standards.', exampleVi: 'Các đại học hàng đầu duy trì chuẩn mực học thuật nghiêm ngặt.' },
      { id: 't2av-9', stt: 9, term: 'adaptability', ipa: '/əˌdæp.təˈbɪl.ə.ti/', pos: 'n', meaningVi: 'khả năng thích ứng', exampleEn: 'Employers value graduates with proven cultural adaptability.', exampleVi: 'Nhà tuyển dụng đánh giá cao ứng viên có khả năng thích ứng.' },
      { id: 't2av-10', stt: 10, term: 'financial sacrifice', ipa: '/faɪˈnæn.ʃəl ˈsæk.rɪ.faɪs/', pos: 'n', meaningVi: 'sự hy sinh tài chính', exampleEn: 'Studying overseas requires major financial sacrifice.', exampleVi: 'Du học đòi hỏi sự hy sinh tài chính đáng kể.' },
      { id: 't2av-11', stt: 11, term: 'cultural immersion', ipa: '/ˈkʌl.tʃər.əl ɪˈmɜː.ʃən/', pos: 'n', meaningVi: 'hòa mình vào văn hóa', exampleEn: 'Cultural immersion fosters open-mindedness and empathy.', exampleVi: 'Hòa mình văn hóa nuôi dưỡng tư duy cởi mở và đồng cảm.' },
      { id: 't2av-12', stt: 12, term: 'research facilities', ipa: '/rɪˈsɜːtʃ fəˈsɪl.ə.tiz/', pos: 'n', meaningVi: 'cơ sở vật chất nghiên cứu', exampleEn: 'Top campuses provide modern labs and research facilities.', exampleVi: 'Các trường lớn trang bị phòng thí nghiệm và cơ sở nghiên cứu hiện đại.' },
      { id: 't2av-13', stt: 13, term: 'social isolation', ipa: '/ˈsəʊ.ʃəl ˌaɪ.səˈleɪ.ʃən/', pos: 'n', meaningVi: 'sự cô lập xã hội', exampleEn: 'Newcomers may face social isolation without local friends.', exampleVi: 'Người mới sang có thể gặp cô lập xã hội khi chưa có bạn bản xứ.' },
      { id: 't2av-14', stt: 14, term: 'competitive edge', ipa: '/kəmˈpet.ɪ.tɪv edʒ/', pos: 'n', meaningVi: 'lợi thế cạnh tranh', exampleEn: 'Multilingualism gives job seekers a competitive edge.', exampleVi: 'Khả năng đa ngôn ngữ mang lại lợi thế cạnh tranh khi xin việc.' },
      { id: 't2av-15', stt: 15, term: 'cross-cultural communication', ipa: '/krɒs ˈkʌl.tʃər.əl kəˌmjuː.nɪˈkeɪ.ʃən/', pos: 'n', meaningVi: 'giao tiếp liên văn hóa', exampleEn: 'Teamwork abroad strengthens cross-cultural communication.', exampleVi: 'Làm nhóm ở nước ngoài tăng cường giao tiếp liên văn hóa.' },
      { id: 't2av-16', stt: 16, term: 'scholarship opportunities', ipa: '/ˈskɒl.ə.ʃɪp ˌɒp.əˈtjuː.nə.tiz/', pos: 'n', meaningVi: 'cơ hội học bổng', exampleEn: 'Scholarship opportunities help lower overseas study costs.', exampleVi: 'Các suất học bổng giúp giảm chi phí du học.' },
      { id: 't2av-17', stt: 17, term: 'self-reliance', ipa: '/ˌself.rɪˈlaɪ.əns/', pos: 'n', meaningVi: 'tính tự chủ, tự lực', exampleEn: 'Overcoming foreign challenges builds deep self-reliance.', exampleVi: 'Vượt qua thử thách nơi xứ người rèn tính tự lực sâu sắc.' },
      { id: 't2av-18', stt: 18, term: 'long-term investment', ipa: '/lɒŋ tɜːm ɪnˈvest.mənt/', pos: 'n', meaningVi: 'khoản đầu tư dài hạn', exampleEn: 'Overseas education acts as a valuable long-term investment.', exampleVi: 'Du học đóng vai trò khoản đầu tư dài hạn giá trị.' },
      { id: 't2av-19', stt: 19, term: 'multinational companies', ipa: '/ˌmʌl.tiˈnæʃ.ən.əl ˈkʌm.pə.niz/', pos: 'n', meaningVi: 'các tập đoàn đa quốc gia', exampleEn: 'Multinational companies actively recruit international alumni.', exampleVi: 'Các tập đoàn đa quốc gia tích cực tuyển cựu du học sinh.' },
      { id: 't2av-20', stt: 20, term: 'far outweigh', ipa: '/fɑːr ˌaʊtˈweɪ/', pos: 'phr', meaningVi: 'vượt trội hơn hẳn', exampleEn: 'Career and personal gains far outweigh initial difficulties.', exampleVi: 'Lợi ích sự nghiệp và bản thân vượt trội hơn hẳn khó khăn ban đầu.' },
    ],
    approaches: [
      {
        id: 't2av-benefits',
        titleVi: 'Hướng chuẩn: Lợi ích vượt trội hơn vấn đề (Benefits Outweigh)',
        stanceEn: 'Although studying abroad entails high tuition costs and culture shock, I believe the long-term career and personal benefits far outweigh these problems.',
        stanceVi: 'Dù du học đòi hỏi học phí cao và có sốc văn hóa, tôi tin lợi ích sự nghiệp và trưởng thành dài hạn vượt trội hơn hẳn.',
        introVi: 'Giới thiệu xu hướng sinh viên đi du học ngày càng phổ biến. Khẳng định rõ lợi ích vượt trội hơn vấn đề phát sinh.',
        body1: {
          pointVi: 'Đoạn 1 (Problems): Áp lực học phí cao, rào cản ngôn ngữ và sốc văn hóa.',
          explainChain: {
            causeA: '(A) Sinh viên quốc tế phải chi trả học phí và sinh hoạt phí đắt đỏ bằng ngoại tệ.',
            mechanismB: '(B) Đồng thời, rào cản ngôn ngữ và khác biệt phong tục dễ gây sốc văn hóa hoặc cô đơn trong học kỳ đầu.',
            outcomeC: '(C) Gây áp lực tài chính cho gia đình và căng thẳng tâm lý cho người học.',
          },
          exampleVi: 'Ví dụ: Nhiều sinh viên châu Á mất vài tháng đầu mới quen nhịp thảo luận nhanh trên lớp ở phương Tây.',
          linkVi: 'Tuy nhiên, những trở ngại này thường giảm dần khi học sinh hòa nhập và săn học bổng.',
        },
        body2: {
          pointVi: 'Đoạn 2 (Benefits): Chuẩn học thuật cao, ngoại ngữ thành thạo và lợi thế nghề nghiệp.',
          explainChain: {
            causeA: '(A) Du học sinh học tập trong phòng thí nghiệm hiện đại và sử dụng ngoại ngữ hằng ngày.',
            mechanismB: '(B) Họ phát triển giao tiếp liên văn hóa, tính tự lập và bằng cấp được quốc tế công nhận.',
            outcomeC: '(C) Tạo lợi thế cạnh tranh mạnh mẽ và triển vọng nghề nghiệp rộng mở tại các công ty đa quốc gia.',
          },
          exampleVi: 'Ví dụ: Sinh viên tốt nghiệp từ môi trường đa văn hóa thường thích nghi nhanh khi làm việc trong dự án toàn cầu.',
          linkVi: 'Do đó, giá trị đầu tư dài hạn vượt xa khó khăn ngắn hạn.',
        },
        conclusionVi: 'Tóm lại, dù chi phí cao và rào cản ngôn ngữ đáng cân nhắc, lợi ích phát triển toàn diện từ việc du học vẫn vượt trội hơn.',
        templateFrames: {
          intro: 'An increasing number of students choose to pursue higher education in another country. While studying overseas involves high costs and cultural hurdles, I believe the long-term benefits far outweigh these problems.',
          body1: 'On the one hand, moving abroad creates financial and emotional difficulties. Because [Cause A], students often face [Mechanism B], resulting in [Outcome C].',
          body2: 'On the other hand, international study offers transformative academic and career advantages. Through [Cause A], learners gain [Mechanism B], which significantly improves [Outcome C].',
          conclusion: 'In conclusion, although tuition fees and culture shock pose initial challenges, the global perspective and career edge gained abroad are far more valuable.',
        },
        bandTemplates: {
          '6.0-6.5': {
            intro: 'An increasing number of students choose to pursue higher education in another country. While studying overseas involves high costs and cultural hurdles, I believe the long-term benefits far outweigh these problems.',
            body1: 'On the one hand, moving abroad creates financial and emotional difficulties. Because [Cause A], students often face [Mechanism B], resulting in [Outcome C].',
            body2: 'On the other hand, international study offers transformative academic and career advantages. Through [Cause A], learners gain [Mechanism B], which significantly improves [Outcome C].',
            conclusion: 'In conclusion, although tuition fees and culture shock pose initial challenges, the global perspective and career edge gained abroad are far more valuable.',
          },
          '7.0-7.5': {
            intro: 'Cross-border higher education has grown steadily as young adults seek degrees overseas. Even though international tuition and cultural adjustment impose tangible burdens, I contend that the long-term dividends far outweigh these drawbacks.',
            body1: 'Admittedly, studying in a foreign jurisdiction entails notable obstacles. Given that [Cause A], newcomers frequently endure [Mechanism B], culminating in [Outcome C].',
            body2: 'Nevertheless, living abroad functions as a potent long-term investment. Immersed in [Cause A], undergraduates cultivate [Mechanism B], thereby securing [Outcome C].',
            conclusion: 'In conclusion, temporary discomforts such as homesickness or language barriers are overshadowed by enhanced employability and cross-cultural resilience.',
          },
        },
        translationScaffolds: {
          '01': 'Ngày càng có nhiều sinh viên chọn theo đuổi giáo dục đại học ở nước ngoài. Dù việc du học đòi hỏi chi phí cao và gặp trở ngại văn hóa, tôi tin rằng lợi ích dài hạn vượt trội hơn hẳn những vấn đề này.',
          '02': 'Một mặt, ra nước ngoài học tập tạo ra khó khăn tài chính và cảm xúc. Vì học phí quốc tế đắt đỏ và khác biệt phong tục, du học sinh thường đối mặt rào cản ngôn ngữ cùng sốc văn hóa, gây áp lực tâm lý ban đầu. Ví dụ, nhiều sinh viên cần vài tháng để bắt kịp thảo luận trên lớp.',
          '03': 'Mặt khác, học tập quốc tế mang lại lợi thế lớn về học thuật và sự nghiệp. Nhờ cơ sở nghiên cứu hiện đại và giao tiếp liên văn hóa hằng ngày, sinh viên rèn tính tự lập và nâng cao triển vọng nghề nghiệp tại các tập đoàn đa quốc gia.',
          '04': 'Tóm lại, dù học phí và sốc văn hóa là thử thách lúc đầu, góc nhìn toàn cầu và lợi thế cạnh tranh khi du học giá trị hơn rất nhiều. Sinh viên nên chuẩn bị kỹ ngoại ngữ và tìm kiếm học bổng từ sớm để tận dụng tối đa cơ hội học tập quốc tế.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh chuẩn Band 6.5, làm rõ bên lợi ích nặng hơn bên bất lợi.',
        },
      },
      {
        id: 't2av-problems',
        titleVi: 'Hướng 2: Bất lợi/Vấn đề vượt trội hơn (Nợ học phí, cô lập tâm lý & chảy máu chất xám)',
        stanceEn:
          'Although studying abroad widens academic horizons, I believe the financial burden, psychological isolation, and risk of family debt outweigh the benefits for many ordinary students.',
        stanceVi:
          'Dù du học mở rộng chân trời học thuật, tôi tin gánh nặng học phí, sự cô lập tâm lý và rủi ro nợ nần gia đình vượt trội hơn lợi ích đối với nhiều sinh viên phổ thông.',
        introVi:
          'Giới thiệu xu hướng sinh viên ra nước ngoài học đại học. Nêu lập trường rõ: vấn đề về chi phí, rào cản văn hóa và áp lực tâm lý nặng nề hơn lợi ích.',
        body1: {
          pointVi: 'Đoạn 1 (Ưu điểm thừa nhận): Tiếp cận cơ sở nghiên cứu tốt và cải thiện ngoại ngữ.',
          explainChain: {
            causeA: '(A) Nhiều đại học nước ngoài đầu tư phòng thí nghiệm hiện đại và giảng dạy bằng ngôn ngữ quốc tế.',
            mechanismB: '(B) Sinh viên có cơ hội nâng cao trình độ ngoại ngữ và trải nghiệm môi trường đa văn hóa.',
            outcomeC: '(C) Hỗ trợ phần nào cho hồ sơ xin việc sau khi tốt nghiệp.',
          },
          exampleVi: 'Ví dụ: Sống ở nước ngoài giúp sinh viên luyện phản xạ giao tiếp tiếng Anh hằng ngày.',
          linkVi: 'Tuy nhiên, những lợi ích này có thể đạt được ít tốn kém hơn ngay trong nước, trong khi rủi ro du học lại quá lớn.',
        },
        body2: {
          pointVi: 'Đoạn 2 (Vấn đề nặng hơn): Học phí đắt đỏ gây hy sinh tài chính + rào cản ngôn ngữ gây cô lập.',
          explainChain: {
            causeA: '(A) Học phí sinh viên quốc tế cao gấp nhiều lần trong nước, buộc nhiều gia đình bán tài sản hoặc vay nợ.',
            mechanismB: '(B) Khi sang nước lạ, rào cản ngôn ngữ và sốc văn hóa đẩy sinh viên vào cô lập xã hội hoặc làm thêm quá sức để trả nợ.',
            outcomeC: '(C) Gây suy sụp tinh thần và áp lực tài chính kéo dài nhiều năm ngay cả khi đã ra trường.',
          },
          exampleVi: 'Ví dụ: Nhiều du học sinh rơi vào lo âu hoặc bỏ dở giữa chừng vì không theo kịp bài giảng học thuật và hết tiền trang trải.',
          linkVi: 'Bởi thế, các vấn đề phát sinh nặng nề hơn lợi ích mang lại.',
        },
        conclusionVi:
          'Tóm lại, trước chi phí đắt đỏ và tổn thương tâm lý nơi xứ người, bất lợi của việc du học đại học vượt trội hơn lợi ích trừ khi có học bổng toàn phần.',
        templateFrames: {
          intro:
            'Studying at foreign universities has attracted growing numbers of young people. While overseas education improves language skills and academic exposure, I believe the heavy financial sacrifice and emotional isolation outweigh these advantages.',
          body1:
            'Admittedly, moving abroad for a degree offers notable educational perks. Through [Cause A], students can enhance [Mechanism B], strengthening [Outcome C].',
          body2:
            'Nevertheless, the problems created by overseas study are often underestimated. Because [Cause A], international students frequently endure [Mechanism B], culminating in [Outcome C].',
          conclusion:
            'In conclusion, unless supported by full scholarships, the financial and psychological costs of studying abroad outweigh its potential rewards.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'More students today move to another country to study at university. Although living abroad helps them practice foreign languages, I think the high costs and loneliness cause bigger problems than benefits.',
            body1:
              'On the one hand, studying in a foreign country brings useful experiences. With [Cause A], students improve [Mechanism B] and gain [Outcome C].',
            body2:
              'On the other hand, overseas study creates serious money and mental problems. Because [Cause A], learners often feel [Mechanism B], leading to [Outcome C].',
            conclusion:
              'In conclusion, high fees and homesickness make studying abroad more problematic than helpful for many families.',
          },
          '6.0-6.5': {
            intro:
              'Studying at foreign universities has attracted growing numbers of young people. While overseas education improves language skills and academic exposure, I believe the heavy financial sacrifice and emotional isolation outweigh these advantages.',
            body1:
              'Admittedly, moving abroad for a degree offers notable educational perks. Through [Cause A], students can enhance [Mechanism B], strengthening [Outcome C].',
            body2:
              'Nevertheless, the problems created by overseas study are often underestimated. Because [Cause A], international students frequently endure [Mechanism B], culminating in [Outcome C].',
            conclusion:
              'In conclusion, unless supported by full scholarships, the financial and psychological costs of studying abroad outweigh its potential rewards.',
          },
          '7.0-7.5': {
            intro:
              'Pursuing undergraduate degrees overseas has grown remarkably common. Although cross-border education offers linguistic immersion and modern facilities, I contend that crippling tuition burdens and acute social isolation outweigh these rewards.',
            body1:
              'Proponents rightly highlight academic enrichment. Exposure to [Cause A] cultivates [Mechanism B], enhancing [Outcome C].',
            body2:
              'Even so, severe economic and psychological risks persist. Given [Cause A], young expatriates routinely suffer [Mechanism B], resulting in [Outcome C].',
            conclusion:
              'In conclusion, absent substantial financial aid, the hardships of studying abroad exceed its career advantages.',
          },
        },
        translationScaffolds: {
          '01': 'Học đại học tại nước ngoài đang thu hút ngày càng nhiều người trẻ. Dù giáo dục quốc tế cải thiện ngoại ngữ và cơ hội học thuật, tôi tin sự hy sinh tài chính nặng nề và cô lập tâm lý vượt trội hơn những lợi ích này.',
          '02': 'Phải thừa nhận rằng ra nước ngoài lấy bằng mang lại điểm cộng học tập đáng kể. Nhờ phòng thí nghiệm hiện đại và môi trường bản xứ, sinh viên nâng cao thành thạo ngôn ngữ và củng cố hồ sơ nghề nghiệp.',
          '03': 'Tuy nhiên, những vấn đề do du học gây ra thường bị xem nhẹ. Vì học phí quốc tế quá cao khiến gia đình phải vay mượn, nhiều du học sinh đồng thời chịu rào cản ngôn ngữ và cô lập xã hội, dẫn tới áp lực tinh thần và gánh nặng tài chính kéo dài.',
          '04': 'Tóm lại, trừ khi nhận được học bổng giá trị lớn, chi phí tài chính và tâm lý khi du học vượt trội hơn phần thưởng mang lại. Sinh viên hoàn toàn có thể tận dụng chương trình liên kết quốc tế trong nước để tiết kiệm và an toàn hơn.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh chuẩn Band 6.5, làm rõ bên vấn đề nặng hơn bên lợi ích.',
        },
      },
      {
        id: 't2av-balanced-scholarships',
        titleVi: 'Hướng 3: Lợi ích vượt trội CÓ ĐIỀU KIỆN (Khi tận dụng học bổng & chuẩn bị ngoại ngữ vững)',
        stanceEn:
          'Studying in another country brings career advantages that outweigh the drawbacks, provided students secure sufficient language proficiency and scholarship funding before departing.',
        stanceVi:
          'Du học mang lại lợi thế nghề nghiệp vượt trội hơn bất lợi, với điều kiện sinh viên chuẩn bị vững ngoại ngữ và tìm học bổng để tránh kiệt quệ tài chính.',
        introVi:
          'Giới thiệu xu hướng sinh viên ra nước ngoài học tập. Nêu lập trường: lợi ích vượt trội hơn các vấn đề phát sinh nếu có sự chuẩn bị kỹ về ngoại ngữ và tài chính.',
        body1: {
          pointVi: 'Đoạn 1 (Vấn đề nếu đi vội vàng): Khó khăn giao tiếp và gánh nặng học phí tự túc.',
          explainChain: {
            causeA: '(A) Một số sinh viên ra đi khi ngoại ngữ chưa vững hoặc phụ thuộc hoàn toàn vào tiền gia đình vay mượn.',
            mechanismB: '(B) Các em vấp phải rào cản ngôn ngữ trên giảng đường và căng thẳng vì chi phí sinh hoạt đắt đỏ.',
            outcomeC: '(C) Dễ rơi vào áp lực tài chính và cô đơn trong năm đầu.',
          },
          exampleVi: 'Ví dụ: Người chưa đạt trình độ nghe hiểu tốt thường ngại phát biểu và khó kết bạn bản xứ.',
          linkVi: 'Tuy nhiên, rủi ro này hoàn toàn có thể kiểm soát trước khi lên đường.',
        },
        body2: {
          pointVi: 'Đoạn 2 (Lợi ích vượt trội khi chuẩn bị tốt): Góc nhìn toàn cầu, mạng lưới quốc tế & sức bật sự nghiệp.',
          explainChain: {
            causeA: '(A) Sinh viên săn cơ hội học bổng và đạt chuẩn ngoại ngữ cao ngay từ quê nhà.',
            mechanismB: '(B) Khi sang học, họ tự tin giao tiếp liên văn hóa, tiếp cận chuẩn học thuật cao và hòa nhập văn hóa nhanh.',
            outcomeC: '(C) Khoản đầu tư dài hạn này tạo lợi thế cạnh tranh vượt trội tại các tập đoàn đa quốc gia.',
          },
          exampleVi: 'Ví dụ: Du học sinh nhận học bổng bán phần vừa giảm gánh nặng cho cha mẹ vừa tự tin thực tập tại công ty nước ngoài.',
          linkVi: 'Do đó, với sự chuẩn bị bài bản, lợi ích hoàn toàn áp đảo vấn đề.',
        },
        conclusionVi:
          'Tóm lại, du học đại học xứng đáng là khoản đầu tư dài hạn mang lại lợi ích vượt trội miễn là sinh viên chuẩn bị kỹ năng ngoại ngữ và kế hoạch tài chính từ sớm.',
        templateFrames: {
          intro:
            'More students are choosing to pursue higher education abroad. While studying overseas involves notable expenses and adjustment challenges, I believe the long-term benefits far outweigh these problems provided students prepare adequately in language and finances.',
          body1:
            'On the one hand, traveling abroad without preparation can trigger avoidable difficulties. When [Cause A], newcomers struggle with [Mechanism B], causing [Outcome C].',
          body2:
            'On the other hand, well-prepared international students unlock priceless rewards. By securing [Cause A], learners enjoy smooth [Mechanism B] and build [Outcome C].',
          conclusion:
            'In conclusion, overseas degrees deliver decisive career and personal advantages as long as students mitigate financial and linguistic hurdles beforehand.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Today, more students go abroad for university study. Even though overseas life is expensive and strange at first, I think the benefits outweigh the problems if students prepare well.',
            body1:
              'On the one hand, unprepared students can face hard times. When [Cause A], young learners suffer from [Mechanism B], which leads to [Outcome C].',
            body2:
              'On the other hand, students with good English and scholarships gain huge benefits. Because [Cause A], they enjoy [Mechanism B] and reach [Outcome C].',
            conclusion:
              'In conclusion, studying abroad is a great investment when students prepare language skills and money plans early.',
          },
          '6.0-6.5': {
            intro:
              'More students are choosing to pursue higher education abroad. While studying overseas involves notable expenses and adjustment challenges, I believe the long-term benefits far outweigh these problems provided students prepare adequately in language and finances.',
            body1:
              'On the one hand, traveling abroad without preparation can trigger avoidable difficulties. When [Cause A], newcomers struggle with [Mechanism B], causing [Outcome C].',
            body2:
              'On the other hand, well-prepared international students unlock priceless rewards. By securing [Cause A], learners enjoy smooth [Mechanism B] and build [Outcome C].',
            conclusion:
              'In conclusion, overseas degrees deliver decisive career and personal advantages as long as students mitigate financial and linguistic hurdles beforehand.',
          },
          '7.0-7.5': {
            intro:
              'Cross-border university enrollment continues to expand globally. Although tuition costs and cultural adjustment pose real obstacles, I maintain that the long-term career dividends outweigh these problems when students secure scholarships and strong linguistic readiness beforehand.',
            body1:
              'Admittedly, ill-prepared departures amplify stress. Where [Cause A], undergraduates encounter [Mechanism B], precipitating [Outcome C].',
            body2:
              'Conversely, proactive preparation turns overseas study into a transformative long-term investment. Having arranged [Cause A], students maximize [Mechanism B] and attain [Outcome C].',
            conclusion:
              'In conclusion, deliberate linguistic and financial planning ensures that international study rewards far exceed its initial challenges.',
          },
        },
        translationScaffolds: {
          '01': 'Ngày càng nhiều sinh viên chọn theo đuổi giáo dục đại học ở nước ngoài. Dù việc du học có chi phí đáng kể và thử thách thích nghi, tôi tin lợi ích dài hạn vượt trội hơn hẳn miễn là sinh viên chuẩn bị vững về ngoại ngữ và tài chính.',
          '02': 'Một mặt, đi du học thiếu chuẩn bị dễ gây ra những khó khăn không đáng có. Khi trình độ ngoại ngữ còn yếu hoặc phụ thuộc tiền vay, sinh viên mới sang gặp rào cản ngôn ngữ và căng thẳng chi phí, dẫn tới cô lập và áp lực tâm lý.',
          '03': 'Mặt khác, du học sinh chuẩn bị kỹ càng sẽ mở khóa những giá trị vô giá. Nhờ săn cơ hội học bổng và luyện ngoại ngữ vững từ sớm, người học giao tiếp liên văn hóa suôn sẻ và sở hữu lợi thế cạnh tranh tại các tập đoàn đa quốc gia.',
          '04': 'Tóm lại, bằng cấp quốc tế mang lại lợi thế sự nghiệp và trưởng thành rõ rệt miễn là sinh viên giảm thiểu rủi ro tài chính và ngôn ngữ ngay từ đầu. Sự chuẩn bị bài bản biến du học thành khoản đầu tư dài hạn xứng đáng.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh chuẩn Band 6.5, làm rõ điều kiện giúp lợi ích vượt trội hơn.',
        },
      },
    ],
    independentPromptEn:
      'Nowadays, many professionals choose to work abroad for several years before returning home. Do the advantages outweigh the disadvantages?',
    independentPromptVi:
      'Ngày nay, nhiều người đi làm chọn sang nước ngoài làm việc vài năm rồi mới về nước. Lợi ích có vượt trội hơn bất lợi không?',
  },
  {
    id: 't2-cause-sol',
    bandTier: '6.0-6.5',
    essayTypeKey: 'cause_solution',
    examSourceVi: 'Đề thi thật IELTS · 15/11/2025 (OnThiIELTS)',
    categoryVi: 'Môi trường & Quản lý rác thải',
    questionTypeVi: 'Causes / Reasons & Solutions',
    titleVi: 'Thiếu hoạt động tái chế rác thải (giấy, thủy tinh, lon kim loại)',
    promptEn:
      'In some countries, there is not enough recycling of waste materials (e.g. paper, glass, and cans). What are the reasons and solutions?',
    promptVi:
      'Ở một số quốc gia, việc tái chế các vật liệu phế thải (như giấy, thủy tinh và lon) chưa đủ hiệu quả. Nguyên nhân và giải pháp cho vấn đề này là gì?',
    keywords: ['not enough recycling', 'waste materials', 'paper glass cans', 'reasons and solutions'],
    pitfallsVi: [
      'Chỉ đổ lỗi cho "ý thức người dân kém" mà bỏ qua nguyên nhân hạ tầng thu gom (thiếu thùng phân loại).',
      'Đưa giải pháp chung chung không ăn khớp với nguyên nhân đã nêu.',
    ],
    backgroundKnowledgeVi: {
      title: 'Kiến thức nền: Kinh tế tuần hoàn & Hệ thống phân loại rác tại nguồn',
      summary:
        'Tỷ lệ tái chế thấp thường bắt nguồn từ hai phía: thiếu thùng phân loại thuận tiện và quy định khuyến khích tài chính, cộng với thói quen vứt chung rác sinh hoạt. Giải pháp hiệu quả như mô hình hoàn tiền vỏ chai (deposit-return) ở Đức đã nâng tỷ lệ tái chế lên trên 90%.',
      keyFacts: [
        'Nguyên nhân 1: Thiếu hạ tầng thùng rác phân loại rõ ràng và xe thu gom riêng.',
        'Nguyên nhân 2: Người dân thấy bất tiện khi rửa/phân loại và không có động lực kinh tế hoặc chế tài.',
        'Giải pháp khớp: Lắp đặt trạm phân loại tiện lợi + áp dụng hoàn tiền vỏ lon/chai (deposit-refund) + phạt xả rác lẫn.',
      ],
    },
    vocabList: [
      { id: 't2cs-1', stt: 1, term: 'waste sorting', ipa: '/weɪst ˈsɔː.tɪŋ/', pos: 'n', meaningVi: 'việc phân loại rác thải', exampleEn: 'Proper waste sorting at home makes recycling factories efficient.', exampleVi: 'Phân loại rác đúng tại nhà giúp nhà máy tái chế hoạt động hiệu quả.' },
      { id: 't2cs-2', stt: 2, term: 'recycling infrastructure', ipa: '/ˌriːˈsaɪ.klɪŋ ˈɪn.frəˌstrʌk.tʃər/', pos: 'n', meaningVi: 'hạ tầng tái chế', exampleEn: 'Many towns still lack convenient recycling infrastructure.', exampleVi: 'Nhiều thị trấn vẫn thiếu hạ tầng tái chế thuận tiện.' },
      { id: 't2cs-3', stt: 3, term: 'financial incentives', ipa: '/faɪˈnæn.ʃəl ɪnˈsen.tɪvz/', pos: 'n', meaningVi: 'động lực / ưu đãi tài chính', exampleEn: 'Cash refunds act as effective financial incentives for consumers.', exampleVi: 'Tiền hoàn trả vỏ chai là động lực tài chính hiệu quả.' },
      { id: 't2cs-4', stt: 4, term: 'collection bins', ipa: '/kəˈlek.ʃən bɪnz/', pos: 'n', meaningVi: 'thùng thu gom phân loại', exampleEn: 'Color-coded collection bins should be placed on every street.', exampleVi: 'Thùng phân loại theo màu nên được đặt ở mọi tuyến phố.' },
      { id: 't2cs-5', stt: 5, term: 'recyclable materials', ipa: '/ˌriːˈsaɪ.klə.bəl məˈtɪə.ri.əlz/', pos: 'n', meaningVi: 'vật liệu có thể tái chế', exampleEn: 'Clean glass and aluminum cans are valuable recyclable materials.', exampleVi: 'Thủy tinh sạch và lon nhôm là vật liệu tái chế giá trị.' },
      { id: 't2cs-6', stt: 6, term: 'public awareness', ipa: '/ˈpʌb.lɪk əˈweə.nəs/', pos: 'n', meaningVi: 'nhận thức cộng đồng', exampleEn: 'School campaigns help raise public awareness about sustainability.', exampleVi: 'Chiến dịch trường học giúp nâng cao nhận thức cộng đồng.' },
      { id: 't2cs-7', stt: 7, term: 'household waste', ipa: '/ˈhaʊs.həʊld weɪst/', pos: 'n', meaningVi: 'rác thải sinh hoạt', exampleEn: 'Households throw recyclable paper into general household waste.', exampleVi: 'Các hộ gia đình vứt giấy tái chế lẫn vào rác sinh hoạt chung.' },
      { id: 't2cs-8', stt: 8, term: 'strict penalties', ipa: '/strɪkt ˈpen.əl.tiz/', pos: 'n', meaningVi: 'hình phạt nghiêm khắc', exampleEn: 'Strict penalties discourage companies from dumping unsorted trash.', exampleVi: 'Chế tài nghiêm răn đe doanh nghiệp đổ rác chưa phân loại.' },
      { id: 't2cs-9', stt: 9, term: 'processing plants', ipa: '/ˈprəʊ.ses.ɪŋ plɑːnts/', pos: 'n', meaningVi: 'nhà máy xử lý / tái chế', exampleEn: 'Local governments must fund modern recycling processing plants.', exampleVi: 'Chính quyền địa phương cần cấp vốn xây nhà máy xử lý hiện đại.' },
      { id: 't2cs-10', stt: 10, term: 'inconvenience', ipa: '/ˌɪn.kənˈviː.ni.əns/', pos: 'n', meaningVi: 'sự bất tiện', exampleEn: 'Long walks to recycling drops create inconvenience for residents.', exampleVi: 'Đi bộ xa tới điểm thu gom gây bất tiện cho cư dân.' },
      { id: 't2cs-11', stt: 11, term: 'contaminate', ipa: '/kənˈtæm.ɪ.neɪt/', pos: 'v', meaningVi: 'làm nhiễm bẩn / hỏng lô rác', exampleEn: 'Food leftovers contaminate cardboard and ruin recycling batches.', exampleVi: 'Thức ăn thừa làm bẩn bìa carton và hỏng cả lô tái chế.' },
      { id: 't2cs-12', stt: 12, term: 'deposit-return scheme', ipa: '/dɪˈpɒz.ɪt rɪˈtɜːn skiːm/', pos: 'n', meaningVi: 'mô hình đặt cọc hoàn tiền vỏ chai', exampleEn: 'A deposit-return scheme dramatically raises bottle recovery rates.', exampleVi: 'Mô hình hoàn tiền vỏ chai tăng vọt tỷ lệ thu hồi.' },
      { id: 't2cs-13', stt: 13, term: 'raw materials', ipa: '/rɔː məˈtɪə.ri.əlz/', pos: 'n', meaningVi: 'nguyên liệu thô', exampleEn: 'Recycling paper saves forests and costly raw materials.', exampleVi: 'Tái chế giấy bảo vệ rừng và tiết kiệm nguyên liệu thô.' },
      { id: 't2cs-14', stt: 14, term: 'shortage of facilities', ipa: '/ˈʃɔː.tɪdʒ əv fəˈsɪl.ə.tiz/', pos: 'n', meaningVi: 'sự thiếu hụt cơ sở vật chất', exampleEn: 'Low participation stems from a shortage of facilities.', exampleVi: 'Tỷ lệ tham gia thấp bắt nguồn từ thiếu cơ sở vật chất.' },
      { id: 't2cs-15', stt: 15, term: 'municipal authorities', ipa: '/mjuːˈnɪs.ɪ.pəl ɔːˈθɒr.ə.tiz/', pos: 'n', meaningVi: 'chính quyền thành phố / đô thị', exampleEn: 'Municipal authorities play a vital role in waste collection.', exampleVi: 'Chính quyền đô thị giữ vai trò thiết yếu trong thu gom rác.' },
      { id: 't2cs-16', stt: 16, term: 'circular economy', ipa: '/ˈsɜː.kjə.lər ɪˈkɒn.ə.mi/', pos: 'n', meaningVi: 'kinh tế tuần hoàn', exampleEn: 'High recycling rates form the backbone of a circular economy.', exampleVi: 'Tỷ lệ tái chế cao là trụ cột của kinh tế tuần hoàn.' },
      { id: 't2cs-17', stt: 17, term: 'outdated habits', ipa: '/ˌaʊtˈdeɪ.tɪd ˈhæb.ɪts/', pos: 'n', meaningVi: 'thói quen lạc hậu', exampleEn: 'Education helps communities change outdated waste habits.', exampleVi: 'Giáo dục giúp cộng đồng thay đổi thói quen xả rác lạc hậu.' },
      { id: 't2cs-18', stt: 18, term: 'curbside pickup', ipa: '/ˈkɜːb.saɪd ˈpɪk.ʌp/', pos: 'n', meaningVi: 'thu gom rác tận cửa', exampleEn: 'Weekly curbside pickup makes sorting effortless for families.', exampleVi: 'Thu gom tận cửa hằng tuần giúp hộ gia đình phân loại dễ dàng.' },
      { id: 't2cs-19', stt: 19, term: 'preserve resources', ipa: '/prɪˈzɜːv rɪˈzɔː.sɪz/', pos: 'phr', meaningVi: 'bảo tồn tài nguyên', exampleEn: 'Reusing aluminum helps preserve finite mineral resources.', exampleVi: 'Tái sử dụng nhôm giúp bảo tồn tài nguyên khoáng sản hữu hạn.' },
      { id: 't2cs-20', stt: 20, term: 'tackle the shortfall', ipa: '/ˈtæk.əl ðə ˈʃɔːt.fɔːl/', pos: 'phr', meaningVi: 'giải quyết sự thiếu hụt', exampleEn: 'Combining convenience with rewards can tackle the shortfall.', exampleVi: 'Kết hợp sự tiện lợi và phần thưởng giúp giải quyết sự thiếu hụt.' },
    ],
    approaches: [
      {
        id: 't2cs-dual',
        titleVi: 'Hướng chuẩn: 2 Nguyên nhân (Thiếu hạ tầng + Thiếu động lực) & 2 Giải pháp khớp trực tiếp',
        stanceEn: 'Insufficient recycling stems mainly from inadequate collection infrastructure and weak public incentives, which governments can tackle via accessible bins and deposit-return schemes.',
        stanceVi: 'Tái chế thấp chủ yếu do thiếu hạ tầng thu gom và thiếu động lực người dân; giải pháp là đặt thùng phân loại tiện lợi và áp dụng hoàn tiền vỏ chai.',
        introVi: 'Paraphrase thực trạng nhiều nước tái chế giấy, thủy tinh và lon chưa đủ. Nêu rõ sẽ phân tích nguyên nhân và giải pháp tương ứng.',
        body1: {
          pointVi: 'Đoạn 1 (Reasons): Thiếu thùng phân loại tiện lợi và người dân thiếu thói quen/động lực tách rác.',
          explainChain: {
            causeA: '(A) Nhiều khu dân cư thiếu thùng phân loại riêng và lịch thu gom rác tái chế tận cửa.',
            mechanismB: '(B) Người dân cảm thấy bất tiện khi phải tự rửa sạch và mang vỏ lon đi xa, trong khi không có thưởng hay phạt rõ ràng.',
            outcomeC: '(C) Giấy và thủy tinh bị vứt chung vào rác sinh hoạt, làm nhiễm bẩn và chôn lấp lãng phí.',
          },
          exampleVi: 'Ví dụ: Khi chung cư chỉ có một ống xả rác chung, cư dân gần như không tách riêng chai thủy tinh.',
          linkVi: 'Hai yếu tố hạ tầng và thói quen này trực tiếp kéo tụt tỷ lệ tái chế.',
        },
        body2: {
          pointVi: 'Đoạn 2 (Solutions): Đầu tư thùng thu gom theo màu và triển khai hoàn tiền vỏ chai/lon.',
          explainChain: {
            causeA: '(A) Chính quyền đô thị lắp đặt thùng phân loại theo màu tại khu dân cư kèm xe thu gom riêng.',
            mechanismB: '(B) Đồng thời áp dụng mô hình đặt cọc hoàn tiền (deposit-return) cho chai nhựa, thủy tinh và lon nhôm.',
            outcomeC: '(C) Tạo cả sự thuận tiện lẫn động lực tài chính trực tiếp, giúp nâng cao tỷ lệ thu hồi vật liệu sạch.',
          },
          exampleVi: 'Ví dụ: Hệ thống máy nhận vỏ chai hoàn tiền tại siêu thị ở Đức giúp thu hồi phần lớn lon và chai bán ra.',
          linkVi: 'Nhờ vậy, vấn đề thiếu hụt tái chế sẽ được cải thiện bền vững.',
        },
        conclusionVi: 'Tóm lại, đầu tư hạ tầng thu gom thuận tiện kết hợp ưu đãi hoàn tiền sẽ khắc phục triệt để tỷ lệ tái chế thấp.',
        templateFrames: {
          intro: 'Despite growing environmental awareness, many countries still fail to recycle sufficient quantities of paper, glass, and cans. This shortfall mainly stems from inadequate facilities and low citizen motivation, yet practical government interventions can resolve it.',
          body1: 'Two primary reasons explain low recycling rates. First, a shortage of recycling infrastructure means residents [Mechanism B]. Furthermore, without clear rewards or guidance, households toss [Outcome C].',
          body2: 'To tackle this problem, authorities must pair convenience with incentives. Municipal governments should [Cause A] to make sorting effortless, while introducing [Mechanism B] to encourage [Outcome C].',
          conclusion: 'In conclusion, expanding collection bins and rewarding returns offer the clearest path toward sustainable recycling.',
        },
        bandTemplates: {
          '6.0-6.5': {
            intro: 'Despite growing environmental awareness, many countries still fail to recycle sufficient quantities of paper, glass, and cans. This shortfall mainly stems from inadequate facilities and low citizen motivation, yet practical government interventions can resolve it.',
            body1: 'Two primary reasons explain low recycling rates. First, a shortage of recycling infrastructure means residents [Mechanism B]. Furthermore, without clear rewards or guidance, households toss [Outcome C].',
            body2: 'To tackle this problem, authorities must pair convenience with incentives. Municipal governments should [Cause A] to make sorting effortless, while introducing [Mechanism B] to encourage [Outcome C].',
            conclusion: 'In conclusion, expanding collection bins and rewarding returns offer the clearest path toward sustainable recycling.',
          },
          '7.0-7.5': {
            intro: 'Although recycling is vital for resource conservation, recovery rates for paper, glass, and metal remain disappointingly low in numerous nations. This deficiency arises largely from fragmented infrastructure and behavioral inertia, both of which can be remedied through targeted municipal policies.',
            body1: 'The root causes lie in practical friction and weak accountability. Because [Cause A], residents experience [Mechanism B], causing valuable materials to [Outcome C].',
            body2: 'Resolving this deficit requires synchronized structural and financial measures. By deploying [Cause A] alongside a nationwide [Mechanism B], cities can steadily [Outcome C].',
            conclusion: 'In conclusion, removing physical inconvenience and aligning economic incentives are indispensable to advancing a circular economy.',
          },
        },
        translationScaffolds: {
          '01': 'Dù nhận thức môi trường tăng lên, nhiều quốc gia vẫn chưa tái chế đủ lượng giấy, thủy tinh và lon kim loại. Sự thiếu hụt này chủ yếu do hạ tầng chưa đáp ứng và động lực người dân thấp, nhưng chính phủ có thể giải quyết bằng các biện pháp thiết thực.',
          '02': 'Có hai nguyên nhân chính giải thích tỷ lệ tái chế thấp. Thứ nhất, thiếu hạ tầng thùng phân loại khiến cư dân thấy bất tiện và lúng túng. Thêm vào đó, khi thiếu hướng dẫn hay phần thưởng rõ ràng, hộ gia đình vứt vật liệu tái chế chung vào rác sinh hoạt làm nhiễm bẩn lô rác. Ví dụ, chung cư chỉ có một điểm bỏ rác khiến người dân ngại tách riêng chai thủy tinh.',
          '03': 'Để khắc phục, chính quyền đô thị cần kết hợp sự thuận tiện với ưu đãi tài chính. Nhà nước nên đặt thùng phân loại theo màu kèm thu gom tận cửa, đồng thời áp dụng mô hình đặt cọc hoàn tiền vỏ chai để khuyến khích thu hồi vật liệu sạch. Ví dụ, máy hoàn tiền tại siêu thị giúp tăng mạnh tỷ lệ trả vỏ lon.',
          '04': 'Tóm lại, mở rộng thùng thu gom và tạo động lực hoàn tiền là con đường hiệu quả nhất để thúc đẩy tái chế bền vững. Khi hạ tầng tiện lợi song hành với giáo dục cộng đồng, thói quen phân loại rác sẽ trở thành nếp sống thường nhật.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh chuẩn Band 6.5, trình bày rõ nguyên nhân và giải pháp tương ứng.',
        },
      },
      {
        id: 't2cs-education-rules',
        titleVi: 'Hướng 2: Gốc rễ Thói quen & Quy định lỏng → Giải pháp Giáo dục học đường + Chế tài bắt buộc',
        stanceEn:
          'Low recycling also results from outdated household habits and the absence of strict legal penalties, which can be resolved through practical school education and mandatory sorting rules.',
        stanceVi:
          'Tỷ lệ tái chế thấp còn do thói quen sinh hoạt cũ kỹ và thiếu quy định xử phạt bắt buộc; giải pháp là giáo dục thực hành từ trường học và áp dụng chế tài phân loại rác.',
        introVi:
          'Paraphrase vấn đề thiếu tái chế giấy, thủy tinh và lon. Nêu góc nhìn hành vi – pháp lý: nguyên nhân do thói quen vứt lẫn rác và thiếu chế tài, giải pháp là giáo dục kết hợp quy định nghiêm.',
        body1: {
          pointVi: 'Đoạn 1 (Reasons): Thói quen xả rác chung ăn sâu & thiếu kiến thức làm hỏng lô tái chế.',
          explainChain: {
            causeA: '(A) Nhiều gia đình quen vứt mọi loại rác vào chung một túi ni lông vì không bị kiểm tra hay xử phạt.',
            mechanismB: '(B) Đồng thời, nhiều người không biết rằng thức ăn thừa làm nhiễm bẩn giấy bìa và hỏng cả lô vật liệu.',
            outcomeC: '(C) Lượng giấy, thủy tinh và lon có thể tái chế bị chôn lấp lãng phí, tốn nguyên liệu thô.',
          },
          exampleVi: 'Ví dụ: Chỉ một hộp đồ ăn dính dầu mỡ bỏ chung thùng giấy cũng khiến cả lô bìa carton không tái chế được.',
          linkVi: 'Đây là hai nguyên nhân về nhận thức và kỷ luật xã hội.',
        },
        body2: {
          pointVi: 'Đoạn 2 (Solutions): Giáo dục phân loại từ trường học + Áp dụng hình phạt nghiêm khi xả rác lẫn.',
          explainChain: {
            causeA: '(A) Nhà trường đưa thực hành phân loại rác và kinh tế tuần hoàn vào hoạt động thường ngày cho học sinh.',
            mechanismB: '(B) Song song đó, chính quyền đô thị ban hành quy định phân loại bắt buộc kèm chế tài phạt tiền rõ ràng với hộ gia đình và doanh nghiệp vi phạm.',
            outcomeC: '(C) Nâng cao nhận thức cộng đồng và hình thành kỷ luật phân loại bền vững tại nguồn.',
          },
          exampleVi: 'Ví dụ: Tại Nhật Bản, trẻ em học cách rửa sạch vỏ lon và tách rác ngay từ tiểu học, kết hợp lịch thu gom quy định chặt.',
          linkVi: 'Do đó, kết hợp giáo dục và pháp luật sẽ giải quyết hiệu quả tình trạng thiếu tái chế.',
        },
        conclusionVi:
          'Tóm lại, thay đổi thói quen thông qua giáo dục học đường kết hợp chế tài nghiêm minh sẽ giúp các quốc gia bảo tồn tài nguyên và tăng mạnh tỷ lệ tái chế.',
        templateFrames: {
          intro:
            'In numerous nations, valuable materials like paper, glass, and metal cans are still rarely recycled. This gap stems largely from ingrained wasteful habits and weak legal enforcement, and can be solved through early education alongside mandatory regulations.',
          body1:
            'Two behavioral and regulatory reasons explain this low recycling rate. First, because [Cause A], households rarely sort trash properly. Second, a lack of clear public guidance causes [Mechanism B], leading to [Outcome C].',
          body2:
            'Reversing this trend requires pairing long-term education with enforceable rules. Schools should [Cause A], while municipal authorities must [Mechanism B] to build [Outcome C].',
          conclusion:
            'In conclusion, cultivating public awareness from childhood alongside strict sorting penalties offers a dependable solution to insufficient recycling.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'In many countries, people do not recycle enough paper, glass, and cans. This problem comes from bad habits and weak rules, and it can be solved by school education and strict fines.',
            body1:
              'First, many families still throw all rubbish into one bin because [Cause A]. Moreover, without clear rules, people [Mechanism B], causing [Outcome C].',
            body2:
              'To fix this, schools and governments must act together. Teachers should [Cause A], while city leaders can [Mechanism B] to protect [Outcome C].',
            conclusion:
              'In conclusion, teaching students early and using clear fines will greatly increase recycling.',
          },
          '6.0-6.5': {
            intro:
              'In numerous nations, valuable materials like paper, glass, and metal cans are still rarely recycled. This gap stems largely from ingrained wasteful habits and weak legal enforcement, and can be solved through early education alongside mandatory regulations.',
            body1:
              'Two behavioral and regulatory reasons explain this low recycling rate. First, because [Cause A], households rarely sort trash properly. Second, a lack of clear public guidance causes [Mechanism B], leading to [Outcome C].',
            body2:
              'Reversing this trend requires pairing long-term education with enforceable rules. Schools should [Cause A], while municipal authorities must [Mechanism B] to build [Outcome C].',
            conclusion:
              'In conclusion, cultivating public awareness from childhood alongside strict sorting penalties offers a dependable solution to insufficient recycling.',
          },
          '7.0-7.5': {
            intro:
              'Despite ecological urgency, recovery rates for paper, glass, and aluminum remain inadequate across many states. This shortfall reflects entrenched disposal habits and regulatory leniency, both of which respond well to early pedagogy and binding legislation.',
            body1:
              'Behavioral inertia and poor literacy impede domestic sorting. When [Cause A], misplaced food waste can [Mechanism B], ultimately causing [Outcome C].',
            body2:
              'Addressing these roots demands cultural and legal reform. Embedding [Cause A] alongside [Mechanism B] systematically builds [Outcome C].',
            conclusion:
              'In conclusion, uniting lifelong environmental education with consistent municipal penalties ensures durable recycling compliance.',
          },
        },
        translationScaffolds: {
          '01': 'Tại nhiều quốc gia, các vật liệu giá trị như giấy, thủy tinh và lon kim loại vẫn ít được tái chế. Khoảng trống này bắt nguồn từ thói quen lãng phí ăn sâu và thực thi luật lỏng lẻo, và có thể giải quyết bằng giáo dục sớm kết hợp quy định bắt buộc.',
          '02': 'Hai nguyên nhân về hành vi và quản lý giải thích tỷ lệ tái chế thấp. Thứ nhất, vì nhiều gia đình quen vứt chung mọi rác vào một túi mà không bị phạt, rác không được tách riêng. Thứ hai, thiếu hướng dẫn rõ khiến thức ăn thừa làm nhiễm bẩn giấy bìa, gây lãng phí nguyên liệu thô.',
          '03': 'Đảo ngược xu hướng đòi hỏi kết hợp giáo dục dài hạn với quy định thực thi được. Nhà trường nên dạy thực hành phân loại rác cho học sinh, trong khi chính quyền đô thị áp đặt hình phạt nghiêm khi xả rác lẫn để hình thành kỷ luật bền vững.',
          '04': 'Tóm lại, nuôi dưỡng nhận thức cộng đồng từ nhỏ song song với chế tài phân loại nghiêm khắc là giải pháp đáng tin cậy cho tình trạng thiếu tái chế. Mỗi công dân đều có vai trò trong việc bảo tồn tài nguyên cho tương lai.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh chuẩn Band 6.5, làm rõ nguyên nhân hành vi – quy định và giải pháp tương ứng.',
        },
      },
      {
        id: 't2cs-corporate-tech',
        titleVi: 'Hướng 3: Gốc rễ Bao bì phức tạp & Thiếu nhà máy → Giải pháp Trách nhiệm doanh nghiệp + Thu gom tận cửa',
        stanceEn:
          'Insufficient recycling is also driven by unrecyclable mixed packaging and a shortage of processing plants, calling for producer responsibility laws and expanded curbside collection.',
        stanceVi:
          'Tái chế kém còn do doanh nghiệp dùng bao bì pha tạp khó tách và thiếu nhà máy xử lý; giải pháp là buộc hãng sản xuất chịu trách nhiệm bao bì và mở rộng thu gom tận cửa.',
        introVi:
          'Nêu vấn đề thiếu tái chế giấy, thủy tinh và lon. Góc nhìn công nghiệp & hạ tầng: bao bì đa lớp khó xử lý, thiếu nhà máy tái chế và giải pháp chuẩn hóa bao bì cùng đầu tư công nghệ.',
        body1: {
          pointVi: 'Đoạn 1 (Reasons): Doanh nghiệp thiết kế bao bì hỗn hợp khó tách & địa phương thiếu nhà máy xử lý.',
          explainChain: {
            causeA: '(A) Nhiều nhà sản xuất dùng bao bì trộn lẫn nhựa, giấy và màng nhôm để tiết kiệm chi phí.',
            mechanismB: '(B) Trong khi đó, nhiều thành phố thiếu nhà máy xử lý hiện đại để phân loại vật liệu phức tạp.',
            outcomeC: '(C) Rác dù được thu gom vẫn bị đưa ra bãi chôn lấp thay vì quay lại chu trình kinh tế tuần hoàn.',
          },
          exampleVi: 'Ví dụ: Nhiều hộp đồ uống ghép nhiều lớp giấy – nhựa – nhôm không thể tái chế tại các xưởng thông thường.',
          linkVi: 'Vì vậy, nút thắt lớn nằm ở khâu sản xuất và năng lực xử lý công nghiệp.',
        },
        body2: {
          pointVi: 'Đoạn 2 (Solutions): Luật Trách nhiệm nhà sản xuất mở rộng (EPR) + đầu tư nhà máy và thu gom tận cửa.',
          explainChain: {
            causeA: '(A) Chính phủ yêu cầu doanh nghiệp thiết kế bao bì đơn chất dễ tái chế và đóng quỹ tái chế.',
            mechanismB: '(B) Nguồn vốn này giúp xây thêm nhà máy xử lý hiện đại và triển khai xe thu gom tận cửa hằng tuần.',
            outcomeC: '(C) Khép kín vòng đời vật liệu, bảo tồn tài nguyên và thúc đẩy kinh tế tuần hoàn.',
          },
          exampleVi: 'Ví dụ: Khi bị đánh phí bao bì khó tái chế, nhiều hãng đồ uống đã chuyển sang dùng lon nhôm nguyên chất dễ thu hồi.',
          linkVi: 'Nhờ vậy, bài toán thiếu tái chế được giải quyết ngay từ nguồn sản xuất.',
        },
        conclusionVi:
          'Tóm lại, siết trách nhiệm thiết kế bao bì của doanh nghiệp kết hợp nâng cấp nhà máy và thu gom tận cửa sẽ nâng tỷ lệ tái chế lên bền vững.',
        templateFrames: {
          intro:
            'Recycling rates for paper, glass, and cans remain disappointingly low in many parts of the world. Beyond individual habits, this shortfall stems from complex packaging and a shortage of processing plants, requiring producer responsibility rules and upgraded collection networks.',
          body1:
            'Industrial and infrastructural barriers greatly restrict recycling capacity. Because [Cause A], local towns lacking [Mechanism B] end up sending [Outcome C].',
          body2:
            'Effective reform must target both manufacturers and waste systems. Authorities should require firms to [Cause A] while funding [Mechanism B], thereby building [Outcome C].',
          conclusion:
            'In conclusion, standardizing recyclable packaging alongside expanding processing plants and curbside pickup will decisively solve the recycling deficit.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Recycling of paper, glass, and cans is still too low in many nations. This happens because companies use hard-to-recycle packaging and cities lack good factories, so governments must regulate businesses and improve collection.',
            body1:
              'First, packaging design and weak factories block recycling. Because [Cause A], cities without [Mechanism B] still send [Outcome C].',
            body2:
              'To improve this, governments should push companies to help. Authorities can ask firms to [Cause A] and build [Mechanism B], supporting [Outcome C].',
            conclusion:
              'In conclusion, better packaging rules and modern recycling factories are key to protecting resources.',
          },
          '6.0-6.5': {
            intro:
              'Recycling rates for paper, glass, and cans remain disappointingly low in many parts of the world. Beyond individual habits, this shortfall stems from complex packaging and a shortage of processing plants, requiring producer responsibility rules and upgraded collection networks.',
            body1:
              'Industrial and infrastructural barriers greatly restrict recycling capacity. Because [Cause A], local towns lacking [Mechanism B] end up sending [Outcome C].',
            body2:
              'Effective reform must target both manufacturers and waste systems. Authorities should require firms to [Cause A] while funding [Mechanism B], thereby building [Outcome C].',
            conclusion:
              'In conclusion, standardizing recyclable packaging alongside expanding processing plants and curbside pickup will decisively solve the recycling deficit.',
          },
          '7.0-7.5': {
            intro:
              'Insufficient recovery of paper, glass, and metal remains an urgent challenge globally. Rather than blaming citizens alone, this deficit reflects unrecyclable multi-layer packaging and underfunded processing infrastructure, demanding corporate accountability and modernized municipal plants.',
            body1:
              'Systemic bottlenecks begin on factory production lines. Given [Cause A], municipalities lacking [Mechanism B] inevitably witness [Outcome C].',
            body2:
              'Solving this deficit entails enforcing extended producer responsibility. Requiring corporations to [Cause A] and financing [Mechanism B] accelerates [Outcome C].',
            conclusion:
              'In conclusion, reforming industrial packaging alongside upgrading processing facilities unlocks a viable circular economy.',
          },
        },
        translationScaffolds: {
          '01': 'Tỷ lệ tái chế giấy, thủy tinh và lon vẫn thấp đáng thất vọng ở nhiều nơi trên thế giới. Bên cạnh thói quen cá nhân, sự thiếu hụt này bắt nguồn từ bao bì phức tạp và thiếu nhà máy xử lý, đòi hỏi quy định trách nhiệm nhà sản xuất và mạng lưới thu gom nâng cấp.',
          '02': 'Những rào cản công nghiệp và hạ tầng hạn chế lớn năng lực tái chế. Vì doanh nghiệp dùng bao bì pha trộn nhiều lớp khó tách trong khi địa phương thiếu nhà máy xử lý hiện đại, vật liệu giá trị vẫn bị đưa ra bãi chôn lấp thay vì tái chế.',
          '03': 'Cải cách hiệu quả phải nhắm vào cả nhà sản xuất lẫn hệ thống thu gom. Chính quyền nên buộc doanh nghiệp dùng bao bì đơn chất dễ tái chế, đồng thời tài trợ nhà máy xử lý và thu gom tận cửa để xây dựng kinh tế tuần hoàn.',
          '04': 'Tóm lại, chuẩn hóa bao bì tái chế song song mở rộng nhà máy xử lý và thu gom tận cửa sẽ giải quyết triệt để sự thiếu hụt tái chế. Chính sách đồng bộ từ khâu sản xuất đến thu hồi giúp bảo tồn tài nguyên lâu dài.',
          '05': 'Hãy dịch cả bài 4 đoạn sang tiếng Anh chuẩn Band 6.5, làm rõ vai trò doanh nghiệp và hạ tầng xử lý.',
        },
      },
    ],
    independentPromptEn:
      'Plastic packaging is used for most supermarket products, creating serious waste problems. Why is plastic packaging overused, and what solutions can be implemented?',
    independentPromptVi:
      'Bao bì nhựa được dùng cho hầu hết sản phẩm siêu thị, gây rác thải nghiêm trọng. Vì sao bao bì nhựa bị lạm dụng và giải pháp là gì?',
  },
];
