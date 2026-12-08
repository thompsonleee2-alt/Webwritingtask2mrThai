import type { IELTSTopic } from '../types';
import { TIER_1_AND_2_TOPICS } from './topicsTier12.ts';
import { TIER_3_EXTRA_AND_TIER_4_TOPICS } from './topicsTier34.ts';

const CORE_TIER_3_TOPICS: IELTSTopic[] = [
  {
    id: 'topic-ai-automation',
    bandTier: '7.0-7.5',
    essayTypeKey: 'pos_neg',
    examSourceVi: 'Đề thi thật IELTS Quốc tế (Ngân hàng đề 2024–2025)',
    categoryVi: 'Công nghệ & Thị trường lao động',
    questionTypeVi: 'Positive or Negative Development (Opinion)',
    titleVi: 'Trí tuệ nhân tạo & Tự động hóa nơi làm việc',
    promptEn:
      'Artificial intelligence and automation are increasingly replacing human workers in many industries. Is this a positive or negative development?',
    promptVi:
      'Trí tuệ nhân tạo và tự động hóa đang ngày càng thay thế người lao động trong nhiều ngành công nghiệp. Đây là xu hướng tích cực hay tiêu cực?',
    keywords: ['artificial intelligence', 'automation', 'replacing human workers', 'positive or negative'],
    pitfallsVi: [
      'Liệt kê chung chung "AI tốt/xấu" mà không giải thích chuỗi nhân–quả A → B → C (vì sao mất việc lại dẫn tới tái phân bổ lao động hoặc bất bình đẳng).',
      'Sa đà vào ví dụ khoa học viễn tưởng thay vì bối cảnh kinh tế–xã hội thực tế (sản xuất, dịch vụ, tái đào tạo nhân lực).',
      'Thiếu lập trường rõ ràng (stance) ngay ở Mở bài và Kết bài.',
    ],
    backgroundKnowledgeVi: {
      title: 'Kiến thức nền: Kinh tế học Tự động hóa & Chuyển dịch Kỹ năng',
      summary:
        'Trong lịch sử các cuộc cách mạng công nghiệp, công nghệ thay thế các tác vụ lặp đi lặp lại (routine tasks) nhưng đồng thời nâng năng suất tổng thể (total factor productivity) và tạo ra các ngành nghề giá trị cao mới. Tuy nhiên, "khoảng trễ kỹ năng" (skills gap) trong ngắn hạn có thể làm tổn thương nhóm lao động phổ thông nếu thiếu chính sách tái đào tạo.',
      keyFacts: [
        'Tự động hóa giúp giảm sai sót thủ công và chi phí vận hành, tạo dư địa vốn để doanh nghiệp mở rộng sang dịch vụ sáng tạo và chăm sóc khách hàng.',
        'Nhóm lao động làm công việc lặp lại (nhập liệu, dây chuyền lắp ráp) chịu rủi ro thất nghiệp cơ cấu (structural unemployment) cao nhất.',
        'Chính sách đào tạo lại lực lượng lao động (workforce reskilling) và an sinh chuyển tiếp quyết định việc AI trở thành đòn bẩy thịnh vượng hay nguồn cơn phân hóa.',
      ],
    },
    vocabList: [
      // Tier 1 (1-20): Band 6.0 - 6.5 Core Academic
      {
        id: 'ai-v1',
        stt: 1,
        term: 'replace human labor',
        ipa: '/rɪˈpleɪs ˈhjuː.mən ˈleɪ.bər/',
        pos: 'phr',
        meaningVi: 'thay thế sức lao động con người',
        exampleEn: 'Automated machines increasingly replace human labor in assembly plants.',
        exampleVi: 'Máy móc tự động ngày càng thay thế sức lao động con người trong các nhà máy lắp ráp.',
      },
      {
        id: 'ai-v2',
        stt: 2,
        term: 'repetitive tasks',
        ipa: '/rɪˈpet.ɪ.tɪv tɑːsks/',
        pos: 'n',
        meaningVi: 'các công việc lặp đi lặp lại',
        exampleEn: 'Software tools can handle repetitive tasks faster than office clerks.',
        exampleVi: 'Công cụ phần mềm có thể xử lý các công việc lặp đi lặp lại nhanh hơn nhân viên văn phòng.',
      },
      {
        id: 'ai-v3',
        stt: 3,
        term: 'boost productivity',
        ipa: '/buːst ˌprɒd.ʌkˈtɪv.ə.ti/',
        pos: 'phr',
        meaningVi: 'thúc đẩy năng suất lao động',
        exampleEn: 'Smart factories boost productivity while lowering error rates.',
        exampleVi: 'Các nhà máy thông minh thúc đẩy năng suất đồng thời giảm tỷ lệ sai sót.',
      },
      {
        id: 'ai-v4',
        stt: 4,
        term: 'job displacement',
        ipa: '/dʒɒb dɪˈspleɪs.mənt/',
        pos: 'n',
        meaningVi: 'sự dịch chuyển / mất việc làm',
        exampleEn: 'Rapid digitization often causes temporary job displacement for manual workers.',
        exampleVi: 'Số hóa nhanh thường gây mất việc làm tạm thời cho lao động chân tay.',
      },
      {
        id: 'ai-v5',
        stt: 5,
        term: 'workforce reskilling',
        ipa: '/ˈwɜːk.fɔːs ˌriːˈskɪl.ɪŋ/',
        pos: 'n',
        meaningVi: 'tái đào tạo kỹ năng lực lượng lao động',
        exampleEn: 'Governments must allocate funding to continuous workforce reskilling.',
        exampleVi: 'Chính phủ cần phân bổ ngân sách cho việc tái đào tạo lực lượng lao động liên tục.',
      },
      {
        id: 'ai-v6',
        stt: 6,
        term: 'cut operating costs',
        ipa: '/kʌt ˈɒp.ə.reɪ.tɪŋ kɒsts/',
        pos: 'phr',
        meaningVi: 'cắt giảm chi phí vận hành',
        exampleEn: 'Companies adopt robotics to cut operating costs and stay competitive.',
        exampleVi: 'Doanh nghiệp ứng dụng robot để cắt giảm chi phí vận hành và duy trì sức cạnh tranh.',
      },
      {
        id: 'ai-v7',
        stt: 7,
        term: 'phase out',
        ipa: '/feɪz aʊt/',
        pos: 'phrasal v',
        meaningVi: 'loại bỏ dần theo lộ trình',
        exampleEn: 'Factories are beginning to phase out hazardous manual tasks.',
        exampleVi: 'Các nhà máy đang bắt đầu loại bỏ dần những công việc thủ công nguy hiểm.',
      },
      {
        id: 'ai-v8',
        stt: 8,
        term: 'widen the income gap',
        ipa: '/ˈwaɪ.dən ði ˈɪŋ.kʌm ɡæp/',
        pos: 'phr',
        meaningVi: 'nới rộng khoảng cách thu nhập',
        exampleEn: 'Unchecked automation may widen the income gap between skilled and unskilled staff.',
        exampleVi: 'Tự động hóa thiếu kiểm soát có thể nới rộng khoảng cách thu nhập giữa nhân sự có tay nghề và phổ thông.',
      },
      {
        id: 'ai-v9',
        stt: 9,
        term: 'create new employment avenues',
        ipa: '/kriˈeɪt njuː ɪmˈplɔɪ.mənt ˈæv.ə.njuːz/',
        pos: 'phr',
        meaningVi: 'tạo ra hướng việc làm mới',
        exampleEn: 'Emerging technologies create new employment avenues in data management.',
        exampleVi: 'Công nghệ mới nổi tạo ra nhiều hướng việc làm mới trong quản trị dữ liệu.',
      },
      {
        id: 'ai-v10',
        stt: 10,
        term: 'rely heavily on',
        ipa: '/rɪˈlaɪ ˈhev.ɪ.li ɒn/',
        pos: 'prep phr',
        meaningVi: 'phụ thuộc nặng nề vào',
        exampleEn: 'Modern logistics centers rely heavily on automated sorting belts.',
        exampleVi: 'Các trung tâm kho vận hiện đại phụ thuộc nhiều vào băng chuyền phân loại tự động.',
      },
      {
        id: 'ai-v11',
        stt: 11,
        term: 'structural unemployment',
        ipa: '/ˈstrʌk.tʃər.əl ˌʌn.ɪmˈplɔɪ.mənt/',
        pos: 'n',
        meaningVi: 'thất nghiệp cơ cấu (do thay đổi công nghệ)',
        exampleEn: 'Without training subsidies, automation can trigger structural unemployment.',
        exampleVi: 'Nếu thiếu trợ cấp đào tạo, tự động hóa có thể châm ngòi cho thất nghiệp cơ cấu.',
      },
      {
        id: 'ai-v12',
        stt: 12,
        term: 'adapt to technological shifts',
        ipa: '/əˈdæpt tuː ˌtek.nəˈlɒdʒ.ɪ.kəl ʃɪfts/',
        pos: 'phr',
        meaningVi: 'thích nghi với các chuyển dịch công nghệ',
        exampleEn: 'Older employees often struggle to adapt to technological shifts rapidly.',
        exampleVi: 'Nhân sự lớn tuổi thường chật vật thích nghi nhanh với chuyển dịch công nghệ.',
      },
      {
        id: 'ai-v13',
        stt: 13,
        term: 'improve workplace safety',
        ipa: '/ɪmˈpruːv ˈwɜːk.pleɪs ˈseɪf.ti/',
        pos: 'phr',
        meaningVi: 'cải thiện an toàn nơi làm việc',
        exampleEn: 'Deploying robots in mining helps improve workplace safety dramatically.',
        exampleVi: 'Triển khai robot trong khai khoáng giúp cải thiện rõ rệt an toàn lao động.',
      },
      {
        id: 'ai-v14',
        stt: 14,
        term: 'vocational training programs',
        ipa: '/vəʊˈkeɪ.ʃən.əl ˈtreɪ.nɪŋ ˈprəʊ.ɡræmz/',
        pos: 'n',
        meaningVi: 'các chương trình đào tạo nghề',
        exampleEn: 'Public vocational training programs help laid-off workers re-enter the market.',
        exampleVi: 'Các chương trình đào tạo nghề công lập giúp người mất việc quay lại thị trường.',
      },
      {
        id: 'ai-v15',
        stt: 15,
        term: 'human creativity and empathy',
        ipa: '/ˈhjuː.mən ˌkriː.eɪˈtɪv.ə.ti ənd ˈem.pə.θi/',
        pos: 'n',
        meaningVi: 'sự sáng tạo và thấu cảm của con người',
        exampleEn: 'Algorithms still cannot replicate genuine human creativity and empathy.',
        exampleVi: 'Thuật toán vẫn chưa thể sao chép trọn vẹn sự sáng tạo và thấu cảm của con người.',
      },
      {
        id: 'ai-v16',
        stt: 16,
        term: 'operational efficiency',
        ipa: '/ˌɒp.əˈreɪ.ʃən.əl ɪˈfɪʃ.ən.si/',
        pos: 'n',
        meaningVi: 'hiệu suất vận hành',
        exampleEn: 'Deploying intelligent robotics boosts operational efficiency across supply chains.',
        exampleVi: 'Triển khai robot thông minh giúp nâng cao hiệu suất vận hành xuyên suốt chuỗi cung ứng.',
      },
      {
        id: 'ai-v17',
        stt: 17,
        term: 'social safety nets',
        ipa: '/ˈsəʊ.ʃəl ˈseɪf.ti nets/',
        pos: 'n',
        meaningVi: 'mạng lưới an sinh xã hội',
        exampleEn: 'Strong social safety nets protect families during career transitions.',
        exampleVi: 'Mạng lưới an sinh xã hội vững chắc bảo vệ các gia đình trong giai đoạn chuyển nghề.',
      },
      {
        id: 'ai-v18',
        stt: 18,
        term: 'long-term economic growth',
        ipa: '/lɒŋ tɜːm ˌiː.kəˈnɒm.ɪk ɡrəʊθ/',
        pos: 'n',
        meaningVi: 'tăng trưởng kinh tế dài hạn',
        exampleEn: 'Higher industrial output supports long-term economic growth for nations.',
        exampleVi: 'Sản lượng công nghiệp cao hơn hỗ trợ tăng trưởng kinh tế dài hạn cho quốc gia.',
      },
      {
        id: 'ai-v19',
        stt: 19,
        term: 'provided that',
        ipa: '/prəˈvaɪ.dɪd ðæt/',
        pos: 'pattern',
        meaningVi: 'với điều kiện là (nhấn mạnh điều kiện)',
        exampleEn: 'Automation fosters prosperity provided that inclusive education policies are enacted.',
        exampleVi: 'Tự động hóa thúc đẩy thịnh vượng với điều kiện các chính sách giáo dục bao trùm được ban hành.',
      },
      {
        id: 'ai-v20',
        stt: 20,
        term: 'outweigh the drawbacks',
        ipa: '/ˌaʊtˈweɪ ðə ˈdrɔː.bæks/',
        pos: 'phr',
        meaningVi: 'vượt trội hơn những mặt hạn chế',
        exampleEn: 'Overall, the productivity benefits outweigh the drawbacks of short-term disruption.',
        exampleVi: 'Nhìn chung, lợi ích năng suất vượt trội hơn những bất cập xáo trộn ngắn hạn.',
      },
      // Tier 2 (21-25): Band 7.0 - 7.5 C1 Precision
      {
        id: 'ai-v21',
        stt: 21,
        term: 'proliferation of',
        ipa: '/prəˌlɪf.əˈreɪ.ʃən əv/',
        pos: 'prep phr',
        meaningVi: 'sự gia tăng nhanh chóng của',
        exampleEn: 'The proliferation of automation has reshaped modern manufacturing.',
        exampleVi: 'Sự gia tăng nhanh chóng của tự động hóa đã định hình lại ngành sản xuất hiện đại.',
      },
      {
        id: 'ai-v22',
        stt: 22,
        term: 'render redundant',
        ipa: '/ˈren.dər rɪˈdʌn.dənt/',
        pos: 'pattern',
        meaningVi: 'làm cho trở nên dư thừa / lỗi thời',
        exampleEn: 'Algorithmic software may render clerical roles redundant within a decade.',
        exampleVi: 'Phần mềm thuật toán có thể khiến các vị trí văn thư trở nên dư thừa trong một thập kỷ.',
      },
      {
        id: 'ai-v23',
        stt: 23,
        term: 'high-value cognitive roles',
        ipa: '/haɪ ˈvæl.juː ˈkɒɡ.nə.tɪv rəʊlz/',
        pos: 'n',
        meaningVi: 'các vai trò tư duy giá trị cao',
        exampleEn: 'Displaced employees can transition into high-value cognitive roles like data auditing.',
        exampleVi: 'Nhân sự bị thay thế có thể chuyển sang các vai trò tư duy giá trị cao như kiểm toán dữ liệu.',
      },
      {
        id: 'ai-v24',
        stt: 24,
        term: 'mitigate the adverse repercussions',
        ipa: '/ˈmɪt.ɪ.ɡeɪt ði ˈæd.vɜːs ˌriː.pəˈkʌʃ.ənz/',
        pos: 'phr',
        meaningVi: 'giảm nhẹ các hệ lụy tiêu cực',
        exampleEn: 'Targeted grants help mitigate the adverse repercussions of rapid digitization.',
        exampleVi: 'Các khoản trợ cấp mục tiêu giúp giảm nhẹ những hệ lụy tiêu cực của số hóa nhanh.',
      },
      {
        id: 'ai-v25',
        stt: 25,
        term: 'bridge the digital divide',
        ipa: '/brɪdʒ ðə ˈdɪdʒ.ɪ.təl dɪˈvaɪd/',
        pos: 'phr',
        meaningVi: 'thu hẹp khoảng cách số',
        exampleEn: 'Adult learning centers bridge the digital divide across rural communities.',
        exampleVi: 'Trung tâm học tập cộng đồng giúp thu hẹp khoảng cách số tại vùng nông thôn.',
      },
      // Tier 3 (26-30): Band 8.0 - 9.0 C2 Sophisticated Lexis
      {
        id: 'ai-v26',
        stt: 26,
        term: 'precipitate socio-economic friction',
        ipa: '/prɪˈsɪp.ɪ.teɪt ˌsəʊ.si.əʊˌiː.kəˈnɒm.ɪk ˈfrɪk.ʃən/',
        pos: 'phr',
        meaningVi: 'châm ngòi cho căng thẳng kinh tế–xã hội',
        exampleEn: 'Abrupt layoffs can precipitate socio-economic friction in industrial towns.',
        exampleVi: 'Sa thải đột ngột có thể châm ngòi căng thẳng kinh tế–xã hội tại các đô thị công nghiệp.',
      },
      {
        id: 'ai-v27',
        stt: 27,
        term: 'technological dividends',
        ipa: '/ˌtek.nəˈlɒdʒ.ɪ.kəl ˈdɪv.ɪ.dendz/',
        pos: 'n',
        meaningVi: 'thành quả kinh tế từ công nghệ',
        exampleEn: 'Progressive taxation ensures technological dividends are shared broadly.',
        exampleVi: 'Thuế lũy tiến đảm bảo thành quả công nghệ được phân bổ rộng rãi.',
      },
      {
        id: 'ai-v28',
        stt: 28,
        term: 'augment rather than supplant',
        ipa: '/ɔːɡˈment ˈrɑː.ðər ðæn səˈplɑːnt/',
        pos: 'pattern',
        meaningVi: 'bổ trợ thay vì thay thế hoàn toàn',
        exampleEn: 'Well-designed AI tools augment rather than supplant human judgment.',
        exampleVi: 'Công cụ AI thiết kế tốt sẽ bổ trợ thay vì thay thế hoàn toàn phán đoán con người.',
      },
      {
        id: 'ai-v29',
        stt: 29,
        term: 'polarize the labor market',
        ipa: '/ˈpəʊ.lə.raɪz ðə ˈleɪ.bər ˈmɑː.kɪt/',
        pos: 'phr',
        meaningVi: 'phân cực thị trường lao động',
        exampleEn: 'Middle-tier job losses threaten to polarize the labor market further.',
        exampleVi: 'Mất việc ở phân khúc trung bình đe dọa phân cực thị trường lao động sâu hơn.',
      },
      {
        id: 'ai-v30',
        stt: 30,
        term: 'catalyze shared prosperity',
        ipa: '/ˈkæt.əl.aɪz ʃeəd prɒsˈper.ə.ti/',
        pos: 'phr',
        meaningVi: 'thúc đẩy sự thịnh vượng chung',
        exampleEn: 'Inclusive retraining turns automation into a force to catalyze shared prosperity.',
        exampleVi: 'Đào tạo lại bao trùm biến tự động hóa thành động lực thúc đẩy thịnh vượng chung.',
      },
    ],
    approaches: [
      {
        id: 'approach-balanced',
        titleVi: 'Hướng 1: Tích cực có điều kiện (Balanced — Nghiêng Tích cực)',
        stanceEn:
          'While short-term displacement poses undeniable risks, I believe AI automation is predominantly a positive development provided that workforce reskilling is prioritized.',
        stanceVi:
          'Tuy gây rủi ro mất việc ngắn hạn, đây nhìn chung là xu hướng tích cực với điều kiện ưu tiên tái đào tạo nhân lực.',
        introVi:
          'Giới thiệu sự gia tăng nhanh chóng của AI & tự động hóa đang thay thế lao động. Nêu quan điểm: dù tồn tại rủi ro thất nghiệp cơ cấu ngắn hạn, đây vẫn là bước tiến tích cực nếu đi kèm chính sách tái đào tạo.',
        body1: {
          pointVi: 'Thừa nhận mặt trái ngắn hạn: tự động hóa gây áp lực mất việc lên lao động phổ thông.',
          explainChain: {
            causeA: '(A) Máy móc và phần mềm thuật toán đảm nhận công việc lặp đi lặp lại với chi phí thấp hơn con người.',
            mechanismB: '(B) Doanh nghiệp loại bỏ dần các vị trí thủ công và khiến nhiều kỹ năng truyền thống trở nên dư thừa.',
            outcomeC: '(C) Hệ quả là tình trạng thất nghiệp cơ cấu gia tăng và nới rộng khoảng cách thu nhập giữa chủ công nghệ và người lao động.',
          },
          exampleVi:
            'Ví dụ: Trong ngành bán lẻ và kho vận, hệ thống tự thanh toán và robot phân loại đã thu hẹp đáng kể nhu cầu tuyển thu ngân và nhân viên đóng gói.',
          linkVi: 'Vì thế, thiếu sự can thiệp kịp thời sẽ khiến quá trình chuyển dịch này gây bất ổn xã hội.',
        },
        body2: {
          pointVi: 'Khẳng định giá trị tích cực dài hạn: AI nâng năng suất và giải phóng con người sang việc sáng tạo.',
          explainChain: {
            causeA: '(A) Tự động hóa tối ưu hóa hiệu suất vận hành 24/7 và giảm thiểu sai sót kỹ thuật.',
            mechanismB: '(B) Nhờ tiết kiệm chi phí và loại bỏ các tác vụ nguy hiểm, doanh nghiệp tái đầu tư vào mở rộng dịch vụ và đào tạo lại nhân sự.',
            outcomeC: '(C) Người lao động dịch chuyển lên các vai trò tư duy giá trị cao, qua đó nâng chuẩn sống chung của toàn xã hội.',
          },
          exampleVi:
            'Ví dụ: Tại các quốc gia như Singapore, chương trình trợ cấp SkillsFuture giúp công nhân sản xuất chuyển sang vận hành và bảo trì hệ thống số.',
          linkVi: 'Do đó, khi được dẫn dắt bởi giáo dục bao trùm, AI đóng vai trò động lực tăng trưởng bền vững.',
        },
        conclusionVi:
          'Khẳng định lại: dù tự động hóa kéo theo thách thức việc làm trước mắt, lợi ích dài hạn về năng suất và chất lượng công việc vượt trội hơn, với điều kiện chính phủ giảm nhẹ hệ lụy qua tái đào tạo.',
        templateFrames: {
          intro:
            'In recent decades, the proliferation of [Topic Noun] has fundamentally transformed [Context]. Although some express concern over [Counter-argument], I contend that this shift is largely positive provided that [Condition].',
          body1:
            'Admittedly, the rapid adoption of automation can generate short-term socio-economic friction. This occurs because [Cause A], which compels firms to [Mechanism B], ultimately resulting in [Outcome C]. For instance, [Concrete Example]. Consequently, without protective policies, vulnerable workers face prolonged displacement.',
          body2:
            'Nevertheless, the long-term economic dividends of intelligent technology far outweigh these transitional costs. By [Cause A], enterprises can [Mechanism B], thereby enabling workers to transition into [Outcome C]. A compelling illustration of this is [Concrete Example]. Therefore, proactive reskilling turns technological disruption into shared prosperity.',
          conclusion:
            'In conclusion, while automation inevitably displaces routine labor in the short run, its capacity to elevate efficiency and human potential makes it a predominantly positive trajectory, provided stakeholders mitigate adverse repercussions through continuous education.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Today, artificial intelligence and robots are replacing human workers in [Context]. Even though this causes [Counter-argument], I believe it is a positive change if [Condition].',
            body1:
              'First, using machines at work can make some people lose their jobs. Because [Cause A], companies decide to [Mechanism B], and this leads to [Outcome C]. For example, [Concrete Example].',
            body2:
              'Second, new technology brings many long-term benefits to society. When [Cause A], businesses can [Mechanism B], helping workers move to [Outcome C]. For example, [Concrete Example].',
            conclusion:
              'In conclusion, although automation causes short-term job loss, it is mostly positive because it improves safety and productivity when governments support retraining.',
          },
          '6.0-6.5': {
            intro:
              'Nowadays, artificial intelligence and robots are replacing human labor in [Context]. Although this change causes [Counter-argument], I believe it is a positive development if [Condition].',
            body1:
              'On the one hand, using machines at work can create job problems for some employees. Because [Cause A], companies decide to [Mechanism B], and this leads to [Outcome C]. For example, [Concrete Example]. As a result, workers without new skills may lose their income.',
            body2:
              'On the other hand, modern technology brings important long-term benefits to society. When [Cause A], businesses can [Mechanism B], which helps staff move into [Outcome C]. A good example is [Concrete Example]. Therefore, the benefits outweigh the drawbacks when training is provided.',
            conclusion:
              'In conclusion, although automation creates short-term job displacement, it is mostly positive because it boosts productivity and safety, provided that governments support workforce reskilling.',
          },
          '7.0-7.5': {
            intro:
              'In recent years, the proliferation of [Topic Noun] has reshaped [Context]. Although some raise valid concerns regarding [Counter-argument], I contend that this transition is largely positive provided that [Condition].',
            body1:
              'Admittedly, rapid automation can trigger noticeable difficulties for routine workers. This happens because [Cause A], which compels corporations to [Mechanism B], ultimately leading to [Outcome C]. For instance, [Concrete Example]. Consequently, failing to support vulnerable staff may widen the income gap.',
            body2:
              'Nevertheless, the long-term advantages of intelligent systems clearly outweigh these hurdles. By improving [Cause A], firms are able to [Mechanism B], allowing employees to pursue [Outcome C]. A notable example is [Concrete Example]. Hence, well-planned training turns technological change into sustainable growth.',
            conclusion:
              'In conclusion, while automation inevitably reduces demand for manual work, its potential to enhance efficiency and create new employment avenues makes it a positive trend, provided policymakers invest in reskilling.',
          },
          '8.0-9.0': {
            intro:
              'In recent decades, the relentless proliferation of [Topic Noun] has fundamentally restructured [Context]. While critics warn that such disruption may precipitate [Counter-argument], I maintain that it constitutes a predominantly positive trajectory provided that [Condition].',
            body1:
              'Admittedly, unbridled technological substitution can precipitate acute socio-economic friction. Given that [Cause A], profit-driven enterprises routinely [Mechanism B], thereby culminating in [Outcome C]. A case in point is [Concrete Example]. Left unaddressed, this dynamic threatens to polarize the labor market.',
            body2:
              'Nevertheless, the structural technological dividends of AI far outweigh these transitional dislocations. By harnessing [Cause A], organizations can [Mechanism B], thus empowering displaced personnel to pivot toward [Outcome C]. Illustrative of this is [Concrete Example]. Ultimately, strategic retraining ensures that intelligent systems augment rather than supplant human potential.',
            conclusion:
              'In conclusion, notwithstanding short-term structural unemployment, automation represents a constructive evolution for modern economies, provided governments and industries collaborate to catalyze shared prosperity.',
          },
        },
        translationScaffolds: {
          '01': 'Trong những thập kỷ gần đây, sự gia tăng nhanh chóng của trí tuệ nhân tạo và tự động hóa đã định hình lại thị trường lao động toàn cầu. Mặc dù xu hướng này có thể gây ra thất nghiệp cơ cấu trong ngắn hạn, tôi tin rằng đây nhìn chung là một sự phát triển tích cực với điều kiện các chính phủ ưu tiên tái đào tạo kỹ năng lực lượng lao động.',
          '02': 'Phải thừa nhận rằng việc ứng dụng tự động hóa nhanh chóng có thể tạo ra xáo trộn xã hội đối với nhóm lao động phổ thông. Khi máy móc đảm nhận các quy trình lặp đi lặp lại với chi phí thấp, doanh nghiệp có xu hướng loại bỏ dần các công việc thủ công và làm cho nhiều kỹ năng truyền thống trở nên dư thừa. Hệ quả là thu nhập của nhóm lao động dễ bị tổn thương bị sụt giảm, từ đó nới rộng khoảng cách thu nhập. Chẳng hạn, tại các trung tâm kho vận hiện đại, robot phân loại đã thay thế hàng loạt nhân viên đóng gói.',
          '03': 'Tuy nhiên, lợi ích dài hạn về năng suất của trí tuệ nhân tạo vượt trội hơn những thách thức chuyển tiếp này. Bằng cách vận hành chính xác liên tục, công nghệ giúp doanh nghiệp nâng cao hiệu suất vận hành và cắt giảm rủi ro tai nạn lao động. Nhờ nguồn lực tài chính được giải phóng, các công ty và chính phủ có thể đầu tư vào tái đào tạo lực lượng lao động để nhân sự chuyển dịch sang các vai trò tư duy giá trị cao như phân tích dữ liệu hay điều phối hệ thống. Ví dụ, mô hình trợ cấp học nghề tại Singapore đã giúp hàng nghìn công nhân thích nghi thành công với kinh tế số.',
          '04': 'Tóm lại, dù tự động hóa không tránh khỏi việc thu hẹp một số vị trí truyền thống trước mắt, tôi vẫn cho rằng đây là một bước tiến tích cực cho tương lai công việc. Về dài hạn, chính phủ và doanh nghiệp cần phối hợp đầu tư vào mạng lưới tái đào tạo liên tục nhằm giảm nhẹ các hệ lụy tiêu cực.',
          '05': 'Hãy viết hoàn chỉnh cả bài gồm 4 đoạn (Mở bài, Thân bài 01, Thân bài 02, Kết luận) bằng tiếng Anh học thuật, kết nối mượt mà toàn bộ dàn ý PEEL + chuỗi lập luận A → B → C ở trên và sử dụng tối thiểu 6 từ/cụm collocation đã học trong Giai đoạn 00B.',
        },
      },
      {
        id: 'approach-critical',
        titleVi: 'Hướng 2: Nghiêng Tiêu cực (Nếu thiếu khung pháp lý bảo vệ lao động)',
        stanceEn:
          'Despite productivity gains, unchecked AI replacement represents a predominantly negative development as it erodes job security and deepens inequality.',
        stanceVi:
          'Dù tăng năng suất, việc AI thay thế con người thiếu kiểm soát là xu hướng tiêu cực vì xói mòn an sinh việc làm và gia tăng bất bình đẳng.',
        introVi:
          'Nêu bối cảnh AI thay thế nhân sự trong nhiều lĩnh vực. Khẳng định quan điểm: bất chấp hiệu quả kinh tế cho doanh nghiệp, sự thay thế ồ ạt này mang tính tiêu cực vì gây thất nghiệp cơ cấu và bất ổn xã hội.',
        body1: {
          pointVi: 'Lý do 1: Tốc độ thay thế của AI nhanh hơn khả năng thích ứng kỹ năng của con người.',
          explainChain: {
            causeA: '(A) Các mô hình AI thế hệ mới tự động hóa cả công việc văn phòng lẫn sản xuất chỉ trong vài năm.',
            mechanismB: '(B) Người lao động trung niên không kịp tái đào tạo kỹ năng, khiến kinh nghiệm tích lũy trở nên dư thừa.',
            outcomeC: '(C) Điều này dẫn tới thất nghiệp cơ cấu kéo dài và khủng hoảng tâm lý, tài chính ở tầng lớp trung lưu.',
          },
          exampleVi:
            'Ví dụ: Nhiều hãng dịch vụ khách hàng cắt giảm phần lớn tổng đài viên ngay sau khi triển khai trợ lý ảo tự động.',
          linkVi: 'Rõ ràng, nhịp độ chuyển dịch quá gấp gáp khiến thị trường lao động không kịp hấp thụ.',
        },
        body2: {
          pointVi: 'Lý do 2: Lợi nhuận từ tự động hóa tập trung vào thiểu số tập đoàn công nghệ.',
          explainChain: {
            causeA: '(A) Doanh nghiệp cắt giảm quỹ lương để tối đa hóa hiệu suất vận hành và biên lợi nhuận.',
            mechanismB: '(B) Giá trị kinh tế chuyển dịch từ tiền lương lao động sang chủ sở hữu vốn và thuật toán.',
            outcomeC: '(C) Hệ quả tất yếu là nới rộng khoảng cách thu nhập và suy giảm sức mua bền vững của nền kinh tế.',
          },
          exampleVi:
            'Ví dụ: Thu nhập thực tế của lao động không có bằng đại học tại nhiều nước phát triển bị đình trệ trong khi định giá các hãng công nghệ tăng vọt.',
          linkVi: 'Vì vậy, sự thịnh vượng chỉ mang tính cục bộ thay vì lan tỏa cho cộng đồng.',
        },
        conclusionVi:
          'Tóm lại, khi lợi ích năng suất không được phân phối công bằng và người lao động bị bỏ lại phía sau, làn sóng thay thế nhân sự bằng AI là một bước lùi đáng lo ngại.',
        templateFrames: {
          intro:
            'The accelerating integration of AI into workplaces has sparked intense debate. While proponents highlight efficiency, I view this trend as largely negative because it threatens employment stability and social equity.',
          body1:
            'First and foremost, technological displacement outpaces human adaptability. Because [Cause A], displaced workers find it nearly impossible to [Mechanism B], which inevitably triggers [Outcome C]. For instance, [Example].',
          body2:
            'Furthermore, automated productivity disproportionately rewards capital owners. When corporations [Cause A], economic value shifts toward [Mechanism B], thereby [Outcome C]. As a result, societal cohesion weakens.',
          conclusion:
            'In conclusion, unless strict regulatory safeguards are enforced, replacing human labor with AI remains a detrimental trend that undermines livelihoods and widens inequality.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Today, artificial intelligence is taking over many jobs from people. Even though it makes work faster, I think this is a negative trend because it causes job loss and unfair income.',
            body1:
              'First, technology changes too fast for many workers. Because [Cause A], older workers cannot [Mechanism B], and this causes [Outcome C]. For example, [Example].',
            body2:
              'Second, profits from machines mostly go to big companies. When firms [Cause A], money goes to [Mechanism B], which leads to [Outcome C].',
            conclusion:
              'In conclusion, without strong rules to protect workers, replacing people with AI is a negative development.',
          },
          '6.0-6.5': {
            intro:
              'Today, artificial intelligence is taking over many jobs from human workers. Although it makes factories faster, I think this trend is mainly negative because it causes unemployment and inequality.',
            body1:
              'Firstly, technology changes too quickly for ordinary workers to follow. Because [Cause A], older employees cannot easily [Mechanism B], which leads to [Outcome C]. For example, [Example].',
            body2:
              'Secondly, the profits from automation mostly go to big company owners. When businesses [Cause A], money moves toward [Mechanism B], causing [Outcome C]. Therefore, society becomes less equal.',
            conclusion:
              'In conclusion, without strong government protection, replacing human workers with AI is a negative trend for most working families.',
          },
          '7.0-7.5': {
            intro:
              'The accelerating integration of AI into workplaces has sparked intense debate. While proponents highlight efficiency, I view this trend as largely negative because it threatens employment stability and social equity.',
            body1:
              'First and foremost, technological displacement outpaces human adaptability. Because [Cause A], displaced workers find it nearly impossible to [Mechanism B], which inevitably triggers [Outcome C]. For instance, [Example].',
            body2:
              'Furthermore, automated productivity disproportionately rewards capital owners. When corporations [Cause A], economic value shifts toward [Mechanism B], thereby [Outcome C]. As a result, societal cohesion weakens.',
            conclusion:
              'In conclusion, unless strict regulatory safeguards are enforced, replacing human labor with AI remains a detrimental trend that undermines livelihoods and widens inequality.',
          },
          '8.0-9.0': {
            intro:
              'The wholesale substitution of human labor by artificial intelligence has provoked widespread apprehension. Notwithstanding undeniable gains in output, I contend that unchecked automation is fundamentally detrimental as it erodes job security and polarizes wealth.',
            body1:
              'Foremost among these drawbacks is that algorithmic disruption outstrips human adaptability. Inasmuch as [Cause A], mid-career personnel rarely manage to [Mechanism B], precipitating [Outcome C]. Illustrative of this is [Example].',
            body2:
              'Equally concerning is the concentration of technological dividends among capital holders. By aggressively [Cause A], conglomerates redirect value toward [Mechanism B], ultimately [Outcome C]. Consequently, middle-class purchasing power steadily contracts.',
            conclusion:
              'In conclusion, absent robust distributive policies, allowing AI to supplant human workers at scale represents a socially regressive trajectory.',
          },
        },
        translationScaffolds: {
          '01': 'Sự gia tăng nhanh chóng của trí tuệ nhân tạo trong môi trường làm việc đang làm dấy lên nhiều tranh luận gay gắt. Dù mang lại lợi ích về hiệu suất vận hành, tôi cho rằng việc thay thế con người bằng AI là một xu hướng tiêu cực vì nó gây ra thất nghiệp cơ cấu và nới rộng khoảng cách thu nhập.',
          '02': 'Trước hết, tốc độ tự động hóa đang vượt xa khả năng thích ứng của người lao động. Do các hệ thống thuật toán có thể xử lý cả công việc văn phòng lẫn sản xuất với chi phí thấp, doanh nghiệp nhanh chóng loại bỏ dần các vị trí truyền thống và làm cho kỹ năng của nhân sự lâu năm trở nên dư thừa. Hệ quả là hàng triệu lao động rơi vào tình trạng thất nghiệp cơ cấu kéo dài vì thiếu điều kiện tái đào tạo kỹ năng kịp thời. Chẳng hạn, nhiều công ty viễn thông đã cắt giảm mạnh đội ngũ tổng đài viên sau khi triển khai hệ thống trả lời tự động.',
          '03': 'Bên cạnh đó, lợi nhuận từ tự động hóa thường tập trung vào một nhóm nhỏ các tập đoàn sở hữu công nghệ. Khi doanh nghiệp tối ưu hóa hiệu suất vận hành bằng cách cắt giảm quỹ lương, dòng tiền tích lũy sẽ chảy về giới chủ đầu tư thay vì phân bổ cho người lao động. Quá trình này tiếp tục nới rộng khoảng cách thu nhập và làm suy yếu sức mua nội địa của nền kinh tế. Thực tế cho thấy thu nhập của nhóm lao động phổ thông tại nhiều đô thị lớn gần như dậm chân tại chỗ bất chấp tăng trưởng công nghệ.',
          '04': 'Tóm lại, bất chấp những bước nhảy vọt về năng suất, việc để AI thay thế ồ ạt lực lượng lao động là một sự phát triển tiêu cực đối với an sinh xã hội. Các nhà hoạch định chính sách cần sớm ban hành khung pháp lý bảo vệ người lao động và phân phối công bằng thành quả công nghệ.',
          '05': 'Hãy viết hoàn chỉnh cả bài gồm 4 đoạn bằng tiếng Anh học thuật, giữ vững lập trường phê phán có lý lẽ A → B → C chặt chẽ và sử dụng tự nhiên các từ vựng mục tiêu đã học.',
        },
      },
      {
        id: 'approach-optimistic',
        titleVi: 'Hướng 3: Đồng ý tích cực mạnh mẽ (Tự động hóa giải phóng con người & tạo ngành mới)',
        stanceEn:
          'Replacing routine human labor with AI is an overwhelmingly positive evolution that eliminates hazardous toil, elevates economic output, and unlocks higher-value creative careers.',
        stanceVi:
          'Việc AI thay thế lao động lặp lại là bước tiến hoàn toàn tích cực vì loại bỏ công việc nguy hiểm, nâng cao năng suất kinh tế và mở ra nhiều nghề sáng tạo giá trị cao.',
        introVi:
          'Giới thiệu xu hướng AI thay thế nhiều công việc của con người. Khẳng định lập trường tích cực dứt khoát: tự động hóa giải phóng sức lao động và nâng cao chất lượng sống.',
        body1: {
          pointVi: 'Luận điểm 1: Máy móc đảm nhận công việc nặng nhọc, độc hại và giúp giảm sai sót.',
          explainChain: {
            causeA: '(A) Robot và phần mềm AI làm việc chính xác 24/7 trong nhà máy, hầm mỏ và dây chuyền hóa chất.',
            mechanismB: '(B) Con người được rút khỏi môi trường nguy hiểm và các tác vụ lặp đi lặp lại nhàm chán.',
            outcomeC: '(C) Tai nạn lao động giảm mạnh đồng thời năng suất và chất lượng sản phẩm tăng vượt bậc.',
          },
          exampleVi: 'Ví dụ: Các cánh tay robot trong ngành ô tô thay công nhân hàn xì ở nhiệt độ cao và nâng độ chính xác lắp ráp.',
          linkVi: 'Rõ ràng, tự động hóa bảo vệ sức khỏe người lao động và tạo ra nhiều của cải hơn.',
        },
        body2: {
          pointVi: 'Luận điểm 2: Năng suất tăng giúp hạ giá thành dịch vụ và sinh ra nhiều ngành nghề mới.',
          explainChain: {
            causeA: '(A) Chi phí sản xuất và vận hành bằng AI giảm xuống đáng kể trên quy mô lớn.',
            mechanismB: '(B) Doanh nghiệp mở rộng đầu tư vào nghiên cứu, y tế, giáo dục và dịch vụ chăm sóc con người.',
            outcomeC: '(C) Thị trường tạo thêm nhiều việc làm mới đòi hỏi tư duy sáng tạo, đồng cảm và quản trị hệ thống số.',
          },
          exampleVi: 'Ví dụ: Sự bùng nổ kinh tế số đã tạo ra hàng triệu công việc về phân tích dữ liệu, thiết kế trải nghiệm và an ninh mạng.',
          linkVi: 'Bởi thế, sự thay thế công việc cũ luôn đi kèm làn sóng cơ hội nghề nghiệp chất lượng cao hơn.',
        },
        conclusionVi:
          'Tóm lại, để AI đảm nhận lao động phổ thông là bước tiến hoàn toàn tích cực cho an toàn lao động và sự thịnh vượng lâu dài của nhân loại.',
        templateFrames: {
          intro:
            'In modern economies, artificial intelligence increasingly handles tasks once performed by humans. I strongly believe this shift is an overwhelmingly positive development because it improves workplace safety and generates higher-value employment.',
          body1:
            'First and foremost, intelligent machines liberate people from hazardous and repetitive work. When [Cause A], workers no longer endure [Mechanism B], resulting in [Outcome C].',
          body2:
            'Furthermore, higher productivity creates fresh economic opportunities across society. Because [Cause A], industries can expand [Mechanism B], ultimately leading to [Outcome C].',
          conclusion:
            'In conclusion, automating routine work represents a decisive step forward that protects human health and fuels modern prosperity.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Nowadays, artificial intelligence is doing many jobs instead of human workers. I strongly believe this is a positive development because it keeps workers safe and creates better new jobs.',
            body1:
              'First, machines help people avoid dangerous and boring tasks. When [Cause A], workers stay away from [Mechanism B], which leads to [Outcome C].',
            body2:
              'Second, new technology helps the economy grow and creates modern careers. Because [Cause A], companies can build [Mechanism B], helping people find [Outcome C].',
            conclusion:
              'In conclusion, letting AI do routine work is a very positive change for safety and future jobs.',
          },
          '6.0-6.5': {
            intro:
              'In modern economies, artificial intelligence increasingly performs jobs once done by people. I firmly believe this is a positive trend because it reduces dangerous labor and creates more skilled career opportunities.',
            body1:
              'First, automated systems protect workers from risky and repetitive tasks. As [Cause A], staff avoid [Mechanism B], which leads to [Outcome C].',
            body2:
              'Second, higher business efficiency stimulates growth in new sectors. Since [Cause A], firms can invest in [Mechanism B], creating [Outcome C].',
            conclusion:
              'In conclusion, replacing manual jobs with AI brings clear benefits for workplace safety and economic progress.',
          },
          '7.0-7.5': {
            intro:
              'In modern economies, artificial intelligence increasingly handles tasks once performed by humans. I strongly believe this shift is an overwhelmingly positive development because it elevates workplace safety and generates higher-value employment.',
            body1:
              'First and foremost, intelligent machines liberate people from hazardous and repetitive work. When [Cause A], workers no longer endure [Mechanism B], resulting in [Outcome C].',
            body2:
              'Furthermore, higher productivity creates fresh economic opportunities across society. Because [Cause A], industries can expand [Mechanism B], ultimately leading to [Outcome C].',
            conclusion:
              'In conclusion, automating routine work represents a decisive step forward that protects human health and fuels modern prosperity.',
          },
          '8.0-9.0': {
            intro:
              'The rapid delegation of human tasks to artificial intelligence marks a transformative milestone in economic history. I contend that this transition is decidedly positive, as it eradicates arduous toil while catalyzing higher-order creative industries.',
            body1:
              'Foremost among its merits is the emancipation of labor from perilous and monotonous duties. By deploying [Cause A], enterprises shield personnel from [Mechanism B], thereby yielding [Outcome C].',
            body2:
              'Equally compelling is the dynamic job creation spurred by surging productivity. Inasmuch as [Cause A], economies unlock capital to finance [Mechanism B], cultivating [Outcome C].',
            conclusion:
              'In conclusion, entrusting routine execution to AI elevates human dignity and propels sustainable economic advancement.',
          },
        },
        translationScaffolds: {
          '01': 'Trong nền kinh tế hiện đại, trí tuệ nhân tạo ngày càng đảm nhận nhiều công việc trước đây do con người thực hiện. Tôi hoàn toàn tin rằng đây là một xu hướng tích cực vượt trội vì nó nâng cao an toàn lao động và tạo ra những việc làm giá trị cao hơn.',
          '02': 'Trước hết, máy móc thông minh giải phóng con người khỏi những công việc nguy hiểm và lặp đi lặp lại. Khi robot vận hành chính xác 24/7 trong nhà máy và hầm mỏ, người lao động không còn phải chịu đựng môi trường độc hại hay tác vụ nhàm chán, giúp giảm mạnh tai nạn lao động và tăng năng suất. Ví dụ, cánh tay robot trong ngành ô tô đã thay thế công nhân làm việc ở khu vực nhiệt độ cao.',
          '03': 'Hơn nữa, năng suất cao hơn tạo ra nhiều cơ hội kinh tế mới trên toàn xã hội. Vì chi phí vận hành giảm xuống, các doanh nghiệp có thể mở rộng đầu tư vào nghiên cứu, y tế, giáo dục và dịch vụ sáng tạo, từ đó hình thành hàng loạt công việc đòi hỏi tư duy và sự đồng cảm của con người. Thực tế cho thấy kinh tế số đã tạo ra hàng triệu nghề mới như phân tích dữ liệu và an ninh mạng.',
          '04': 'Tóm lại, tự động hóa các công việc thường nhật là một bước tiến rõ rệt giúp bảo vệ sức khỏe con người và thúc đẩy thịnh vượng chung. Nhà nước và doanh nghiệp chỉ cần khuyến khích học tập suốt đời để lực lượng lao động nắm bắt trọn vẹn những cơ hội nghề nghiệp mới này.',
          '05': 'Hãy viết hoàn chỉnh cả bài gồm 4 đoạn bằng tiếng Anh học thuật, giữ vững lập trường ủng hộ tích cực và mạch logic A → B → C.',
        },
      },
    ],
    independentPromptEn:
      'In many countries, remote working enabled by digital technology is becoming the norm. Do the advantages of this trend outweigh the disadvantages?',
    independentPromptVi:
      'Tại nhiều quốc gia, làm việc từ xa nhờ công nghệ số đang trở thành chuẩn mực mới. Lợi ích của xu hướng này có vượt trội hơn bất lợi hay không?',
  },
  {
    id: 'topic-env-tax',
    bandTier: '7.0-7.5',
    essayTypeKey: 'agree_disagree',
    examSourceVi: 'Đề thi thật IELTS Quốc tế (Chủ đề Môi trường · Lưu hành 2021–2024)',
    categoryVi: 'Môi trường & Chính sách công',
    questionTypeVi: 'Agree or Disagree (Opinion)',
    titleVi: 'Đánh thuế nhiên liệu hóa thạch để bảo vệ môi trường',
    promptEn:
      'The best way to solve the world’s environmental problems is to increase the cost of fuel for cars and other vehicles. To what extent do you agree or disagree?',
    promptVi:
      'Cách tốt nhất để giải quyết các vấn đề môi trường toàn cầu là tăng giá nhiên liệu cho ô tô và các phương tiện khác. Bạn đồng ý hay không đồng ý ở mức độ nào?',
    keywords: ['best way', 'environmental problems', 'increase the cost of fuel', 'to what extent'],
    pitfallsVi: [
      'Bỏ qua từ khóa tuyệt đối "the best way": nếu đồng ý hoàn toàn mà không nhắc đến các giải pháp bổ trợ (giao thông công cộng, năng lượng tái tạo) sẽ bị trừ điểm Task Response.',
      'Giải thích quá ngắn: "giá xăng tăng → người ta ít đi xe → sạch hơn" mà thiếu phân tích phản ứng hành vi và tính thiếu công bằng với người thu nhập thấp.',
    ],
    backgroundKnowledgeVi: {
      title: 'Kiến thức nền: Thuế Carbon & Đánh đổi Kinh tế – Môi trường',
      summary:
        'Tăng giá nhiên liệu (thuế carbon) tạo tín hiệu giá (price signal) buộc người tiêu dùng giảm quãng đường di chuyển không cần thiết và chuyển sang xe tiết kiệm năng lượng. Tuy nhiên, nếu thiếu mạng lưới giao thông công cộng thay thế, thuế nhiên liệu trở thành sắc thuế lũy thoái (regressive tax) đè nặng lên người thu nhập thấp và bỏ sót các nguồn phát thải lớn như công nghiệp nặng hay nông nghiệp.',
      keyFacts: [
        'Giao thông vận tải chỉ chiếm khoảng 15–20% tổng phát thải khí nhà kính toàn cầu; phần còn lại đến từ điện năng, công nghiệp và phá rừng.',
        'Hiệu quả của việc tăng giá xăng dầu phụ thuộc vào độ co giãn của nhu cầu và sự sẵn có của tàu điện, xe buýt chất lượng cao.',
      ],
    },
    vocabList: [
      // Tier 1 (1-20): Band 6.0 - 6.5
      {
        id: 'env-v1',
        stt: 1,
        term: 'reduce exhaust emissions',
        ipa: '/rɪˈdjuːs ɪɡˈzɔːst ɪˈmɪʃ.ənz/',
        pos: 'phr',
        meaningVi: 'giảm lượng khí thải ống xả',
        exampleEn: 'Higher petrol taxes aim to reduce exhaust emissions in major cities.',
        exampleVi: 'Thuế xăng cao hơn nhằm mục tiêu giảm lượng khí thải ống xả tại các thành phố lớn.',
      },
      {
        id: 'env-v2',
        stt: 2,
        term: 'private vehicle use',
        ipa: '/ˈpraɪ.vət ˈviː.ə.kəl juːs/',
        pos: 'n',
        meaningVi: 'việc sử dụng phương tiện cá nhân',
        exampleEn: 'Expensive fuel discourages unnecessary private vehicle use for short trips.',
        exampleVi: 'Nhiên liệu đắt đỏ hạn chế việc sử dụng phương tiện cá nhân không cần thiết cho quãng đường ngắn.',
      },
      {
        id: 'env-v3',
        stt: 3,
        term: 'viable public transit',
        ipa: '/ˈvaɪ.ə.bəl ˈpʌb.lɪk ˈtræn.zɪt/',
        pos: 'n',
        meaningVi: 'hệ thống giao thông công cộng khả thi/chất lượng',
        exampleEn: 'Commuters only abandon private cars when viable public transit exists.',
        exampleVi: 'Người đi làm chỉ từ bỏ xe cá nhân khi có giao thông công cộng khả thi.',
      },
      {
        id: 'env-v4',
        stt: 4,
        term: 'low-income households',
        ipa: '/ləʊ ˈɪŋ.kʌm ˈhaʊs.həʊldz/',
        pos: 'n',
        meaningVi: 'các hộ gia đình thu nhập thấp',
        exampleEn: 'Steep commuting expenses place severe pressure on low-income households.',
        exampleVi: 'Chi phí đi lại đắt đỏ đặt áp lực nặng nề lên các hộ gia đình thu nhập thấp.',
      },
      {
        id: 'env-v5',
        stt: 5,
        term: 'renewable energy sources',
        ipa: '/rɪˈnjuː.ə.bəl ˈen.ə.dʒi ˈsɔː.sɪz/',
        pos: 'n',
        meaningVi: 'các nguồn năng lượng tái tạo',
        exampleEn: 'Investing in renewable energy sources cuts pollution from power stations.',
        exampleVi: 'Đầu tư vào các nguồn năng lượng tái tạo giúp cắt giảm ô nhiễm từ nhà máy điện.',
      },
      {
        id: 'env-v6',
        stt: 6,
        term: 'switch to',
        ipa: '/swɪtʃ tuː/',
        pos: 'phrasal v',
        meaningVi: 'chuyển sang sử dụng',
        exampleEn: 'Subsidies encourage drivers to switch to electric buses and trains.',
        exampleVi: 'Trợ cấp khuyến khích người dân chuyển sang sử dụng xe buýt và tàu điện.',
      },
      {
        id: 'env-v7',
        stt: 7,
        term: 'air pollution levels',
        ipa: '/eər pəˈluː.ʃən ˈlev.əlz/',
        pos: 'n',
        meaningVi: 'mức độ ô nhiễm không khí',
        exampleEn: 'Fewer cars on highways directly lower urban air pollution levels.',
        exampleVi: 'Ít ô tô trên đường cao tốc giúp hạ trực tiếp mức độ ô nhiễm không khí đô thị.',
      },
      {
        id: 'env-v8',
        stt: 8,
        term: 'financial burden',
        ipa: '/faɪˈnæn.ʃəl ˈbɜː.dən/',
        pos: 'n',
        meaningVi: 'gánh nặng tài chính',
        exampleEn: 'Fuel surcharges create an unfair financial burden for rural workers.',
        exampleVi: 'Phụ phí nhiên liệu tạo ra gánh nặng tài chính thiếu công bằng cho người lao động nông thôn.',
      },
      {
        id: 'env-v9',
        stt: 9,
        term: 'industrial waste',
        ipa: '/ɪnˈdʌs.tri.əl weɪst/',
        pos: 'n',
        meaningVi: 'chất thải công nghiệp',
        exampleEn: 'Factories generate vast quantities of industrial waste and greenhouse gases.',
        exampleVi: 'Nhà máy thải ra khối lượng lớn chất thải công nghiệp và khí nhà kính.',
      },
      {
        id: 'env-v10',
        stt: 10,
        term: 'raise public awareness',
        ipa: '/reɪz ˈpʌb.lɪk əˈweə.nəs/',
        pos: 'phr',
        meaningVi: 'nâng cao nhận thức cộng đồng',
        exampleEn: 'Environmental campaigns raise public awareness about sustainable habits.',
        exampleVi: 'Các chiến dịch môi trường nâng cao nhận thức cộng đồng về thói quen bền vững.',
      },
      {
        id: 'env-v11',
        stt: 11,
        term: 'curb carbon emissions',
        ipa: '/kɜːb ˈkɑː.bən ɪˈmɪʃ.ənz/',
        pos: 'phr',
        meaningVi: 'kiềm chế lượng khí thải carbon',
        exampleEn: 'Higher fuel levies are designed to curb carbon emissions in congested cities.',
        exampleVi: 'Thuế nhiên liệu cao hơn nhằm kiềm chế khí thải carbon tại các đô thị đông đúc.',
      },
      {
        id: 'env-v12',
        stt: 12,
        term: 'financial deterrent',
        ipa: '/faɪˈnæn.ʃəl dɪˈter.ənt/',
        pos: 'n',
        meaningVi: 'biện pháp răn đe về mặt tài chính',
        exampleEn: 'Steep petrol prices act as a financial deterrent against unnecessary solo driving.',
        exampleVi: 'Giá xăng cao đóng vai trò rào cản tài chính hạn chế việc lái xe cá nhân không cần thiết.',
      },
      {
        id: 'env-v13',
        stt: 13,
        term: 'enforce stricter regulations',
        ipa: '/ɪnˈfɔːs ˈstrɪk.tər ˌreɡ.jəˈleɪ.ʃənz/',
        pos: 'phr',
        meaningVi: 'thực thi các quy định nghiêm ngặt hơn',
        exampleEn: 'Authorities must enforce stricter regulations on heavy manufacturing plants.',
        exampleVi: 'Cơ quan chức năng cần thực thi quy định nghiêm ngặt hơn với nhà máy sản xuất nặng.',
      },
      {
        id: 'env-v14',
        stt: 14,
        term: 'reliable bus networks',
        ipa: '/rɪˈlaɪ.ə.bəl bʌs ˈnet.wɜːks/',
        pos: 'n',
        meaningVi: 'mạng lưới xe buýt đáng tin cậy',
        exampleEn: 'Suburban residents need reliable bus networks before giving up cars.',
        exampleVi: 'Cư dân ngoại ô cần mạng lưới xe buýt đáng tin cậy trước khi từ bỏ ô tô.',
      },
      {
        id: 'env-v15',
        stt: 15,
        term: 'transition away from',
        ipa: '/trænˈzɪʃ.ən əˈweɪ frəm/',
        pos: 'phrasal v',
        meaningVi: 'chuyển đổi thoát khỏi',
        exampleEn: 'Subsidies help energy grids transition away from coal.',
        exampleVi: 'Trợ cấp giúp lưới điện chuyển đổi thoát khỏi nhiệt điện than.',
      },
      {
        id: 'env-v16',
        stt: 16,
        term: 'fossil fuel dependency',
        ipa: '/ˈfɒs.əl fjʊəl dɪˈpen.dən.si/',
        pos: 'n',
        meaningVi: 'sự phụ thuộc vào nhiên liệu hóa thạch',
        exampleEn: 'Clean rail lines reduce national fossil fuel dependency over time.',
        exampleVi: 'Tuyến đường sắt sạch giúp giảm sự phụ thuộc nhiên liệu hóa thạch theo thời gian.',
      },
      {
        id: 'env-v17',
        stt: 17,
        term: 'a single policy measure',
        ipa: '/ə ˈsɪŋ.ɡəl ˈpɒl.ə.si ˈmeʒ.ər/',
        pos: 'n',
        meaningVi: 'một biện pháp chính sách đơn lẻ',
        exampleEn: 'Taxing drivers is merely a single policy measure with limited scope.',
        exampleVi: 'Đánh thuế người lái xe chỉ là một biện pháp chính sách đơn lẻ với phạm vi hạn chế.',
      },
      {
        id: 'env-v18',
        stt: 18,
        term: 'cost of living',
        ipa: '/kɒst əv ˈlɪv.ɪŋ/',
        pos: 'n',
        meaningVi: 'chi phí sinh hoạt',
        exampleEn: 'Higher transport fuel drives up food prices and the overall cost of living.',
        exampleVi: 'Nhiên liệu vận tải tăng làm đẩy giá thực phẩm và chi phí sinh hoạt chung.',
      },
      {
        id: 'env-v19',
        stt: 19,
        term: 'subsidize electric vehicles',
        ipa: '/ˈsʌb.sɪ.daɪz ɪˈlek.trɪk ˈviː.ə.kəlz/',
        pos: 'phr',
        meaningVi: 'trợ giá phương tiện chạy điện',
        exampleEn: 'Several European nations subsidize electric vehicles to accelerate adoption.',
        exampleVi: 'Nhiều quốc gia châu Âu trợ giá xe điện để thúc đẩy tốc độ sử dụng.',
      },
      {
        id: 'env-v20',
        stt: 20,
        term: 'combine multiple solutions',
        ipa: '/kəmˈbaɪn ˈmʌl.tɪ.pəl səˈluː.ʃənz/',
        pos: 'phr',
        meaningVi: 'kết hợp nhiều giải pháp',
        exampleEn: 'Solving climate threats requires governments to combine multiple solutions.',
        exampleVi: 'Giải quyết mối đe dọa khí hậu đòi hỏi chính phủ phải kết hợp nhiều giải pháp.',
      },
      // Tier 2 (21-25): Band 7.0 - 7.5
      {
        id: 'env-v21',
        stt: 21,
        term: 'disproportionately burden',
        ipa: '/ˌdɪs.prəˈpɔː.ʃən.ət.li ˈbɜː.dən/',
        pos: 'phr',
        meaningVi: 'đặt gánh nặng bất cân xứng lên',
        exampleEn: 'Fuel hikes disproportionately burden low-income rural households.',
        exampleVi: 'Việc tăng giá nhiên liệu đặt gánh nặng bất cân xứng lên các hộ thu nhập thấp vùng nông thôn.',
      },
      {
        id: 'env-v22',
        stt: 22,
        term: 'root causes of ecological degradation',
        ipa: '/ruːt ˈkɔː.zɪz əv ˌiː.kəˈlɒdʒ.ɪ.kəl ˌdeɡ.rəˈdeɪ.ʃən/',
        pos: 'n',
        meaningVi: 'nguyên nhân gốc rễ của sự suy thoái sinh thái',
        exampleEn: 'Transport taxes fail to address other root causes of ecological degradation.',
        exampleVi: 'Thuế giao thông chưa giải quyết được các nguyên nhân gốc rễ khác của suy thoái sinh thái.',
      },
      {
        id: 'env-v23',
        stt: 23,
        term: 'a multifaceted strategy',
        ipa: '/ə ˌmʌl.tiˈfæs.ɪ.tɪd ˈstræt.ə.dʒi/',
        pos: 'n',
        meaningVi: 'một chiến lược đa chiều',
        exampleEn: 'Climate stabilization demands a multifaceted strategy rather than a single tax.',
        exampleVi: 'Ổn định khí hậu đòi hỏi một chiến lược đa chiều thay vì một loại thuế đơn lẻ.',
      },
      {
        id: 'env-v24',
        stt: 24,
        term: 'incentivize green innovation',
        ipa: '/ɪnˈsen.tɪ.vaɪz ɡriːn ˌɪn.əˈveɪ.ʃən/',
        pos: 'phr',
        meaningVi: 'khuyến khích đổi mới công nghệ xanh',
        exampleEn: 'Tax credits incentivize green innovation among automotive manufacturers.',
        exampleVi: 'Ưu đãi thuế khuyến khích đổi mới xanh trong các hãng sản xuất ô tô.',
      },
      {
        id: 'env-v25',
        stt: 25,
        term: 'price-inelastic demand',
        ipa: '/praɪs ˌɪn.ɪˈlæs.tɪk dɪˈmɑːnd/',
        pos: 'n',
        meaningVi: 'nhu cầu ít co giãn theo giá',
        exampleEn: 'Daily commuting displays price-inelastic demand when alternatives are scarce.',
        exampleVi: 'Nhu cầu đi làm hằng ngày ít co giãn theo giá khi thiếu phương tiện thay thế.',
      },
      // Tier 3 (26-30): Band 8.0 - 9.0
      {
        id: 'env-v26',
        stt: 26,
        term: 'regressive fiscal impact',
        ipa: '/rɪˈɡres.ɪv ˈfɪs.kəl ˈɪm.pækt/',
        pos: 'n',
        meaningVi: 'tác động tài khóa lũy thoái (đè nặng người nghèo)',
        exampleEn: 'Flat fuel duties exert a regressive fiscal impact without targeted rebates.',
        exampleVi: 'Thuế nhiên liệu đồng loạt tạo tác động lũy thoái nếu thiếu hoàn thuế mục tiêu.',
      },
      {
        id: 'env-v27',
        stt: 27,
        term: 'decarbonize power grids',
        ipa: '/diːˈkɑː.bən.aɪz ˈpaʊ.ər ɡrɪdz/',
        pos: 'phr',
        meaningVi: 'khử carbon mạng lưới điện',
        exampleEn: 'Nations must decarbonize power grids alongside reforming urban transit.',
        exampleVi: 'Các quốc gia phải khử carbon lưới điện song song cải cách giao thông đô thị.',
      },
      {
        id: 'env-v28',
        stt: 28,
        term: 'constitute a panacea',
        ipa: '/ˈkɒn.stɪ.tjuːt ə ˌpæn.əˈsiː.ə/',
        pos: 'phr',
        meaningVi: 'đóng vai trò như phương thuốc vạn năng',
        exampleEn: 'Punitive fuel pricing does not constitute a panacea for global warming.',
        exampleVi: 'Định giá nhiên liệu mang tính trừng phạt không phải là thuốc vạn năng cho nóng lên toàn cầu.',
      },
      {
        id: 'env-v29',
        stt: 29,
        term: 'synergistic policy interventions',
        ipa: '/ˌsɪn.əˈdʒɪs.tɪk ˈpɒl.ə.si ˌɪn.təˈven.ʃənz/',
        pos: 'n',
        meaningVi: 'các can thiệp chính sách mang tính cộng hưởng',
        exampleEn: 'Lasting ecological recovery stems from synergistic policy interventions.',
        exampleVi: 'Phục hồi sinh thái bền vững bắt nguồn từ các chính sách can thiệp cộng hưởng.',
      },
      {
        id: 'env-v30',
        stt: 30,
        term: 'yield diminishing returns',
        ipa: '/jiːld dɪˈmɪn.ɪ.ʃɪŋ rɪˈtɜːnz/',
        pos: 'phr',
        meaningVi: 'mang lại hiệu quả giảm dần',
        exampleEn: 'Raising petrol taxes repeatedly without transit investment will yield diminishing returns.',
        exampleVi: 'Tăng thuế xăng liên tục mà không đầu tư giao thông công cộng sẽ cho hiệu quả giảm dần.',
      },
    ],
    approaches: [
      {
        id: 'env-partly-disagree',
        titleVi: 'Hướng chuẩn: Không đồng ý hoàn toàn (Partly Disagree — Cần chiến lược đa chiều)',
        stanceEn:
          'While raising fuel prices helps curb transport emissions, I disagree that it is the best single solution, as ecological crises require a multifaceted strategy.',
        stanceVi:
          'Dù tăng giá nhiên liệu giúp giảm khí thải giao thông, tôi không đồng ý đây là giải pháp tối ưu duy nhất vì khủng hoảng môi trường cần chiến lược đa chiều.',
        introVi:
          'Paraphrase đề bài về tăng giá nhiên liệu để giải quyết vấn đề môi trường. Nêu lập trường rõ: tuy biện pháp này có tác dụng răn đe nhất định, nó không phải cách tốt nhất nếu đứng đơn lẻ.',
        body1: {
          pointVi: 'Thừa nhận tác dụng của việc tăng giá nhiên liệu nhưng chỉ ra giới hạn về công bằng xã hội.',
          explainChain: {
            causeA: '(A) Giá xăng dầu tăng đóng vai trò rào cản tài chính đối với việc đi lại bằng xe cá nhân.',
            mechanismB: '(B) Tuy nhiên, ở những khu vực thiếu giao thông công cộng khả thi, người lao động vẫn buộc phải lái xe đi làm.',
            outcomeC: '(C) Kết quả là biện pháp này đặt gánh nặng bất cân xứng lên hộ thu nhập thấp mà không cắt giảm phát thải triệt để.',
          },
          exampleVi: 'Ví dụ: Công nhân sống tại vùng ngoại ô thiếu tuyến tàu điện vẫn phải chi trả chi phí xăng dầu đắt đỏ hằng ngày.',
          linkVi: 'Do đó, chỉ tăng giá nhiên liệu thiếu hạ tầng thay thế sẽ hạn chế về hiệu quả.',
        },
        body2: {
          pointVi: 'Khẳng định giải pháp tối ưu phải là chiến lược đa chiều nhắm vào công nghiệp và năng lượng sạch.',
          explainChain: {
            causeA: '(A) Ô nhiễm toàn cầu bắt nguồn từ nhiều nguyên nhân gốc rễ như nhiệt điện than, sản xuất công nghiệp và phá rừng.',
            mechanismB: '(B) Chính phủ cần kết hợp trợ cấp xe buýt điện với ưu đãi thuế nhằm khuyến khích đổi mới công nghệ xanh.',
            outcomeC: '(C) Điều này giúp nền kinh tế chuyển đổi thoát khỏi nhiên liệu hóa thạch một cách bền vững và toàn diện.',
          },
          exampleVi: 'Ví dụ: Các quốc gia Bắc Âu đầu tư đồng bộ mạng lưới tàu điện và ưu đãi xe điện giúp giảm phát thải giao thông nhanh chóng.',
          linkVi: 'Vì thế, phối hợp nhiều công cụ chính sách hiệu quả vượt trội hơn một sắc thuế đơn lẻ.',
        },
        conclusionVi:
          'Khẳng định lại: tăng giá nhiên liệu chỉ là một công cụ bổ trợ; chiến lược đa chiều gồm hạ tầng công cộng và năng lượng tái tạo mới là lời giải tối ưu.',
        templateFrames: {
          intro:
            'It is often argued that escalating fuel costs is the most effective remedy for environmental degradation. While higher prices can discourage excessive driving, I disagree that this measure alone constitutes the optimal solution.',
          body1:
            'On the one hand, fuel surcharges serve as a financial deterrent that prompts some motorists to curb carbon emissions. However, where viable public transit is absent, [Mechanism B], which ends up [Outcome C].',
          body2:
            'On the other hand, solving ecological threats demands a multifaceted strategy targeting the root causes of ecological degradation. By investing in [Cause A] and [Mechanism B], governments can help societies transition away from fossil fuels.',
          conclusion:
            'In conclusion, raising fuel prices offers limited benefits on its own; meaningful environmental recovery requires combining transport reform with clean energy investment.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Some people say raising fuel prices for vehicles is the best way to protect nature. Even though high petrol costs reduce driving, I disagree that it is the best single solution.',
            body1:
              'First, expensive fuel pushes people to cut down short car trips. However, if [Cause A] happens without good buses, workers still [Mechanism B], causing [Outcome C].',
            body2:
              'Second, countries need several solutions to fix pollution together. By investing in [Cause A] and [Mechanism B], governments can [Outcome C].',
            conclusion:
              'In conclusion, high fuel prices help a little, but clean energy and public transport are much better solutions.',
          },
          '6.0-6.5': {
            intro:
              'Some people think increasing fuel prices for vehicles is the best way to protect the environment. While expensive petrol can reduce car use, I disagree that it is the most effective single solution.',
            body1:
              'On the one hand, higher fuel costs encourage people to avoid unnecessary trips. However, if [Cause A] happens without reliable bus networks, commuters still [Mechanism B], causing [Outcome C].',
            body2:
              'On the other hand, governments must combine multiple solutions to address environmental problems. By focusing on [Cause A] and [Mechanism B], countries can [Outcome C].',
            conclusion:
              'In conclusion, raising fuel taxes is useful, but clean energy and better public transit are far more important for long-term protection.',
          },
          '7.0-7.5': {
            intro:
              'It is often argued that escalating fuel costs is the most effective remedy for environmental degradation. While higher prices can discourage excessive driving, I disagree that this measure alone constitutes the optimal solution.',
            body1:
              'On the one hand, fuel surcharges serve as a financial deterrent that prompts some motorists to curb carbon emissions. However, where viable public transit is absent, [Mechanism B], which ends up [Outcome C].',
            body2:
              'On the other hand, solving ecological threats demands a multifaceted strategy targeting the root causes of ecological degradation. By investing in [Cause A] and [Mechanism B], governments can help societies transition away from fossil fuels.',
            conclusion:
              'In conclusion, raising fuel prices offers limited benefits on its own; meaningful environmental recovery requires combining transport reform with clean energy investment.',
          },
          '8.0-9.0': {
            intro:
              'Proponents of market-based conservation contend that elevating transport fuel prices represents the paramount remedy for ecological decline. While price signals can temper discretionary driving, I maintain that such levies do not constitute a panacea and must be embedded within a multifaceted strategy.',
            body1:
              'Admittedly, steep petrol duties act as an immediate financial deterrent. Yet because daily commuting exhibits price-inelastic demand wherever viable public transit is lacking, [Mechanism B], thereby exerting a regressive fiscal impact and [Outcome C].',
            body2:
              'Conversely, durable ecological recovery requires synergistic policy interventions that confront the root causes of ecological degradation. By prioritizing [Cause A] and [Mechanism B], states can decarbonize power grids and [Outcome C].',
            conclusion:
              'In conclusion, raising fuel prices yields diminishing returns in isolation; decisive environmental progress hinges on pairing transit expansion with systemic clean-energy reform.',
          },
        },
        translationScaffolds: {
          '01': 'Nhiều người cho rằng tăng giá nhiên liệu cho phương tiện cơ giới là cách tốt nhất để khắc phục các vấn đề môi trường toàn cầu. Dù biện pháp này phần nào giúp kiềm chế lượng khí thải carbon, tôi không đồng ý rằng đây là giải pháp tối ưu nhất bởi khủng hoảng sinh thái đòi hỏi một chiến lược đa chiều.',
          '02': 'Một mặt, giá xăng dầu cao hơn đóng vai trò như một biện pháp răn đe về mặt tài chính khiến người dân cân nhắc cắt giảm những chuyến đi không cần thiết. Tuy nhiên, nếu thiếu hệ thống giao thông công cộng khả thi, người lao động sống xa trung tâm vẫn không có lựa chọn thay thế và buộc phải tiếp tục sử dụng xe cá nhân. Hệ quả là chính sách này đặt gánh nặng bất cân xứng lên các hộ gia đình thu nhập thấp thay vì giải quyết triệt để ô nhiễm đô thị. Ví dụ, tại nhiều khu vực ngoại ô chưa có mạng lưới tàu điện, người đi làm vẫn phải chịu chi phí đi lại leo thang hằng ngày.',
          '03': 'Mặt khác, để tạo chuyển biến bền vững, các quốc gia cần giải quyết trực tiếp những nguyên nhân gốc rễ của sự suy thoái sinh thái như sản xuất công nghiệp và nhiệt điện than. Thay vì chỉ đánh thuế người lái xe, chính phủ nên đầu tư nâng cấp tàu điện ngầm kết hợp ưu đãi nhằm khuyến khích đổi mới công nghệ xanh trong doanh nghiệp. Khi hạ tầng sạch trở nên thuận tiện và hợp túi tiền, toàn xã hội sẽ chủ động chuyển đổi thoát khỏi nhiên liệu hóa thạch. Thực tế tại Bắc Âu cho thấy việc trợ giá xe điện song song phát triển giao thông công cộng mang lại hiệu quả giảm phát thải vượt trội.',
          '04': 'Tóm lại, dù tăng giá nhiên liệu là một công cụ điều tiết hữu ích, nó không thể là biện pháp duy nhất tốt nhất cho bài toán môi trường. Chính phủ cần kết hợp mở rộng hạ tầng giao thông xanh với chuyển đổi năng lượng sạch để đạt hiệu quả lâu dài và công bằng.',
          '05': 'Hãy dịch hoàn chỉnh cả bài 4 đoạn sang tiếng Anh học thuật, thể hiện rõ sự phản biện từ khóa "the best way" và mạch lập luận nhân–quả A → B → C.',
        },
      },
      {
        id: 'env-strongly-agree',
        titleVi: 'Hướng 2: Đồng ý hoàn toàn (Tăng giá nhiên liệu là đòn bẩy kinh tế nhanh & trực tiếp nhất)',
        stanceEn:
          'I strongly agree that raising fuel prices is the most practical and immediate way to curb vehicular emissions and accelerate the shift toward green mobility.',
        stanceVi:
          'Tôi hoàn toàn đồng ý tăng giá nhiên liệu là cách thực tế và nhanh nhất để cắt giảm khí thải giao thông và thúc đẩy chuyển đổi sang phương tiện xanh.',
        introVi:
          'Paraphrase đề xuất tăng giá nhiên liệu để giải quyết ô nhiễm môi trường. Khẳng định lập trường đồng ý hoàn toàn vì tác động trực tiếp tới hành vi người tiêu dùng và nguồn thu tái đầu tư.',
        body1: {
          pointVi: 'Luận điểm 1: Tác động trực tiếp vào túi tiền làm thay đổi thói quen lái xe ngay lập tức.',
          explainChain: {
            causeA: '(A) Khi giá xăng dầu tăng đáng kể, chi phí vận hành xe cá nhân trở nên đắt đỏ hơn rõ rệt.',
            mechanismB: '(B) Người dân chủ động gộp chuyến đi, đi chung xe hoặc chuyển sang xe buýt, tàu điện và xe đạp.',
            outcomeC: '(C) Lưu lượng phương tiện phát thải giảm nhanh chóng, kéo giảm khí carbon và khói bụi đô thị.',
          },
          exampleVi: 'Ví dụ: Tại các thành phố châu Âu áp thuế xăng cao, tỷ lệ người đi làm bằng tàu điện và xe đạp cao hơn hẳn các đô thị phụ thuộc ô tô.',
          linkVi: 'Rõ ràng, tín hiệu giá cả thay đổi hành vi nhanh hơn nhiều so với tuyên truyền tự nguyện.',
        },
        body2: {
          pointVi: 'Luận điểm 2: Thúc đẩy doanh nghiệp và người mua chuyển sang công nghệ tiết kiệm năng lượng.',
          explainChain: {
            causeA: '(A) Nhu cầu thị trường dịch chuyển từ xe ngốn xăng sang xe điện, xe hybrid và nguồn thu thuế nhiên liệu tăng thêm.',
            mechanismB: '(B) Các hãng sản xuất buộc phải đầu tư đổi mới động cơ sạch trong khi chính phủ có ngân sách mở rộng hạ tầng xanh.',
            outcomeC: '(C) Tạo vòng tuần hoàn tích cực giúp giảm phát thải bền vững trên quy mô toàn nền kinh tế.',
          },
          exampleVi: 'Ví dụ: Nguồn thu thuế carbon tại Thụy Điển góp phần tài trợ trực tiếp cho mạng lưới xe buýt điện và trạm sạc công cộng.',
          linkVi: 'Vì vậy, tăng giá nhiên liệu vừa giảm cầu nhiên liệu bẩn vừa tạo vốn cho chuyển đổi xanh.',
        },
        conclusionVi:
          'Tóm lại, tăng giá nhiên liệu phương tiện là công cụ chính sách hiệu quả nhất để cắt giảm ô nhiễm nhanh chóng và dẫn dắt chuyển đổi giao thông bền vững.',
        templateFrames: {
          intro:
            'Raising fuel costs for motor vehicles is frequently proposed as the most direct way to tackle pollution. I completely agree with this view because price signals swiftly alter travel habits and accelerate green innovation.',
          body1:
            'First, higher fuel prices deliver an immediate financial incentive to drive less. When [Cause A], motorists naturally choose to [Mechanism B], resulting in [Outcome C].',
          body2:
            'Second, expensive fossil fuels encourage long-term clean-technology adoption. As [Cause A], manufacturers and states can [Mechanism B], ultimately achieving [Outcome C].',
          conclusion:
            'In conclusion, raising fuel prices remains the most decisive and practical measure to curb emissions and promote sustainable transport.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Many people think increasing petrol prices is the best way to solve pollution. I completely agree because higher costs make people drive less and choose cleaner transport.',
            body1:
              'First, expensive fuel encourages drivers to save money by cutting car trips. When [Cause A], people decide to [Mechanism B], which leads to [Outcome C].',
            body2:
              'Second, high petrol prices push companies to make cleaner cars. Because [Cause A], car makers must [Mechanism B], helping cities achieve [Outcome C].',
            conclusion:
              'In conclusion, raising fuel prices is the most effective way to protect the environment.',
          },
          '6.0-6.5': {
            intro:
              'Increasing the price of vehicle fuel is often seen as the most effective way to protect the environment. I strongly agree with this approach because it quickly reduces car use and encourages cleaner transport choices.',
            body1:
              'First, higher fuel costs directly change daily commuting habits. When [Cause A], drivers tend to [Mechanism B], leading to [Outcome C].',
            body2:
              'Second, costly petrol pushes both consumers and firms toward green energy. Since [Cause A], businesses invest in [Mechanism B], which helps achieve [Outcome C].',
            conclusion:
              'In conclusion, raising fuel prices is the fastest and clearest solution to reduce transport pollution.',
          },
          '7.0-7.5': {
            intro:
              'Raising fuel costs for motor vehicles is frequently proposed as the most direct way to tackle pollution. I completely agree with this view because price signals swiftly alter travel habits and accelerate green innovation.',
            body1:
              'First, higher fuel prices deliver an immediate financial incentive to drive less. When [Cause A], motorists naturally choose to [Mechanism B], resulting in [Outcome C].',
            body2:
              'Second, expensive fossil fuels encourage long-term clean-technology adoption. As [Cause A], manufacturers and states can [Mechanism B], ultimately achieving [Outcome C].',
            conclusion:
              'In conclusion, raising fuel prices remains the most decisive and practical measure to curb emissions and promote sustainable transport.',
          },
          '8.0-9.0': {
            intro:
              'Escalating transport fuel levies is widely championed as the paramount remedy for ecological decline. I concur unreservedly with this stance, as calibrated pricing reshapes commuting behavior while funding systemic decarbonization.',
            body1:
              'Foremost is the immediacy with which fuel taxation curtails discretionary emissions. Once [Cause A], commuters pivot toward [Mechanism B], precipitously lowering [Outcome C].',
            body2:
              'Equally decisive is the market signal sent to automotive and energy sectors. Given that [Cause A], capital flows into [Mechanism B], cementing [Outcome C].',
            conclusion:
              'In conclusion, pricing carbon directly at the pump stands as the single most potent policy lever for environmental stewardship.',
          },
        },
        translationScaffolds: {
          '01': 'Tăng giá nhiên liệu cho phương tiện cơ giới thường được đề xuất như cách trực tiếp nhất để giải quyết ô nhiễm môi trường. Tôi hoàn toàn đồng ý với quan điểm này vì tín hiệu giá cả nhanh chóng thay đổi thói quen đi lại và thúc đẩy đổi mới công nghệ xanh.',
          '02': 'Thứ nhất, giá xăng dầu cao hơn tạo động lực tài chính tức thì giúp giảm lái xe cá nhân. Khi chi phí vận hành xe trở nên đắt đỏ, người đi làm chủ động chuyển sang xe buýt, tàu điện hoặc đi chung xe, qua đó kéo giảm rõ rệt khí thải carbon và khói bụi đô thị. Ví dụ, các thành phố châu Âu áp thuế xăng cao có tỷ lệ đi lại bằng phương tiện công cộng vượt trội.',
          '03': 'Thứ hai, nhiên liệu hóa thạch đắt đỏ thúc đẩy xã hội chuyển sang công nghệ sạch dài hạn. Khi nhu cầu chuyển dịch sang xe tiết kiệm nhiên liệu và chính phủ có thêm nguồn thu thuế môi trường, các hãng xe đẩy mạnh sản xuất xe điện còn nhà nước mở rộng hạ tầng xanh, tạo hiệu quả giảm phát thải bền vững.',
          '04': 'Tóm lại, tăng giá nhiên liệu là biện pháp quyết đoán và thực tế nhất để kiềm chế khí thải giao thông. Chính phủ nên kết hợp tái đầu tư phần thuế thu được vào mạng lưới tàu xe sạch để người dân dễ dàng chuyển đổi.',
          '05': 'Hãy dịch hoàn chỉnh cả bài 4 đoạn sang tiếng Anh học thuật, bảo vệ vững chắc lập trường đồng ý hoàn toàn theo mạch A → B → C.',
        },
      },
      {
        id: 'env-strongly-disagree',
        titleVi: 'Hướng 3: Phản đối hoàn toàn (Tăng giá xăng gây bất công & không chạm gốc rễ)',
        stanceEn:
          'I completely disagree that raising fuel prices is the best solution, as it unfairly penalizes low-income commuters while leaving industrial and energy pollution untouched.',
        stanceVi:
          'Tôi hoàn toàn phản đối coi tăng giá xăng là cách tốt nhất vì chính sách này trừng phạt bất công người thu nhập thấp và bỏ sót nguồn ô nhiễm công nghiệp lớn hơn.',
        introVi:
          'Nêu đề xuất tăng giá nhiên liệu để giải quyết vấn đề môi trường. Khẳng định không đồng ý vì tính bất công xã hội và hiệu quả sinh thái hạn chế so với cải cách công nghiệp, năng lượng.',
        body1: {
          pointVi: 'Luận điểm 1: Đánh thuế xăng dầu đánh mạnh vào người lao động nghèo thiếu lựa chọn thay thế.',
          explainChain: {
            causeA: '(A) Phần lớn người đi làm ngoại ô và tài xế vận tải không có tàu điện thuận tiện.',
            mechanismB: '(B) Họ vẫn phải mua xăng hằng ngày để đi làm và vận chuyển hàng hóa thiết yếu.',
            outcomeC: '(C) Hệ quả là chi phí sinh hoạt và giá thực phẩm tăng cao, gây bất công cho hộ thu nhập thấp mà lượng xe ít giảm.',
          },
          exampleVi: 'Ví dụ: Nhiều đợt tăng thuế nhiên liệu từng châm ngòi cho làn sóng phản đối của người lao động nông thôn phụ thuộc hoàn toàn vào xe cá nhân.',
          linkVi: 'Bởi vậy, biện pháp này gây tổn hại an sinh nhiều hơn là cứu môi trường.',
        },
        body2: {
          pointVi: 'Luận điểm 2: Khủng hoảng môi trường chủ yếu đến từ nhà máy điện than, công nghiệp nặng và phá rừng.',
          explainChain: {
            causeA: '(A) Phương tiện cá nhân chỉ chiếm một phần nhỏ trong tổng phát thải khí nhà kính và rác thải toàn cầu.',
            mechanismB: '(B) Nếu chính phủ chỉ tăng giá xăng mà bỏ qua kiểm soát khí thải nhà máy, đầu tư điện tái tạo và luật bảo vệ rừng.',
            outcomeC: '(C) Các vấn đề môi trường cốt lõi vẫn tiếp diễn nghiêm trọng hơn theo thời gian.',
          },
          exampleVi: 'Ví dụ: Chuyển đổi từ nhiệt điện than sang điện mặt trời và siết chuẩn khí thải công nghiệp giúp cắt giảm ô nhiễm gấp nhiều lần thuế xăng.',
          linkVi: 'Do đó, tập trung vào cải cách năng lượng và công nghiệp mới là giải pháp tốt nhất.',
        },
        conclusionVi:
          'Tóm lại, tăng giá nhiên liệu không phải cách tốt nhất cho môi trường; chính phủ cần ưu tiên năng lượng tái tạo và kiểm soát ô nhiễm công nghiệp thay vì tăng gánh nặng lên người đi làm.',
        templateFrames: {
          intro:
            'Some claim that raising fuel prices is the finest way to solve environmental problems. I strongly disagree with this view because higher petrol costs burden ordinary workers unfairly while failing to address major industrial pollution.',
          body1:
            'First, expensive fuel acts as an unfair tax on low-income households. Because [Cause A], working families still [Mechanism B], causing [Outcome C].',
          body2:
            'Second, vehicle emissions are only one part of global ecological damage. Since [Cause A], failing to target [Mechanism B] leaves [Outcome C] largely unresolved.',
          conclusion:
            'In conclusion, raising fuel prices is far from the best solution; governments should instead regulate heavy industry and invest in clean energy.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Some people say making petrol more expensive is the best way to protect the environment. I completely disagree because it hurts poor workers and does not stop factory pollution.',
            body1:
              'First, high fuel prices make daily life harder for ordinary families. Because [Cause A], workers must still [Mechanism B], which causes [Outcome C].',
            body2:
              'Second, cars are not the biggest cause of environmental damage. Since [Cause A], governments should focus on [Mechanism B] to fix [Outcome C].',
            conclusion:
              'In conclusion, raising fuel prices is not the best answer; clean power and factory rules are much better.',
          },
          '6.0-6.5': {
            intro:
              'Some argue that raising fuel prices is the best solution to environmental problems. I strongly disagree because this policy harms low-income workers and ignores bigger polluters like factories.',
            body1:
              'First, costly fuel puts unfair pressure on working families. Because [Cause A], commuters still need to [Mechanism B], leading to [Outcome C].',
            body2:
              'Second, private cars are only one source of pollution. Since [Cause A], states should focus on [Mechanism B] rather than petrol taxes to solve [Outcome C].',
            conclusion:
              'In conclusion, higher fuel costs are neither fair nor sufficient; investing in clean energy is a far better approach.',
          },
          '7.0-7.5': {
            intro:
              'Some claim that raising fuel prices is the finest way to solve environmental problems. I strongly disagree with this view because higher petrol costs burden ordinary workers unfairly while failing to address major industrial pollution.',
            body1:
              'First, expensive fuel acts as an unfair tax on low-income households. Because [Cause A], working families still [Mechanism B], causing [Outcome C].',
            body2:
              'Second, vehicle emissions are only one part of global ecological damage. Since [Cause A], failing to target [Mechanism B] leaves [Outcome C] largely unresolved.',
            conclusion:
              'In conclusion, raising fuel prices is far from the best solution; governments should instead regulate heavy industry and invest in clean energy.',
          },
          '8.0-9.0': {
            intro:
              'Proponents contend that hiking motor fuel duties is the supreme remedy for ecological crises. I fundamentally disagree, as regressive energy taxes penalize vulnerable commuters while leaving systemic industrial emissions unaddressed.',
            body1:
              'Primarily, escalating petrol prices inflict disproportionate hardship on outer-urban workers. Because [Cause A], households absorb [Mechanism B], culminating in [Outcome C].',
            body2:
              'More importantly, private transport represents only a fraction of planetary degradation. Given that [Cause A], neglecting [Mechanism B] ensures [Outcome C] persists unabated.',
            conclusion:
              'In conclusion, penalizing motorists at the pump is counterproductive; decisive reform must target coal power and industrial regulation.',
          },
        },
        translationScaffolds: {
          '01': 'Một số người cho rằng tăng giá nhiên liệu là cách tốt nhất để giải quyết các vấn đề môi trường. Tôi hoàn toàn không đồng ý với quan điểm này vì xăng dầu đắt đỏ gây gánh nặng bất công lên người lao động bình thường trong khi bỏ qua ô nhiễm công nghiệp quy mô lớn.',
          '02': 'Thứ nhất, nhiên liệu đắt đỏ đóng vai trò như một sắc thuế bất công đối với hộ thu nhập thấp. Vì người lao động ngoại ô thiếu mạng lưới tàu điện thay thế, họ vẫn phải đổ xăng đi làm hằng ngày, khiến chi phí sinh hoạt và giá hàng hóa leo thang mà lượng xe ít giảm. Thực tế tại nhiều nước cho thấy tăng thuế xăng từng gây phản ứng gay gắt từ người lao động nông thôn.',
          '03': 'Thứ hai, khí thải xe cộ chỉ là một phần của suy thoái sinh thái toàn cầu. Vì sản xuất công nghiệp, nhiệt điện than và phá rừng mới là nguồn phát thải chủ yếu, nếu không đầu tư năng lượng tái tạo và siết chuẩn nhà máy thì khủng hoảng môi trường vẫn không được giải quyết tận gốc.',
          '04': 'Tóm lại, tăng giá nhiên liệu không phải là giải pháp tối ưu cho môi trường. Chính phủ nên tập trung điều tiết khí thải công nghiệp và trợ giá chuyển đổi năng lượng sạch thay vì đặt gánh nặng chi phí lên người dân.',
          '05': 'Hãy dịch hoàn chỉnh cả bài 4 đoạn sang tiếng Anh học thuật, nêu bật lập trường phản đối có căn cứ kinh tế – môi trường.',
        },
      },
    ],
    independentPromptEn:
      'Some people believe that governments should invest heavily in public transportation rather than building new roads. Do you agree or disagree?',
    independentPromptVi:
      'Một số người cho rằng chính phủ nên đầu tư mạnh vào giao thông công cộng thay vì xây dựng thêm đường bộ mới. Bạn đồng ý hay không đồng ý?',
  },
  {
    id: 'topic-edu-practical',
    bandTier: '7.0-7.5',
    essayTypeKey: 'discuss_both',
    examSourceVi: 'Đề thi thật IELTS Quốc tế (Chủ đề Giáo dục Đại học)',
    categoryVi: 'Giáo dục & Định hướng nghề nghiệp',
    questionTypeVi: 'Discuss Both Views and Give Your Opinion',
    titleVi: 'Giáo dục Đại học: Lý thuyết học thuật hay Kỹ năng thực tiễn?',
    promptEn:
      'Some people think that universities should focus on providing academic knowledge, while others believe they should prepare students for specific future careers. Discuss both views and give your own opinion.',
    promptVi:
      'Một số người cho rằng đại học nên tập trung cung cấp kiến thức học thuật, trong khi những người khác tin rằng đại học nên chuẩn bị cho sinh viên kỹ năng nghề nghiệp cụ thể. Hãy thảo luận cả hai quan điểm và nêu ý kiến cá nhân.',
    keywords: ['universities', 'academic knowledge', 'specific future careers', 'discuss both views'],
    pitfallsVi: [
      'Thảo luận lệch: chỉ viết sâu về một vế và lướt qua vế còn lại (làm giảm Task Response xuống 5.5–6.0).',
      'Quên nêu quan điểm cá nhân rõ ràng ở Mở bài và xuyên suốt Thân bài 02 / Kết bài.',
    ],
    backgroundKnowledgeVi: {
      title: 'Kiến thức nền: Sứ mệnh Song hành của Giáo dục Đại học',
      summary:
        'Đại học truyền thống coi trọng tư duy phản biện, phương pháp luận nghiên cứu và tri thức nền tảng (foundational theory) giúp người học thích nghi qua nhiều thập kỷ biến động. Ngược lại, thị trường lao động hiện đại đòi hỏi sinh viên mới ra trường có năng lực thực thi ngay (job-ready competencies) để giảm chi phí đào tạo lại cho doanh nghiệp.',
      keyFacts: [
        'Kiến thức chuyên môn hẹp dễ lỗi thời nhanh trong kỷ nguyên công nghệ, trong khi tư duy phân tích có giá trị bền vững.',
        'Mô hình giáo dục kết hợp thực tập (work-integrated learning) giúp cầu nối lý thuyết và thực hành hiệu quả nhất.',
      ],
    },
    vocabList: [
      // Tier 1 (1-20): Band 6.0 - 6.5
      {
        id: 'edu-v1',
        stt: 1,
        term: 'theoretical knowledge',
        ipa: '/ˌθɪəˈret.ɪ.kəl ˈnɒl.ɪdʒ/',
        pos: 'n',
        meaningVi: 'kiến thức lý thuyết nền tảng',
        exampleEn: 'Universities traditionally emphasize theoretical knowledge in science and law.',
        exampleVi: 'Các trường đại học truyền thống chú trọng kiến thức lý thuyết trong khoa học và luật.',
      },
      {
        id: 'edu-v2',
        stt: 2,
        term: 'practical job skills',
        ipa: '/ˈpræk.tɪ.kəl dʒɒb skɪlz/',
        pos: 'n',
        meaningVi: 'kỹ năng nghề nghiệp thực tế',
        exampleEn: 'Graduates with practical job skills require less training from employers.',
        exampleVi: 'Sinh viên tốt nghiệp có kỹ năng nghề nghiệp thực tế cần ít đào tạo lại từ nhà tuyển dụng hơn.',
      },
      {
        id: 'edu-v3',
        stt: 3,
        term: 'critical thinking faculties',
        ipa: '/ˈkrɪt.ɪ.kəl ˈθɪŋ.kɪŋ ˈfæk.əl.tiz/',
        pos: 'n',
        meaningVi: 'năng lực tư duy phản biện',
        exampleEn: 'Theoretical inquiry sharpens students’ critical thinking faculties.',
        exampleVi: 'Nghiên cứu lý thuyết mài giũa năng lực tư duy phản biện của sinh viên.',
      },
      {
        id: 'edu-v4',
        stt: 4,
        term: 'employability prospects',
        ipa: '/ɪmˌplɔɪ.əˈbɪl.ə.ti ˈprɒs.pekts/',
        pos: 'n',
        meaningVi: 'triển vọng tìm được việc làm',
        exampleEn: 'Hands-on workshops significantly strengthen students’ employability prospects.',
        exampleVi: 'Các buổi thực hành giúp củng cố đáng kể triển vọng việc làm của sinh viên.',
      },
      {
        id: 'edu-v5',
        stt: 5,
        term: 'bridge the gap between',
        ipa: '/brɪdʒ ðə ɡæp bɪˈtwiːn/',
        pos: 'phr',
        meaningVi: 'thu hẹp khoảng cách giữa',
        exampleEn: 'Mandatory internships help bridge the gap between lecture halls and workplaces.',
        exampleVi: 'Thực tập bắt buộc giúp thu hẹp khoảng cách giữa giảng đường và nơi làm việc.',
      },
      {
        id: 'edu-v6',
        stt: 6,
        term: 'equip graduates with',
        ipa: '/ɪˈkwɪp ˈɡrædʒ.u.əts wɪð/',
        pos: 'prep phr',
        meaningVi: 'trang bị cho sinh viên tốt nghiệp',
        exampleEn: 'Practical projects equip graduates with transferable problem-solving habits.',
        exampleVi: 'Dự án thực hành trang bị cho sinh viên tốt nghiệp thói quen giải quyết vấn đề linh hoạt.',
      },
      {
        id: 'edu-v7',
        stt: 7,
        term: 'rote memorization',
        ipa: '/rəʊt ˌmem.ə.raɪˈzeɪ.ʃən/',
        pos: 'n',
        meaningVi: 'việc học thuộc lòng máy móc',
        exampleEn: 'Modern workplaces value analytical depth over rote memorization.',
        exampleVi: 'Nơi làm việc hiện đại coi trọng chiều sâu phân tích hơn là học thuộc lòng máy móc.',
      },
      {
        id: 'edu-v8',
        stt: 8,
        term: 'career-oriented curricula',
        ipa: '/kəˈrɪə ˈɔː.ri.en.tɪd kəˈrɪk.jə.lə/',
        pos: 'n',
        meaningVi: 'chương trình học định hướng nghề nghiệp',
        exampleEn: 'Career-oriented curricula allow undergraduates to practice real industry tools.',
        exampleVi: 'Chương trình định hướng nghề nghiệp giúp sinh viên thực hành công cụ thực tế của ngành.',
      },
      {
        id: 'edu-v9',
        stt: 9,
        term: 'independent research',
        ipa: '/ˌɪn.dɪˈpen.dənt rɪˈsɜːtʃ/',
        pos: 'n',
        meaningVi: 'nghiên cứu độc lập',
        exampleEn: 'Writing a thesis develops independent research and analytical discipline.',
        exampleVi: 'Viết khóa luận phát triển năng lực nghiên cứu độc lập và kỷ luật phân tích.',
      },
      {
        id: 'edu-v10',
        stt: 10,
        term: 'meet employer expectations',
        ipa: '/miːt ɪmˈplɔɪ.ər ˌek.spekˈteɪ.ʃənz/',
        pos: 'phr',
        meaningVi: 'đáp ứng kỳ vọng của nhà tuyển dụng',
        exampleEn: 'Applied courses ensure fresh graduates meet employer expectations immediately.',
        exampleVi: 'Các môn ứng dụng giúp sinh viên mới ra trường đáp ứng ngay kỳ vọng nhà tuyển dụng.',
      },
      {
        id: 'edu-v11',
        stt: 11,
        term: 'vocational readiness',
        ipa: '/vəʊˈkeɪ.ʃən.əl ˈred.i.nəs/',
        pos: 'n',
        meaningVi: 'sự sẵn sàng cho nghề nghiệp thực tế',
        exampleEn: 'Employers increasingly prioritize vocational readiness over pure exam scores.',
        exampleVi: 'Nhà tuyển dụng ngày càng ưu tiên sự sẵn sàng nghề nghiệp hơn điểm thi thuần túy.',
      },
      {
        id: 'edu-v12',
        stt: 12,
        term: 'change careers frequently',
        ipa: '/tʃeɪndʒ kəˈrɪəz ˈfriː.kwənt.li/',
        pos: 'phr',
        meaningVi: 'chuyển đổi nghề nghiệp thường xuyên',
        exampleEn: 'Modern professionals often change careers frequently across their working lives.',
        exampleVi: 'Người lao động hiện đại thường xuyên chuyển đổi nghề nghiệp suốt đời làm việc.',
      },
      {
        id: 'edu-v13',
        stt: 13,
        term: 'transferable soft skills',
        ipa: '/trænsˈfɜː.rə.bəl sɒft skɪlz/',
        pos: 'n',
        meaningVi: 'kỹ năng mềm có thể chuyển đổi liên ngành',
        exampleEn: 'Debates and teamwork cultivate transferable soft skills like persuasion.',
        exampleVi: 'Tranh biện và làm việc nhóm bồi đắp kỹ năng mềm liên ngành như khả năng thuyết phục.',
      },
      {
        id: 'edu-v14',
        stt: 14,
        term: 'smooth transition into',
        ipa: '/smuːð trænˈzɪʃ.ən ˈɪn.tuː/',
        pos: 'prep phr',
        meaningVi: 'bước chuyển tiếp suôn sẻ vào',
        exampleEn: 'Applied projects facilitate a smooth transition into competitive job markets.',
        exampleVi: 'Các dự án ứng dụng giúp sinh viên chuyển tiếp suôn sẻ vào thị trường lao động cạnh tranh.',
      },
      {
        id: 'edu-v15',
        stt: 15,
        term: 'academic rigor',
        ipa: '/ˌæk.əˈdem.ɪk ˈrɪɡ.ər/',
        pos: 'n',
        meaningVi: 'tính chặt chẽ, chuẩn mực học thuật',
        exampleEn: 'Maintaining academic rigor prevents degrees from becoming overly narrow.',
        exampleVi: 'Duy trì chuẩn mực học thuật giúp bằng đại học không bị thu hẹp quá mức.',
      },
      {
        id: 'edu-v16',
        stt: 16,
        term: 'combine theory with practice',
        ipa: '/kəmˈbaɪn ˈθɪə.ri wɪð ˈpræk.tɪs/',
        pos: 'phr',
        meaningVi: 'kết hợp lý thuyết với thực hành',
        exampleEn: 'Leading universities combine theory with practice through lab placements.',
        exampleVi: 'Các đại học hàng đầu kết hợp lý thuyết với thực hành qua thực tập phòng lab.',
      },
      {
        id: 'edu-v17',
        stt: 17,
        term: 'on-the-job training',
        ipa: '/ɒn ðə dʒɒb ˈtreɪ.nɪŋ/',
        pos: 'n',
        meaningVi: 'đào tạo trực tiếp trong quá trình làm việc',
        exampleEn: 'Firms prefer candidates who need minimal on-the-job training.',
        exampleVi: 'Doanh nghiệp ưa chuộng ứng viên cần ít thời gian đào tạo lại khi nhận việc.',
      },
      {
        id: 'edu-v18',
        stt: 18,
        term: 'lifelong learning habits',
        ipa: '/ˈlaɪf.lɒŋ ˈlɜː.nɪŋ ˈhæb.ɪts/',
        pos: 'n',
        meaningVi: 'thói quen học tập suốt đời',
        exampleEn: 'Broad education instills lifelong learning habits in young adults.',
        exampleVi: 'Giáo dục nền tảng rộng hình thành thói quen học tập suốt đời cho người trẻ.',
      },
      {
        id: 'edu-v19',
        stt: 19,
        term: 'narrow technical focus',
        ipa: '/ˈnær.əʊ ˈtek.nɪ.kəl ˈfəʊ.kəs/',
        pos: 'n',
        meaningVi: 'sự tập trung kỹ thuật quá hẹp',
        exampleEn: 'An overly narrow technical focus limits future promotion opportunities.',
        exampleVi: 'Tập trung kỹ thuật quá hẹp hạn chế cơ hội thăng tiến sau này.',
      },
      {
        id: 'edu-v20',
        stt: 20,
        term: 'strike a balance between',
        ipa: '/straɪk ə ˈbæl.əns bɪˈtwiːn/',
        pos: 'phr',
        meaningVi: 'đạt được sự cân bằng giữa',
        exampleEn: 'Higher education should strike a balance between scholarship and job readiness.',
        exampleVi: 'Giáo dục đại học cần đạt được sự cân bằng giữa học thuật và sẵn sàng nghề nghiệp.',
      },
      // Tier 2 (21-25): Band 7.0 - 7.5
      {
        id: 'edu-v21',
        stt: 21,
        term: 'render skills obsolete',
        ipa: '/ˈren.dər skɪlz ˌɒb.səlˈiːt/',
        pos: 'pattern',
        meaningVi: 'khiến kỹ năng trở nên lỗi thời',
        exampleEn: 'Rapid industry shifts can render narrow technical skills obsolete.',
        exampleVi: 'Biến động ngành nhanh chóng có thể khiến các kỹ năng kỹ thuật hẹp trở nên lỗi thời.',
      },
      {
        id: 'edu-v22',
        stt: 22,
        term: 'strike a delicate balance',
        ipa: '/straɪk ə ˈdel.ɪ.kət ˈbæl.əns/',
        pos: 'phr',
        meaningVi: 'đạt được sự cân bằng tinh tế',
        exampleEn: 'Curricula must strike a delicate balance between theory and practice.',
        exampleVi: 'Chương trình học phải đạt được sự cân bằng tinh tế giữa lý thuyết và thực hành.',
      },
      {
        id: 'edu-v23',
        stt: 23,
        term: 'long-term intellectual adaptability',
        ipa: '/lɒŋ tɜːm ˌɪn.təlˈek.tʃu.əl əˌdæp.təˈbɪl.ə.ti/',
        pos: 'n',
        meaningVi: 'khả năng thích ứng trí tuệ dài hạn',
        exampleEn: 'Academic depth nurtures long-term intellectual adaptability across career changes.',
        exampleVi: 'Chiều sâu học thuật nuôi dưỡng khả năng thích ứng trí tuệ dài hạn qua nhiều lần chuyển nghề.',
      },
      {
        id: 'edu-v24',
        stt: 24,
        term: 'work-integrated learning',
        ipa: '/wɜːk ˈɪn.tɪ.ɡreɪ.tɪd ˈlɜː.nɪŋ/',
        pos: 'n',
        meaningVi: 'mô hình học tập tích hợp thực tế công việc',
        exampleEn: 'Work-integrated learning connects academic concepts to live client challenges.',
        exampleVi: 'Học tập tích hợp công việc gắn kết khái niệm học thuật với bài toán thực tế của doanh nghiệp.',
      },
      {
        id: 'edu-v25',
        stt: 25,
        term: 'intellectual resilience',
        ipa: '/ˌɪn.təlˈek.tʃu.əl rɪˈzɪl.jəns/',
        pos: 'n',
        meaningVi: 'sức bền và sự linh hoạt tư duy',
        exampleEn: 'Foundational disciplines build intellectual resilience amid economic uncertainty.',
        exampleVi: 'Các môn nền tảng xây dựng sức bền tư duy giữa biến động kinh tế.',
      },
      // Tier 3 (26-30): Band 8.0 - 9.0
      {
        id: 'edu-v26',
        stt: 26,
        term: 'commodify higher education',
        ipa: '/kəˈmɒd.ɪ.faɪ ˈhaɪ.ər ˌedʒ.ʊˈkeɪ.ʃən/',
        pos: 'phr',
        meaningVi: 'thương mại hóa giáo dục đại học',
        exampleEn: 'Purely vocational mandates risk commodifying higher education into job factories.',
        exampleVi: 'Chỉ chạy theo đào tạo nghề dễ biến giáo dục đại học thành dây chuyền cấp chứng chỉ.',
      },
      {
        id: 'edu-v27',
        stt: 27,
        term: 'cross-disciplinary synthesis',
        ipa: '/krɒs ˌdɪs.əˈplɪn.ər.i ˈsɪn.θə.sɪs/',
        pos: 'n',
        meaningVi: 'tư duy tổng hợp liên ngành',
        exampleEn: 'Complex global problems demand cross-disciplinary synthesis taught in universities.',
        exampleVi: 'Các vấn đề toàn cầu phức tạp đòi hỏi tư duy tổng hợp liên ngành được rèn ở đại học.',
      },
      {
        id: 'edu-v28',
        stt: 28,
        term: 'mutually reinforcing missions',
        ipa: '/ˈmjuː.tʃu.ə.li ˌriː.ɪnˈfɔː.sɪŋ ˈmɪʃ.ənz/',
        pos: 'n',
        meaningVi: 'hai sứ mệnh bổ trợ lẫn nhau',
        exampleEn: 'Scholarship and career preparation are mutually reinforcing missions rather than rivals.',
        exampleVi: 'Nghiên cứu học thuật và chuẩn bị nghề nghiệp là hai sứ mệnh bổ trợ thay vì đối lập.',
      },
      {
        id: 'edu-v29',
        stt: 29,
        term: 'future-proof graduates',
        ipa: '/ˈfjuː.tʃə pruːf ˈɡrædʒ.u.əts/',
        pos: 'phr',
        meaningVi: 'trang bị năng lực bền vững trước tương lai cho sinh viên',
        exampleEn: 'Conceptual mastery helps future-proof graduates against rapid automation.',
        exampleVi: 'Làm chủ tư duy khái niệm giúp sinh viên vững vàng trước làn sóng tự động hóa.',
      },
      {
        id: 'edu-v30',
        stt: 30,
        term: 'pedagogical equilibrium',
        ipa: '/ˌped.əˈɡɒdʒ.ɪ.kəl ˌiː.kwɪˈlɪb.ri.əm/',
        pos: 'n',
        meaningVi: 'sự cân bằng sư phạm',
        exampleEn: 'Achieving pedagogical equilibrium produces adaptable yet employable citizens.',
        exampleVi: 'Đạt được sự cân bằng sư phạm tạo ra thế hệ vừa thích nghi tốt vừa có năng lực làm việc ngay.',
      },
    ],
    approaches: [
      {
        id: 'edu-synthesis',
        titleVi: 'Hướng chuẩn: Thảo luận 2 chiều & Ủng hộ tích hợp cả hai',
        stanceEn:
          'While pure academic grounding fosters adaptability and vocational training eases job entry, universities should strike a balance between both missions.',
        stanceVi:
          'Trong khi nền tảng học thuật nuôi dưỡng khả năng thích ứng và đào tạo nghề giúp dễ xin việc, đại học nên cân bằng hài hòa cả hai sứ mệnh.',
        introVi:
          'Nêu tranh luận về mục tiêu giáo dục đại học: kiến thức hàn lâm vs kỹ năng nghề nghiệp. Nêu quan điểm cá nhân: cả hai đều thiết yếu và cần được tích hợp cân bằng.',
        body1: {
          pointVi: 'Phân tích quan điểm 1: Vai trò không thể thay thế của tri thức học thuật nền tảng.',
          explainChain: {
            causeA: '(A) Đào tạo học thuật chuyên sâu rèn luyện năng lực tư duy phản biện và phương pháp nghiên cứu.',
            mechanismB: '(B) Trong bối cảnh biến động ngành nghề có thể khiến kỹ năng hẹp trở nên lỗi thời, nền tảng lý thuyết giúp sinh viên tự học kiến thức mới.',
            outcomeC: '(C) Nhờ vậy, cử nhân sở hữu khả năng thích ứng trí tuệ dài hạn thay vì phụ thuộc vào một công cụ nhất thời.',
          },
          exampleVi: 'Ví dụ: Sinh viên nắm vững toán học và thuật toán nền tảng dễ dàng chuyển đổi giữa nhiều ngôn ngữ lập trình mới.',
          linkVi: 'Bởi thế, xem nhẹ lý thuyết hàn lâm sẽ làm suy yếu tiềm năng phát triển lâu dài của người học.',
        },
        body2: {
          pointVi: 'Phân tích quan điểm 2 & Quan điểm cá nhân: Sự cần thiết của kỹ năng nghề nghiệp và cách cân bằng.',
          explainChain: {
            causeA: '(A) Tuy nhiên, sinh viên cần sự sẵn sàng nghề nghiệp để đáp ứng kỳ vọng thực tế của nhà tuyển dụng.',
            mechanismB: '(B) Khi trường học lồng ghép dự án thực tế và kỳ thực tập để thu hẹp khoảng cách giữa giảng đường và doanh nghiệp.',
            outcomeC: '(C) Chương trình đào tạo trang bị cho sinh viên tốt nghiệp khả năng chuyển tiếp suôn sẻ vào thị trường việc làm.',
          },
          exampleVi: 'Ví dụ: Các ngành kỹ thuật và kinh doanh kết hợp học kỳ doanh nghiệp giúp sinh viên có việc làm ngay sau tốt nghiệp.',
          linkVi: 'Vì vậy, đạt được sự cân bằng tinh tế giữa học thuật và thực tiễn là hướng đi tối ưu nhất.',
        },
        conclusionVi:
          'Tóm lại, đại học vừa cần giữ vững chiều sâu học thuật cho sự thích ứng dài hạn, vừa phải tích hợp thực hành để đảm bảo đầu ra nghề nghiệp.',
        templateFrames: {
          intro:
            'The primary mission of tertiary education remains a subject of debate, with some prioritizing scholarly theory and others advocating career-specific training. This essay examines both perspectives before arguing that universities should strike a deliberate balance.',
          body1:
            'Advocates of pure academic focus rightly emphasize enduring cognitive value. By cultivating [Cause A], theoretical study protects graduates when market shifts [Mechanism B], thereby ensuring [Outcome C].',
          body2:
            'Nevertheless, preparing students for concrete professions is equally indispensable. Incorporating applied modules helps [Mechanism B] and [Outcome C], which represents the most pragmatic compromise.',
          conclusion:
            'In conclusion, while foundational scholarship builds lifelong intellectual resilience, integrating practical career preparation remains essential for graduate employability.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Some people believe universities should teach academic knowledge, while others think they should focus on job skills. This essay looks at both sides and argues that universities should combine both.',
            body1:
              'On the one hand, academic knowledge develops strong thinking skills. Because [Cause A], graduates can adapt when jobs [Mechanism B], leading to [Outcome C].',
            body2:
              'On the other hand, practical training helps young people get hired faster. When schools provide internships to [Mechanism B], students gain [Outcome C].',
            conclusion:
              'In conclusion, mixing theory with practical job training is the best way for universities to support students.',
          },
          '6.0-6.5': {
            intro:
              'People disagree about whether universities should teach academic knowledge or practical job skills. This essay will discuss both views and explain why schools should strike a balance between them.',
            body1:
              'On the one hand, academic subjects help students think more deeply. Because [Cause A], graduates can cope when industries [Mechanism B], leading to [Outcome C].',
            body2:
              'On the other hand, practical training is also necessary to meet employer expectations. When universities add internships to [Mechanism B], students achieve [Outcome C].',
            conclusion:
              'In conclusion, combining theoretical knowledge with practical job skills is the best way to prepare young people for the future.',
          },
          '7.0-7.5': {
            intro:
              'The primary mission of tertiary education remains a subject of debate, with some prioritizing scholarly theory and others advocating career-specific training. This essay examines both perspectives before arguing that universities should strike a delicate balance.',
            body1:
              'Advocates of pure academic focus rightly emphasize enduring cognitive value. By cultivating [Cause A], theoretical study protects graduates when market shifts [Mechanism B], thereby ensuring [Outcome C].',
            body2:
              'Nevertheless, preparing students for concrete professions is equally indispensable. Incorporating applied modules helps [Mechanism B] and [Outcome C], which represents the most pragmatic compromise.',
            conclusion:
              'In conclusion, while foundational scholarship builds lifelong intellectual resilience, integrating practical career preparation remains essential for graduate employability.',
          },
          '8.0-9.0': {
            intro:
              'Whether higher education ought to privilege theoretical inquiry or vocational specialization remains a perennial debate. Having weighed both philosophies, I contend that scholarship and employability are mutually reinforcing missions requiring pedagogical equilibrium.',
            body1:
              'Proponents of pure academic rigor advance a compelling case centered on cognitive longevity. Insofar as [Cause A], conceptual depth insulates alumni when technological upheaval threatens to [Mechanism B], ultimately fostering [Outcome C].',
            body2:
              'Even so, neglecting vocational readiness risks alienating graduates from an unforgiving labor market. Embedding work-integrated learning serves to [Mechanism B], facilitating [Outcome C] without commodifying higher education.',
            conclusion:
              'In conclusion, universities flourish best when they future-proof graduates through rigorous theory while anchoring that knowledge in real-world practice.',
          },
        },
        translationScaffolds: {
          '01': 'Sứ mệnh cốt lõi của giáo dục đại học vẫn là chủ đề gây nhiều tranh luận: một bên cho rằng nhà trường nên chú trọng kiến thức học thuật, trong khi bên kia đề cao việc chuẩn bị kỹ năng nghề nghiệp cụ thể. Bài viết sẽ phân tích cả hai quan điểm trước khi khẳng định rằng các trường đại học cần đạt được sự cân bằng tinh tế giữa hai mục tiêu này.',
          '02': 'Những người ủng hộ giáo dục hàn lâm có lý do chính đáng khi nhấn mạnh giá trị lâu bền của tri thức nền tảng. Thông qua nghiên cứu lý thuyết, sinh viên được rèn luyện năng lực tư duy phản biện và khả năng phân tích độc lập. Trong bối cảnh công nghệ thay đổi nhanh có thể khiến các kỹ năng kỹ thuật hẹp trở nên lỗi thời chỉ sau vài năm, nền tảng học thuật vững chắc giúp người học tự cập nhật chuyên môn mới. Nhờ đó, họ phát triển được khả năng thích ứng trí tuệ dài hạn xuyên suốt sự nghiệp.',
          '03': 'Tuy nhiên, quan điểm coi trọng đào tạo định hướng nghề nghiệp cũng mang tính thực tiễn cao, và đây là yếu tố không thể tách rời khỏi chương trình hiện đại. Trên thực tế, doanh nghiệp kỳ vọng sự sẵn sàng cho nghề nghiệp thực tế ở ứng viên mới ra trường. Bằng cách kết hợp các học phần thực tập để thu hẹp khoảng cách giữa giảng đường và nơi làm việc, đại học có thể trang bị cho sinh viên tốt nghiệp những kỹ năng ứng dụng thiết thực và tạo bước chuyển tiếp suôn sẻ vào thị trường lao động.',
          '04': 'Tóm lại, dù tri thức học thuật tạo nền móng cho sự linh hoạt lâu dài, việc lồng ghép trải nghiệm nghề nghiệp vẫn vô cùng cần thiết cho sinh viên. Các trường đại học nên chủ động hợp tác với doanh nghiệp để thiết kế chương trình thực tập gắn liền thực tiễn.',
          '05': 'Hãy viết hoàn chỉnh cả bài gồm 4 đoạn bằng tiếng Anh học thuật, đảm bảo phân tích cân xứng cả 2 quan điểm và lồng ghép quan điểm cá nhân mạch lạc.',
        },
      },
      {
        id: 'edu-academic-first',
        titleVi: 'Hướng 2: Thảo luận 2 chiều & Nghiêng về Kiến thức Học thuật nền tảng',
        stanceEn:
          'While job-specific modules assist initial recruitment, I believe universities should primarily prioritize academic knowledge because foundational thinking ensures lifelong adaptability.',
        stanceVi:
          'Dù học phần nghề giúp xin việc ban đầu, tôi tin đại học nên ưu tiên kiến thức học thuật nền tảng vì tư duy sâu sắc giúp người học thích ứng suốt đời.',
        introVi:
          'Nêu tranh luận giữa kiến thức hàn lâm và đào tạo nghề cụ thể tại đại học. Thảo luận cả hai phía và khẳng định lập trường nghiêng về sứ mệnh học thuật nền tảng.',
        body1: {
          pointVi: 'Quan điểm đối lập: Vì sao nhiều người đòi hỏi đại học dạy kỹ năng nghề nghiệp cụ thể.',
          explainChain: {
            causeA: '(A) Học phí tăng cao khiến sinh viên kỳ vọng thu hồi vốn nhanh ngay sau khi tốt nghiệp.',
            mechanismB: '(B) Doanh nghiệp ưu tiên ứng viên thành thạo phần mềm, quy trình thực tế để giảm chi phí đào tạo lại.',
            outcomeC: '(C) Do đó, các khóa học hướng nghề tăng triển vọng có việc làm ngay trong ngắn hạn.',
          },
          exampleVi: 'Ví dụ: Sinh viên kế toán được thực hành phần mềm thuế trên lớp dễ bắt nhịp công việc ngay tuần đầu.',
          linkVi: 'Tuy nhiên, kỹ năng phần mềm cụ thể thường nhanh chóng lỗi thời chỉ sau vài năm.',
        },
        body2: {
          pointVi: 'Quan điểm ưu tiên (Học thuật): Giá trị bền vững của tư duy phản biện và tri thức nền tảng.',
          explainChain: {
            causeA: '(A) Tri thức hàn lâm và nghiên cứu độc lập rèn luyện năng lực phân tích bản chất vấn đề.',
            mechanismB: '(B) Khi công nghệ thay đổi hoặc người lao động chuyển đổi nghề nghiệp nhiều lần, tư duy nền tảng giúp họ tự học nhanh chóng.',
            outcomeC: '(C) Tránh biến đại học thành trung tâm dạy nghề ngắn hạn và bảo đảm sức bền trí tuệ suốt sự nghiệp.',
          },
          exampleVi: 'Ví dụ: Sinh viên nắm vững nguyên lý kinh tế học và thống kê dễ thăng tiến lên vai trò hoạch định chiến lược thay vì chỉ thao tác công cụ.',
          linkVi: 'Vì thế, giữ vững chuẩn mực học thuật phải là ưu tiên cốt lõi của giáo dục đại học.',
        },
        conclusionVi:
          'Tóm lại, dù kỹ năng nghề hữu ích cho bước khởi đầu, đại học vẫn cần đặt trọng tâm vào tri thức học thuật để bảo đảm năng lực thích ứng lâu dài cho sinh viên.',
        templateFrames: {
          intro:
            'Opinions differ on whether universities should concentrate on scholarly knowledge or vocational preparation. Having examined both viewpoints, I contend that academic mastery must remain the foremost priority of higher education.',
          body1:
            'Proponents of career-oriented degrees highlight immediate employability. Given [Cause A], graduates equipped with practical tools meet [Mechanism B], thereby securing [Outcome C].',
          body2:
            'Nevertheless, universities exist primarily to cultivate deep intellectual adaptability. Because [Cause A], rigorous theoretical study ensures that when industries evolve, alumni possess [Mechanism B] and achieve [Outcome C].',
          conclusion:
            'In conclusion, while workplace readiness helps in the short run, prioritizing academic knowledge equips students for decades of career change.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Some people believe universities should focus on academic theory, while others prefer job skills. This essay looks at both views and explains why academic knowledge is more important.',
            body1:
              'On the one hand, job training helps graduates find work quickly. Because [Cause A], companies prefer staff who know [Mechanism B], leading to [Outcome C].',
            body2:
              'On the other hand, academic subjects give students lifelong thinking skills. Since [Cause A], graduates can easily learn new things when tools change, bringing [Outcome C].',
            conclusion:
              'In conclusion, job skills help at first, but academic knowledge is much more useful for a whole career.',
          },
          '6.0-6.5': {
            intro:
              'People hold different views on whether universities should focus on academic subjects or job training. While vocational skills ease early employment, I believe academic knowledge should remain the core focus.',
            body1:
              'On the one hand, career-focused courses answer immediate labor market demands. Because [Cause A], graduates with practical experience satisfy [Mechanism B], improving [Outcome C].',
            body2:
              'On the other hand, theoretical education builds lasting analytical habits. Since [Cause A], strong academic foundations enable adults to [Mechanism B], securing [Outcome C].',
            conclusion:
              'In conclusion, despite short-term hiring advantages of job training, universities should prioritize academic depth for long-term adaptability.',
          },
          '7.0-7.5': {
            intro:
              'Opinions differ on whether universities should concentrate on scholarly knowledge or vocational preparation. Having examined both viewpoints, I contend that academic mastery must remain the foremost priority of higher education.',
            body1:
              'Proponents of career-oriented degrees highlight immediate employability. Given [Cause A], graduates equipped with practical tools meet [Mechanism B], thereby securing [Outcome C].',
            body2:
              'Nevertheless, universities exist primarily to cultivate deep intellectual adaptability. Because [Cause A], rigorous theoretical study ensures that when industries evolve, alumni possess [Mechanism B] and achieve [Outcome C].',
            conclusion:
              'In conclusion, while workplace readiness helps in the short run, prioritizing academic knowledge equips students for decades of career change.',
          },
          '8.0-9.0': {
            intro:
              'Whether tertiary institutions ought to privilege foundational scholarship or vocational readiness sparks enduring debate. Weighing both perspectives, I maintain that preserving rigorous academic inquiry is paramount to future-proofing graduates.',
            body1:
              'Advocates of job-specific training rightly point to transitional efficiency. Under [Cause A], applied graduates satisfy [Mechanism B], accelerating [Outcome C].',
            body2:
              'Yet reducing universities to credential mills commodifies higher education. Insofar as [Cause A], conceptual mastery fosters [Mechanism B], safeguarding [Outcome C] across volatile careers.',
            conclusion:
              'In conclusion, short-term occupational skills are best acquired on the job, whereas universities must anchor lifelong intellectual resilience.',
          },
        },
        translationScaffolds: {
          '01': 'Quan điểm khác nhau xoay quanh việc đại học nên tập trung vào tri thức học thuật hay chuẩn bị nghề nghiệp cụ thể. Sau khi xem xét cả hai góc nhìn, tôi cho rằng làm chủ kiến thức hàn lâm vẫn phải là ưu tiên hàng đầu của giáo dục đại học.',
          '02': 'Những người ủng hộ bằng cấp định hướng nghề nghiệp nhấn mạnh khả năng có việc làm ngay. Trước áp lực học phí cao, sinh viên có kỹ năng ứng dụng dễ đáp ứng kỳ vọng của nhà tuyển dụng và nhanh chóng ổn định công việc đầu tiên. Ví dụ, sinh viên được thực hành phần mềm chuyên ngành thường ít cần đào tạo lại khi mới nhận việc.',
          '03': 'Tuy nhiên, sứ mệnh cốt lõi của đại học là nuôi dưỡng khả năng thích ứng trí tuệ dài hạn. Vì tri thức nền tảng rèn luyện tư duy phản biện và nghiên cứu độc lập, sinh viên tốt nghiệp có thể tự học các công nghệ mới khi kỹ năng kỹ thuật hẹp trở nên lỗi thời, bảo đảm bước tiến sự nghiệp suốt nhiều thập kỷ.',
          '04': 'Tóm lại, dù kỹ năng nghề giúp ích trong ngắn hạn, ưu tiên kiến thức học thuật trang bị cho sinh viên sức bền tư duy trước mọi biến động việc làm. Doanh nghiệp có thể đào tạo quy trình cụ thể tại chỗ, còn đại học cần giữ vững chiều sâu học thuật.',
          '05': 'Hãy viết hoàn chỉnh cả bài 4 đoạn bằng tiếng Anh học thuật, thảo luận đủ 2 chiều và bảo vệ lập trường nghiêng về học thuật.',
        },
      },
      {
        id: 'edu-career-first',
        titleVi: 'Hướng 3: Thảo luận 2 chiều & Nghiêng về Đào tạo Nghề nghiệp thực tiễn',
        stanceEn:
          'Although theoretical knowledge has intellectual merit, I believe universities should place greater emphasis on career-oriented training to curb graduate unemployment and close skill gaps.',
        stanceVi:
          'Dù kiến thức lý thuyết có giá trị trí tuệ, tôi tin đại học nên chú trọng hơn vào đào tạo kỹ năng nghề nghiệp để giảm thất nghiệp cử nhân và thu hẹp khoảng cách kỹ năng.',
        introVi:
          'Nêu tranh luận giữa giảng dạy lý thuyết và kỹ năng nghề nghiệp tại đại học. Thảo luận cả hai phía và nêu quan điểm nghiêng về định hướng nghề nghiệp thực tiễn.',
        body1: {
          pointVi: 'Quan điểm đối lập: Giá trị truyền thống của kiến thức hàn lâm rộng mở.',
          explainChain: {
            causeA: '(A) Các môn lý thuyết giúp sinh viên hiểu nguyên lý khoa học và tư duy trừu tượng.',
            mechanismB: '(B) Người học có khả năng tự nghiên cứu sâu hơn nếu theo đuổi con đường học giả hoặc bậc sau đại học.',
            outcomeC: '(C) Góp phần nuôi dưỡng tri thức khoa học cơ bản cho xã hội.',
          },
          exampleVi: 'Ví dụ: Nghiên cứu sinh vật lý lý thuyết cần nhiều năm đọc tài liệu hàn lâm trước khi làm thực nghiệm.',
          linkVi: 'Dù vậy, phần đông sinh viên ra trường đi làm doanh nghiệp chứ không làm nghiên cứu thuần túy.',
        },
        body2: {
          pointVi: 'Quan điểm ưu tiên (Hướng nghiệp): Giải quyết thất nghiệp trẻ và đáp ứng thị trường thực tế.',
          explainChain: {
            causeA: '(A) Nhiều cử nhân thiếu kỹ năng thực hành phải thất nghiệp hoặc làm trái ngành dù giữ bằng giỏi.',
            mechanismB: '(B) Khi đại học lồng ghép thực tập doanh nghiệp, dự án thật và kỹ năng mềm chuyên môn vào chương trình chính.',
            outcomeC: '(C) Sinh viên chuyển tiếp suôn sẻ vào thị trường lao động, nâng cao thu nhập và giảm chi phí đào tạo lại cho xã hội.',
          },
          exampleVi: 'Ví dụ: Các trường đại học công nghệ tại Đức gắn kết chặt chẽ kỳ thực tập trả lương với doanh nghiệp giúp tỷ lệ có việc làm sau tốt nghiệp rất cao.',
          linkVi: 'Bởi thế, định hướng nghề nghiệp thực tiễn mang lại lợi ích thiết thực nhất cho đa số người học.',
        },
        conclusionVi:
          'Tóm lại, dù tri thức hàn lâm rất đáng trân trọng, các trường đại học hiện đại cần ưu tiên chuẩn bị kỹ năng nghề nghiệp cụ thể để sinh viên tự tin lập nghiệp.',
        templateFrames: {
          intro:
            'Higher education faces growing debate over whether to stress abstract scholarship or job-ready competencies. While academic theory retains cultural value, I argue that universities should prioritize preparing students for specific careers.',
          body1:
            'Admittedly, pure academic study serves an important intellectual role. Through [Cause A], aspiring researchers develop [Mechanism B], supporting [Outcome C].',
          body2:
            'However, for the vast majority of undergraduates, vocational readiness is paramount. Because [Cause A], embedding [Mechanism B] ensures graduates enjoy [Outcome C].',
          conclusion:
            'In conclusion, although academic inquiry benefits future scholars, career-focused curricula deliver the most urgent value for today’s youth.',
        },
        bandTemplates: {
          '4.5-5.5': {
            intro:
              'Some people say universities should focus on academic theory, while others think they must teach specific job skills. While theory has some value, I believe practical career skills are more important today.',
            body1:
              'On the one hand, academic lessons help students understand big ideas. Through [Cause A], some learners gain [Mechanism B], which helps [Outcome C].',
            body2:
              'On the other hand, most students go to university to find a good job. Because [Cause A], adding [Mechanism B] gives young people [Outcome C].',
            conclusion:
              'In conclusion, teaching clear job skills is the best way for universities to prevent youth unemployment.',
          },
          '6.0-6.5': {
            intro:
              'Universities are divided between teaching broad academic theory and preparing students for concrete careers. Although scholarly subjects develop critical thinking, I believe career-oriented training deserves greater priority.',
            body1:
              'On the one hand, theoretical courses remain useful for certain fields. By studying [Cause A], future academics strengthen [Mechanism B], advancing [Outcome C].',
            body2:
              'On the other hand, modern economies demand immediately employable graduates. Because [Cause A], offering [Mechanism B] enables students to achieve [Outcome C].',
            conclusion:
              'In conclusion, while theory retains value for research, prioritizing job preparation solves graduate unemployment far more effectively.',
          },
          '7.0-7.5': {
            intro:
              'Higher education faces growing debate over whether to stress abstract scholarship or job-ready competencies. While academic theory retains cultural value, I argue that universities should prioritize preparing students for specific careers.',
            body1:
              'Admittedly, pure academic study serves an important intellectual role. Through [Cause A], aspiring researchers develop [Mechanism B], supporting [Outcome C].',
            body2:
              'However, for the vast majority of undergraduates, vocational readiness is paramount. Because [Cause A], embedding [Mechanism B] ensures graduates enjoy [Outcome C].',
            conclusion:
              'In conclusion, although academic inquiry benefits future scholars, career-focused curricula deliver the most urgent value for today’s youth.',
          },
          '8.0-9.0': {
            intro:
              'Whether higher education ought to remain a bastion of abstract inquiry or pivot toward occupational readiness sparks intense debate. While scholarly breadth holds undeniable merit, I contend that universities must prioritize career-specific preparation in an unforgiving labor market.',
            body1:
              'Supporters of traditional scholarship emphasize foundational inquiry. By fostering [Cause A], theoretical curricula sustain [Mechanism B], enriching [Outcome C].',
            body2:
              'Nevertheless, academic detachment leaves countless alumni underemployed. Given that [Cause A], integrating [Mechanism B] bridges the skills gap and secures [Outcome C].',
            conclusion:
              'In conclusion, elevating vocational readiness transforms degrees from abstract credentials into reliable engines of social mobility.',
          },
        },
        translationScaffolds: {
          '01': 'Giáo dục đại học đang đứng trước tranh luận ngày càng lớn về việc chú trọng kiến thức hàn lâm trừu tượng hay năng lực sẵn sàng cho công việc. Dù lý thuyết học thuật giữ giá trị trí tuệ nhất định, tôi cho rằng các trường đại học nên ưu tiên chuẩn bị cho sinh viên kỹ năng nghề nghiệp cụ thể.',
          '02': 'Phải thừa nhận rằng học tập học thuật thuần túy đóng vai trò quan trọng cho giới nghiên cứu. Thông qua tiếp cận nguyên lý khoa học cơ bản, những người theo đuổi bậc sau đại học rèn luyện phương pháp nghiên cứu độc lập để đóng góp vào tri thức chung của xã hội.',
          '03': 'Tuy nhiên, đối với đại đa số sinh viên, sự sẵn sàng nghề nghiệp mang ý nghĩa quyết định. Thực tế nhiều cử nhân thất nghiệp hoặc làm trái ngành vì thiếu kinh nghiệm thực hành; khi nhà trường lồng ghép thực tập doanh nghiệp và dự án thực tế vào chương trình chính, sinh viên sẽ chuyển tiếp suôn sẻ vào thị trường lao động và đáp ứng ngay kỳ vọng nhà tuyển dụng.',
          '04': 'Tóm lại, dù nghiên cứu hàn lâm cần thiết cho học giả tương lai, chương trình đào tạo định hướng nghề nghiệp mang lại giá trị cấp thiết nhất cho thế hệ trẻ hôm nay. Các trường đại học nên cập nhật giáo trình sát thực tế ngành nghề để bảo đảm sinh viên vững vàng lập nghiệp.',
          '05': 'Hãy viết hoàn chỉnh cả bài 4 đoạn bằng tiếng Anh học thuật, thảo luận đủ 2 chiều và bảo vệ lập trường ưu tiên đào tạo nghề nghiệp.',
        },
      },
    ],
    independentPromptEn:
      'Many young people today choose to take a gap year before starting university to work or travel. Do the advantages of this outweigh the disadvantages?',
    independentPromptVi:
      'Nhiều bạn trẻ hiện nay chọn nghỉ một năm (gap year) trước khi vào đại học để đi làm hoặc du lịch. Lợi ích của lựa chọn này có vượt trội hơn bất lợi không?',
  },
];

export const BUILTIN_TOPICS: IELTSTopic[] = [
  ...TIER_1_AND_2_TOPICS,
  ...CORE_TIER_3_TOPICS,
  ...TIER_3_EXTRA_AND_TIER_4_TOPICS,
];
