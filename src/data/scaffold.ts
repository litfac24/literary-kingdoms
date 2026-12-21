import type { ClubId } from '../types'

export interface ScaffoldWord {
  word: string
  gloss: string
  note: string
}

export interface ScaffoldPack {
  salutation: string
  signature: string
  professorKo: string
  words: ScaffoldWord[]
  wordSentencesKo: string[]
  sentenceKo: string
  sentenceEn: string
  sentence2Ko: string
  sentence2En: string
  notesKo: string[]
}

const PACKS: Record<string, ScaffoldPack> = {
  'letter-pride': {
    salutation: 'Dearest Scholar,',
    signature: 'Your Professor',
    professorKo:
      '제인 오스틴은 『오만과 편견』의 첫 문장을 세상의 상식처럼 들리게 씁니다. 이웃들은 재산 있는 독신 남자라면 반드시 아내를 원한다고 믿습니다. 그 믿음이 너무 자신만만해서 웃음이 됩니다. 번역은 뜻을 옮기는 일로 끝나지 않습니다. 그 건조한 미소를 남겨야 합니다.',
    words: [
      { word: 'truth', gloss: '진리', note: '이웃들이 진리처럼 여기는 말입니다.' },
      { word: 'universally', gloss: '보편적으로', note: '모두가 안다고 말하는 과장입니다.' },
      { word: 'acknowledged', gloss: '인정된', note: '이미 정해진 사실처럼 들립니다.' },
      { word: 'single', gloss: '독신의', note: '결혼하지 않은 남자를 가리킵니다.' },
      { word: 'possession', gloss: '소유', note: '재산을 가진 상태를 말합니다.' },
      { word: 'fortune', gloss: '재산', note: '돈과 신분을 함께 뜻합니다.' },
      { word: 'want', gloss: '필요로 함', note: '여기서는 아내가 필요하다는 이웃의 판단입니다.' },
      { word: 'wife', gloss: '아내', note: '문장이 도착하는 결론입니다.' },
      { word: 'man', gloss: '남자', note: '이야기의 혼인 시장에 놓인 인물입니다.' },
    ],
    wordSentencesKo: [
      '이웃들은 이 말을 truth라고 부르며, 이미 정해진 사실처럼 말합니다.',
      '그 믿음은 universally 퍼져 있다고 그들은 주장합니다.',
      '모두가 이미 acknowledged 했다고 문장은 선언합니다.',
      '이야기의 한가운데에는 single 남자가 놓입니다.',
      '그는 재산을 possession 한 사람으로 소개됩니다.',
      '그 재산은 fortune이라는 말로 불립니다.',
      '이웃은 그가 아내를 want 한다고 단정합니다.',
      '문장이 도착하는 결론은 wife입니다.',
      '그 판단의 대상은 한 man입니다.',
    ],
    sentenceKo: '상당한 재산을 가진 독신 남자라면 반드시 아내를 원할 것이라는 말은, 누구나 인정하는 진리이다.',
    sentenceEn: 'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.',
    sentence2Ko: '그런 남자의 감정이나 생각을 이웃이 거의 알지 못해도, 이 진리는 주변 가족들의 마음에 굳게 박혀 있어 그는 그들 딸 가운데 누군가의 정당한 소유물로 여겨진다.',
    sentence2En:
      'However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered the rightful property of some one or other of their daughters.',
    notesKo: [
      'universally acknowledged는 모두가 인정한다는 공식적인 목소리입니다.',
      'must be in want of a wife는 이웃의 단정이지, 오스틴의 조언이 아닙니다.',
    ],
  },
  'letter-philosophy': {
    salutation: 'Dearest Scholar,',
    signature: 'Your Professor',
    professorKo:
      '유령이 말한 뒤 햄릿은 호레이쇼에게 세상이 학자의 체계보다 넓다고 말합니다. 여기서 philosophy는 오늘날의 좁은 철학만이 아닙니다. 호레이쇼가 배운 학문, 설명할 수 있는 것에 대한 훈련에 가깝습니다. dreamt of는 논리 문제를 틀렸다는 뜻이 아니라, 눈앞의 일을 상상조차 하지 못했다는 뜻입니다.',
    words: [
      { word: 'heaven', gloss: '하늘', note: '눈에 보이는 세계 너머를 가리킵니다.' },
      { word: 'earth', gloss: '땅', note: '사람이 안다고 여기는 세계입니다.' },
      { word: 'Horatio', gloss: '호레이쇼', note: '햄릿의 학자 친구입니다.' },
      { word: 'dreamt', gloss: '꿈꾼', note: '상상하거나 떠올린다는 뜻입니다.' },
      { word: 'philosophy', gloss: '학문, 자연철학', note: '좁은 뜻의 철학만은 아닙니다.' },
      { word: 'more', gloss: '더 많은', note: '호레이쇼의 앎을 넘어서는 것들입니다.' },
      { word: 'things', gloss: '것들', note: '유령처럼 설명되지 않는 존재입니다.' },
      { word: 'your', gloss: '그대의', note: '햄릿이 친구에게 직접 건네는 말입니다.' },
      { word: 'are', gloss: '있다', note: '존재가 실제로 있음을 말합니다.' },
    ],
    wordSentencesKo: [
      '햄릿은 눈에 보이는 세계 너머의 heaven을 먼저 부릅니다.',
      '사람이 안다고 여기는 earth도 그 옆에 놓입니다.',
      '그는 학자 친구 Horatio에게 직접 말을 건넵니다.',
      '호레이쇼의 학문은 그 일을 dreamt 하지도 못했다고 합니다.',
      '여기서 philosophy는 좁은 뜻의 철학만은 아닙니다.',
      '세상에는 호레이쇼가 아는 것보다 more 많은 것이 있습니다.',
      '그 더 많은 것은 things, 곧 설명되지 않는 존재들입니다.',
      '햄릿은 your라고 부르며 친구의 앎을 가리킵니다.',
      '그는 그런 것들이 실제로 are, 곧 있다고 말합니다.',
    ],
    sentenceKo: '호레이쇼, 하늘과 땅에는 그대의 학문이 꿈에도 그려 보지 못한 것들이 더 많이 있다네.',
    sentenceEn: 'There are more things in heaven and earth, Horatio, Than are dreamt of in your philosophy.',
    sentence2Ko: '아, 이 너무도 단단한 살이 녹아, 이슬이 되어 흩어졌으면!',
    sentence2En: 'O, that this too too solid flesh would melt, Thaw, and resolve itself into a dew!',
    notesKo: [
      'philosophy는 호레이쇼의 학문을 가리키며, 현대의 철학 과목으로만 좁히면 장면이 작아집니다.',
      'dreamt of는 논리로 설명하지 못함이 아니라, 아직 상상하지 못했음을 말합니다.',
    ],
  },
  'letter-shakespeare': {
    salutation: 'Dearest Scholar,',
    signature: 'William Shakespeare',
    professorKo:
      '셰익스피어는 자신이 무엇을 의도했는지 단정하지 않습니다. 그는 햄릿이 견딜 것인가 행동할 것인가를 묻는 장면을 남겼고, 독자들은 지금도 그 머뭇거림을 두고 다툽니다. 작가는 자신이 적은 문장을 보여 줄 뿐, 당신의 판단을 대신하지 않습니다.',
    words: [
      { word: 'To', gloss: '~하는 것', note: '존재할 것인가를 여는 말입니다.' },
      { word: 'be', gloss: '존재하다', note: '살아 있음과 견딤을 함께 묻습니다.' },
      { word: 'or', gloss: '혹은', note: '두 길을 나란히 놓습니다.' },
      { word: 'not', gloss: '아닌', note: '존재를 부정하는 쪽입니다.' },
      { word: 'that', gloss: '그것', note: '앞의 물음을 다시 가리킵니다.' },
      { word: 'is', gloss: '~이다', note: '판단을 잠시 멈춥니다.' },
      { word: 'the', gloss: '그', note: '하나의 물음을 특정합니다.' },
      { word: 'question', gloss: '물음', note: '희곡이 닫지 않은 질문입니다.' },
      { word: 'suffer', gloss: '견디다', note: '다음 행에서 고난을 받는다는 뜻입니다.' },
    ],
    wordSentencesKo: [
      '햄릿의 독백은 To로 열리며, 무엇을 할 것인가를 묻습니다.',
      '그 물음의 중심은 be, 곧 존재할 것인가입니다.',
      '이어서 or가 두 길을 나란히 놓습니다.',
      '다른 길은 not, 곧 존재하지 않는 쪽입니다.',
      '햄릿은 that이라고 앞의 물음을 다시 가리킵니다.',
      '그는 is라고 말하며 판단을 잠시 멈춥니다.',
      '그리고 the로 하나의 물음을 특정합니다.',
      '그 물음의 이름은 question입니다.',
      '다음 행에서 그는 고난을 suffer 할 것인지도 묻습니다.',
    ],
    sentenceKo: '사느냐 죽느냐, 그것이 문제로다.',
    sentenceEn: 'To be, or not to be, that is the question.',
    sentence2Ko: '마음으로 모진 운명의 돌팔매와 화살을 견디는 것이 더 고귀한가.',
    sentence2En: "Whether 'tis nobler in the mind to suffer The slings and arrows of outrageous fortune,",
    notesKo: [
      'question은 답이 정해진 시험 문제가 아니라, 햄릿이 혼자 붙드는 물음입니다.',
      '작가는 이 머뭇거림을 실패나 양심 가운데 하나로 닫지 않았습니다.',
    ],
  },
  'letter-hamlet': {
    salutation: 'Scholar,',
    signature: 'Hamlet',
    professorKo:
      '햄릿은 자신이 우유부단하다는 평을 거절합니다. 너무 빨리 움직이면 증거 없이 칼을 들고, 기다리면 행동하지 못한다는 말을 듣습니다. 그의 편지를 읽을 때는 게으름이라는 쉬운 말보다, 궁정이 남긴 선택의 폭을 함께 보아야 합니다.',
    words: [
      { word: 'time', gloss: '시간, 시대', note: '질서가 어긋난 때를 말합니다.' },
      { word: 'joint', gloss: '관절, 제자리', note: 'out of joint는 어긋났다는 뜻입니다.' },
      { word: 'cursed', gloss: '저주받은', note: '햄릿이 자신의 임무를 원망합니다.' },
      { word: 'spite', gloss: '원한, 짓궂은 운명', note: '바로잡아야 하는 일의 무게입니다.' },
      { word: 'born', gloss: '태어난', note: '자신이 이 일을 맡게 된 탄식입니다.' },
      { word: 'set', gloss: '바로잡다', note: '어긋난 시간을 제자리에 놓는 일입니다.' },
      { word: 'right', gloss: '옳게', note: '정의를 회복하려는 말입니다.' },
      { word: 'rotten', gloss: '썩은', note: '덴마크의 상태가 병들었다는 뜻입니다.' },
      { word: 'Denmark', gloss: '덴마크', note: '햄릿이 사는 왕국입니다.' },
    ],
    wordSentencesKo: [
      '햄릿은 먼저 time, 곧 질서가 어긋난 때를 말합니다.',
      '그 시간은 joint에서 빠져 제자리를 잃었습니다.',
      '그는 자신의 임무를 cursed라고 원망합니다.',
      '바로잡아야 할 일의 무게를 spite라고 부릅니다.',
      '그는 자신이 이 일을 맡도록 born 되었다고 탄식합니다.',
      '어긋난 시간을 set, 곧 제자리에 놓아야 합니다.',
      '그 일은 세상을 right하게 되돌리는 일입니다.',
      '나중에 그는 나라에 rotten 것이 있다고 듣습니다.',
      '그 왕국의 이름은 Denmark입니다.',
    ],
    sentenceKo: '시대가 어긋났구나. 아, 저주받은 운명이여, 내가 그것을 바로잡으려고 태어나다니!',
    sentenceEn: 'The time is out of joint. O cursed spite, That ever I was born to set it right!',
    sentence2Ko: '덴마크 나라에 썩은 것이 있다.',
    sentence2En: 'Something is rotten in the state of Denmark.',
    notesKo: [
      'out of joint는 몸의 관절이 빠진 것처럼 세계가 어긋났다는 비유입니다.',
      '햄릿의 탄식은 행동의 지연만이 아니라, 떠맡은 일의 무게를 드러냅니다.',
    ],
  },
  'letter-mary': {
    salutation: 'Dearest Scholar,',
    signature: 'Mary Shelley',
    professorKo:
      '메리 셸리는 소설의 죄를 한쪽으로 닫지 않습니다. 빅터는 자신이 만든 존재를 버렸고, 피조물은 복수를 택했습니다. 피조물은 자신이 아담이 되었어야 했다고 말하며, 아무 죄 없이 기쁨에서 쫓겨난 타락한 천사에 가깝다고 합니다. 판단하려면 두 목소리를 모두 들어야 합니다.',
    words: [
      { word: 'ought', gloss: '마땅히 ~해야 한다', note: '창조자가 돌봤어야 할 의무입니다.' },
      { word: 'Adam', gloss: '아담', note: '보살핌을 받은 첫 인간을 가리킵니다.' },
      { word: 'fallen', gloss: '타락한', note: '쫓겨난 천사의 자리입니다.' },
      { word: 'angel', gloss: '천사', note: '피조물이 자신을 견주는 형상입니다.' },
      { word: 'drivest', gloss: '내쫓는다', note: '옛말투로, 빅터가 그를 몰아낸다는 뜻입니다.' },
      { word: 'joy', gloss: '기쁨', note: '피조물이 쫓겨난 자리입니다.' },
      { word: 'misdeed', gloss: '악행', note: '쫓겨날 만한 죄가 없었다는 주장입니다.' },
      { word: 'benevolent', gloss: '선한', note: '피조물이 처음의 자기 성품을 말합니다.' },
      { word: 'fiend', gloss: '악마', note: '비참함이 그를 바꾸었다고 말하는 대목입니다.' },
    ],
    wordSentencesKo: [
      '피조물은 창조자가 자신을 돌봤어야 한다고 ought로 말합니다.',
      '그는 자신이 Adam이 되었어야 했다고 합니다.',
      '그러나 지금은 fallen 천사에 가깝다고 합니다.',
      '그가 자신을 견주는 형상은 angel입니다.',
      '빅터가 그를 내쫓는다는 옛말은 drivest입니다.',
      '그가 쫓겨난 자리는 joy, 곧 기쁨입니다.',
      '그는 쫓겨날 만한 misdeed가 없었다고 주장합니다.',
      '처음의 자기 성품을 그는 benevolent라고 부릅니다.',
      '비참함이 그를 fiend로 바꾸었다고 나중에 말합니다.',
    ],
    sentenceKo: '나는 그대의 아담이 되었어야 했으나, 아무 악행 없이 기쁨에서 쫓겨난 타락한 천사에 가깝다.',
    sentenceEn: 'I ought to be thy Adam; but I am rather the fallen angel, whom thou drivest from joy for no misdeed.',
    sentence2Ko: '나는 본래 너그럽고 선했다. 비참함이 나를 악마로 만들었다.',
    sentence2En: 'I was benevolent and good; misery made me a fiend.',
    notesKo: [
      'Adam과 fallen angel은 보살핌과 추방을 한 문장 안에 놓습니다.',
      'misery made me a fiend는 원인을 말하지만, 이후의 복수를 모두 용서하지는 않습니다.',
    ],
  },
  'letter-keats': {
    salutation: 'Dearest Scholar,',
    signature: 'John Keats',
    professorKo:
      '1817년 12월 키츠는 동생들에게 편지를 쓰며, 셰익스피어가 크게 지닌 힘을 Negative Capability라고 불렀습니다. 불확실함과 신비와 의심 속에 머물 수 있고, 사실과 이유를 조급하게 붙잡지 않는 힘입니다. 생각을 멈추라는 말이 아니라, 시가 말을 마칠 때까지 물음과 함께 있으라는 말입니다.',
    words: [
      { word: 'Negative', gloss: '부정적인', note: '여기서는 성급한 단정을 비우는 힘입니다.' },
      { word: 'Capability', gloss: '능력', note: '머무를 수 있는 힘을 말합니다.' },
      { word: 'uncertainties', gloss: '불확실함', note: '답이 아직 열리지 않은 상태입니다.' },
      { word: 'Mysteries', gloss: '신비', note: '키츠가 대문자로 적은 말입니다.' },
      { word: 'doubts', gloss: '의심', note: '바로 닫지 않고 견디는 물음입니다.' },
      { word: 'irritable', gloss: '조급하게 짜증 내는', note: '성급히 결론을 구하려는 마음입니다.' },
      { word: 'reaching', gloss: '손을 뻗음', note: '사실과 이유를 붙잡으려는 동작입니다.' },
      { word: 'fact', gloss: '사실', note: '바로 확정하려는 대상입니다.' },
      { word: 'reason', gloss: '이유, 이성', note: '모든 신비를 설명하려는 요구입니다.' },
    ],
    wordSentencesKo: [
      '키츠가 이름 붙인 힘의 앞말은 Negative입니다.',
      '그 힘의 이름은 Capability, 곧 머물 수 있는 능력입니다.',
      '사람은 uncertainties 속에 머물 수 있어야 합니다.',
      '키츠는 Mysteries를 대문자로 적었습니다.',
      '바로 닫지 않고 견디는 물음이 doubts입니다.',
      '성급히 결론을 구하려는 마음은 irritable합니다.',
      '사실과 이유를 붙잡으려는 동작이 reaching입니다.',
      '바로 확정하려는 대상이 fact입니다.',
      '모든 신비를 설명하려는 요구가 reason입니다.',
    ],
    sentenceKo: '내가 말하는 소극적 능력이란, 사람이 불확실함과 신비와 의심 속에 머물 수 있고, 사실과 이유를 조급하게 붙잡으려 하지 않는 힘이다.',
    sentenceEn:
      'I mean Negative Capability, that is when man is capable of being in uncertainties, Mysteries, doubts, without any irritable reaching after fact & reason',
    sentence2Ko: '콜리지는 신비의 깊은 곳에서 붙잡은 아름다운 개연성을, 반만 아는 상태에 만족하지 못해 놓쳐 버리곤 했다.',
    sentence2En:
      'Coleridge, for instance, would let go by a fine isolated verisimilitude caught from the Penetralium of mystery, from being incapable of remaining content with half-knowledge.',
    notesKo: [
      'irritable reaching은 모르는 상태를 견디지 못하고 바로 답을 움켜쥐려는 태도입니다.',
      'half-knowledge는 무지가 아니라, 시가 아직 말하고 있는 중간 상태입니다.',
    ],
  },
  'letter-shelley': {
    salutation: 'Dearest Scholar,',
    signature: 'Percy Bysshe Shelley',
    professorKo:
      '『오지만디아스』에서 왕은 사막의 받침대에 여전히 자랑을 새겨 두었습니다. 빠진 낱말 하나가 그 자랑을 무너뜨립니다. 왕은 경외하라는 뜻으로 말했지만, 남은 폐허는 같은 말을 허무로 바꿉니다. 셸리가 고른 동사는 despair입니다.',
    words: [
      { word: 'Ozymandias', gloss: '오지만디아스', note: '폐허가 된 왕의 이름입니다.' },
      { word: 'King', gloss: '왕', note: '스스로 왕 중의 왕이라 부릅니다.' },
      { word: 'Kings', gloss: '왕들', note: '다른 왕들 위에 선다는 자랑입니다.' },
      { word: 'Look', gloss: '보라', note: '명령하는 목소리입니다.' },
      { word: 'Works', gloss: '업적', note: '왕이 남겼다고 믿는 것들입니다.' },
      { word: 'Mighty', gloss: '강한 자들', note: '비문을 읽는 권력자들을 부릅니다.' },
      { word: 'despair', gloss: '절망하라', note: '경외와 허무가 겹치는 낱말입니다.' },
      { word: 'remains', gloss: '남아 있다', note: '왕 곁에는 아무것도 남지 않았습니다.' },
      { word: 'sands', gloss: '모래', note: '사막이 마지막 말을 합니다.' },
    ],
    wordSentencesKo: [
      '폐허가 된 왕의 이름은 Ozymandias입니다.',
      '그는 스스로를 King이라 부릅니다.',
      '다른 왕들 위에 선다는 말이 Kings입니다.',
      '비문은 Look, 곧 보라고 명령합니다.',
      '왕이 남겼다고 믿는 것이 Works입니다.',
      '비문을 읽는 권력자들을 Mighty라고 부릅니다.',
      '셸리가 고른 동사는 despair입니다.',
      '왕 곁에는 아무것도 remains 하지 않습니다.',
      '마지막 말을 하는 것은 sands, 사막의 모래입니다.',
    ],
    sentenceKo: '내 이름은 오지만디아스, 왕 중의 왕. 강한 자들아, 나의 업적을 보고 절망하라!',
    sentenceEn: 'My name is Ozymandias, King of Kings; Look on my Works, ye Mighty, and despair!',
    sentence2Ko: '곁에는 아무것도 남지 않았다. 그 거대한 잔해의 둘레로, 끝없고 헐벗은 외로운 평평한 모래가 멀리 펼쳐진다.',
    sentence2En: 'Nothing beside remains. Round the decay Of that colossal Wreck, boundless and bare The lone and level sands stretch far away.',
    notesKo: [
      'despair는 왕이 의도한 경외와, 사막이 보여 주는 허무를 동시에 담습니다.',
      'beware나 repent로 바꾸면 비문이 왕을 덜 심판하게 됩니다.',
    ],
  },
}

const CLUB_PACKS: Record<ClubId, ScaffoldPack> = {
  loom: {
    salutation: 'Dearest Scholar,',
    signature: 'Your Professor',
    professorKo:
      '흑요석 베틀의 어두운 낭만주의는 만든 이가 자신이 만든 것을 외면할 때 무슨 일이 생기는지 묻습니다. 메리 셸리의 『프랑켄슈타인』, 퍼시 셸리의 무너진 왕, 셰익스피어의 맥베스가 그 물음 가까이에 있습니다. 피조물은 먼저 자신을 괴물이라 부르지 않습니다. 그는 자신의 악의를 만든 비참함을 말합니다.',
    words: [
      { word: 'malicious', gloss: '악의적인', note: '피조물이 스스로에게 붙이는 말입니다.' },
      { word: 'miserable', gloss: '비참한', note: '악의보다 먼저 나오는 원인입니다.' },
      { word: 'shunned', gloss: '외면당한', note: '사람들이 그를 피한다는 뜻입니다.' },
      { word: 'creator', gloss: '창조자', note: '빅터를 가리킵니다.' },
      { word: 'pity', gloss: '연민', note: '피조물이 인간에게 요구하는 마음입니다.' },
      { word: 'revenge', gloss: '복수하다', note: '상처 뒤에 그가 택하는 길입니다.' },
      { word: 'fear', gloss: '두려움', note: '사랑을 얻지 못하면 두려움을 일으키겠다는 말입니다.' },
      { word: 'hatred', gloss: '증오', note: '창조자를 향한 맹세입니다.' },
      { word: 'fiend', gloss: '악마', note: '비참함이 그를 바꾸었다고 말하는 이름입니다.' },
    ],
    wordSentencesKo: [
      '피조물은 자신을 malicious하다고 말합니다.',
      '그 악의보다 먼저 나오는 원인은 miserable입니다.',
      '그는 사람들이 자신을 shunned 한다고 말합니다.',
      '그를 만든 creator는 빅터입니다.',
      '피조물이 인간에게 요구하는 마음은 pity입니다.',
      '상처 뒤에 그가 택하는 길은 revenge입니다.',
      '사랑을 얻지 못하면 그는 fear를 일으키겠다고 합니다.',
      '창조자를 향한 맹세는 hatred입니다.',
      '비참함이 그를 바꾸었다고 말하는 이름은 fiend입니다.',
    ],
    sentenceKo: '나는 비참하기 때문에 악의적이다.',
    sentenceEn: 'I am malicious because I am miserable.',
    sentence2Ko: '나는 본래 너그럽고 선했다. 비참함이 나를 악마로 만들었다.',
    sentence2En: 'I was benevolent and good; misery made me a fiend.',
    notesKo: [
      'miserable이 malicious보다 먼저 원인을 말합니다.',
      '딱지를 붙이기 전에 말하는 이의 목소리를 들어야 합니다.',
    ],
  },
  cipher: {
    salutation: 'Dearest Scholar,',
    signature: 'Your Professor',
    professorKo:
      '암호 클럽에서 미스터리는 같은 대답이 돌아올 때 판결이 됩니다. 포의 까마귀는 절박한 물음마다 한 낱말로 답합니다. 새는 설명하지 않고 돌아옵니다. 반복되는 말이 장면의 뜻이 되는 순간을 보십시오.',
    words: [
      { word: 'Quoth', gloss: '말하였다', note: '옛말로, 까마귀가 말했다고 전합니다.' },
      { word: 'Raven', gloss: '까마귀', note: '되풀이되는 목소리입니다.' },
      { word: 'Nevermore', gloss: '다시는 결코', note: '모든 물음을 닫는 대답입니다.' },
      { word: 'midnight', gloss: '한밤중', note: '시가 시작되는 때입니다.' },
      { word: 'dreary', gloss: '음울한', note: '화자의 밤을 수식합니다.' },
      { word: 'pondered', gloss: '곰곰이 생각했다', note: '화자가 책을 앞에 두고 생각에 잠깁니다.' },
      { word: 'weary', gloss: '지친', note: 'weak and weary의 피로입니다.' },
      { word: 'Lenore', gloss: '레노어', note: '화자가 잃은 이름입니다.' },
      { word: 'chamber', gloss: '방', note: '까마귀가 찾아온 자리입니다.' },
    ],
    wordSentencesKo: [
      '옛말로 까마귀가 말했다고 전하는 낱말은 Quoth입니다.',
      '되풀이되는 목소리는 Raven, 곧 까마귀입니다.',
      '모든 물음을 닫는 대답은 Nevermore입니다.',
      '시가 시작되는 때는 midnight입니다.',
      '화자의 밤을 수식하는 말은 dreary입니다.',
      '화자는 책을 앞에 두고 pondered, 생각에 잠깁니다.',
      '그 피로를 말하는 낱말은 weary입니다.',
      '화자가 잃은 이름은 Lenore입니다.',
      '까마귀가 찾아온 자리는 chamber입니다.',
    ],
    sentenceKo: '까마귀가 말하였다. “다시는 결코.”',
    sentenceEn: 'Quoth the Raven, “Nevermore.”',
    sentence2Ko: '어느 음울한 한밤중, 내가 지치고 곤하여 생각에 잠겨 있을 때.',
    sentence2En: 'Once upon a midnight dreary, while I pondered, weak and weary,',
    notesKo: [
      'Nevermore는 설명이 아니라 되돌아오는 판결입니다.',
      '같은 대답이 반복될수록 화자의 희망은 줄어듭니다.',
    ],
  },
  echo: {
    salutation: 'Dearest Scholar,',
    signature: 'Your Professor',
    professorKo:
      '은빛 메아리에서 노래되던 시는 목소리를 청하며 시작합니다. 새뮤얼 버틀러의 번역은 호메로스의 첫머리를 자랑이 아니라 무사에게 비는 말로 옮깁니다. 영웅은 항해보다 먼저 기지 있는 사람으로 불립니다. 그 순서를 들으십시오.',
    words: [
      { word: 'Muse', gloss: '무사, 시신의 여신', note: '노래해 달라고 부르는 목소리입니다.' },
      { word: 'ingenious', gloss: '기지가 뛰어난', note: '영웅의 첫 번째 이름입니다.' },
      { word: 'hero', gloss: '영웅', note: '오디세우스를 가리킵니다.' },
      { word: 'travelled', gloss: '여행했다', note: '긴 귀향의 시작입니다.' },
      { word: 'sacked', gloss: '약탈했다', note: '트로이아를 함락한 일을 말합니다.' },
      { word: 'famous', gloss: '유명한', note: '이미 알려진 도시를 뜻합니다.' },
      { word: 'Troy', gloss: '트로이아', note: '전쟁이 끝난 도시입니다.' },
      { word: 'cities', gloss: '도시들', note: '그가 들른 여러 고장입니다.' },
      { word: 'visit', gloss: '찾아가다', note: '떠돎의 동작입니다.' },
    ],
    wordSentencesKo: [
      '첫 문장은 Muse에게 노래해 달라고 청합니다.',
      '영웅의 첫 번째 이름은 ingenious입니다.',
      '그 인물을 가리키는 말은 hero입니다.',
      '긴 귀향은 travelled, 멀리 떠돈 일로 시작됩니다.',
      '그가 트로이아를 함락한 일은 sacked입니다.',
      '이미 알려진 도시는 famous라고 불립니다.',
      '전쟁이 끝난 도시의 이름은 Troy입니다.',
      '그가 들른 여러 고장은 cities입니다.',
      '떠돎의 동작은 visit, 찾아가는 일입니다.',
    ],
    sentenceKo: '무사여, 트로이아의 유명한 성을 함락한 뒤 멀리 떠돈 그 기지 있는 영웅을 노래해 주소서.',
    sentenceEn: 'Tell me, O Muse, of that ingenious hero who travelled far and wide after he had sacked the famous town of Troy.',
    sentence2Ko: '그는 많은 도시를 찾아갔고, 많은 민족의 풍속과 습관을 알게 되었다.',
    sentence2En: 'Many cities did he visit, and many were the nations with whose manners and customs he was acquainted;',
    notesKo: [
      '첫 문장은 자랑이 아니라 목소리를 청하는 말입니다.',
      'ingenious는 항해보다 먼저 영웅의 성품을 알립니다.',
    ],
  },
  scales: {
    salutation: 'Dearest Scholar,',
    signature: 'Your Professor',
    professorKo:
      '철의 저울에서 『레 미제라블』의 정의는 장부보다 큽니다. 은식기를 훔친 뒤 헌병들이 장 발장을 데려오자, 미리엘 주교는 그를 풀어 주는 데서 멈추지 않습니다. 그는 장 발장을 형제라 부르고, 그 영혼을 선한 편으로 이끕니다.',
    words: [
      { word: 'brother', gloss: '형제', note: '주교가 죄인에게 건네는 이름입니다.' },
      { word: 'belong', gloss: '속하다', note: '더 이상 악에 속하지 않는다는 선언입니다.' },
      { word: 'evil', gloss: '악', note: '장 발장이 떠나야 할 자리입니다.' },
      { word: 'good', gloss: '선', note: '주교가 그를 부르는 편입니다.' },
      { word: 'soul', gloss: '영혼', note: '주교가 사겠다고 말하는 대상입니다.' },
      { word: 'buy', gloss: '사다', note: '은보다 영혼을 산다는 역설입니다.' },
      { word: 'withdraw', gloss: '거두어 내다', note: '검은 생각에서 끌어낸다는 뜻입니다.' },
      { word: 'perdition', gloss: '파멸', note: '영혼이 빠질 수 있는 자리입니다.' },
      { word: 'God', gloss: '신', note: '주교가 영혼을 맡기는 분입니다.' },
    ],
    wordSentencesKo: [
      '주교가 죄인에게 건네는 이름은 brother입니다.',
      '더 이상 악에 속하지 않는다는 선언이 belong입니다.',
      '장 발장이 떠나야 할 자리는 evil입니다.',
      '주교가 그를 부르는 편은 good입니다.',
      '주교가 사겠다고 말하는 대상은 soul입니다.',
      '은보다 영혼을 산다는 역설이 buy입니다.',
      '검은 생각에서 끌어낸다는 말은 withdraw입니다.',
      '영혼이 빠질 수 있는 자리는 perdition입니다.',
      '주교가 영혼을 맡기는 분은 God입니다.',
    ],
    sentenceKo: '장 발장, 나의 형제여, 그대는 이제 악이 아니라 선에 속한다.',
    sentenceEn: 'Jean Valjean, my brother, you no longer belong to evil, but to good.',
    sentence2Ko: '내가 그대에게서 사는 것은 그대의 영혼이다. 나는 그 영혼을 검은 생각과 파멸의 정신에서 거두어 신께 드린다.',
    sentence2En: 'It is your soul that I buy from you; I withdraw it from black thoughts and the spirit of perdition, and I give it to God.',
    notesKo: [
      'brother는 판결보다 먼저 건네지는 이름입니다.',
      '주교의 정의는 도둑을 풀어 주는 일보다, 그가 무엇이 될 수 있는지를 묻습니다.',
    ],
  },
}

export function scaffoldFor(letterId: string, clubId: ClubId | null): ScaffoldPack {
  if (letterId === 'letter-club-quote') return CLUB_PACKS[clubId ?? 'echo']
  return PACKS[letterId] ?? PACKS['letter-pride']
}
