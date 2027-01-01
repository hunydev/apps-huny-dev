'use strict';

// Terms people use when describing a task, including phrases absent from the UI.
// Use hosts, not positions: the daily catalog can insert or reorder entries.
const AppSearch = (() => {
  const tasks = {
    'show': '쇼릴 브랜딩 브랜드 소개영상 홍보영상 대표작 하이라이트 로고 막대 showreel reel brand branding intro highlights logo',
    'goods': '후니버드 마스코트 굿즈 굿즈샵 굿즈숍 기념품 티셔츠 후디 후드티 머그컵 머그잔 가상쇼핑 커스텀 문구 장바구니 merch merchandise goods shop store shirt hoodie mug customize custom',
    'gear': '기어 장비 기기 기기수집 기기목록 수집 컬렉션 콜렉션 큐레이션 휴대용품 소지품 가젯 가전기기 전자기기 개발장비 데스크셋업 관심목록 구매기록 구매여부 테크 edc gadget gadgets everyday carry equipment collection wishlist hardware purchases',
    'learn': '음성합성 음성인식 문자인식 언어모델 대규모언어모델 수업 강의 강좌 학습 원리 실습 체험 튜토리얼 발음 모음 혀 억양 말하는기계 듣는기계 읽는기계 대답하는기계 tts stt ocr llm lesson lessons course tutorial interactive vowels intonation learn synthesis recognition',
    'anime': '애니메이션 애니메 인물 캐릭터 동작 걷기 걷는 달리기 달리는 뛰기 인사 재킷 자켓 터틀넥 의상 옷갈아입기 전신 얼굴 클로즈업 anime animated character walk walking run running wave outfit jacket turtleneck',
    '3d': '후니버드 후니새 마스코트 포즈 관절 자세 표정 소품 카메라 각도 키프레임 모션 프리셋 3D 입체 사이보그 png mascot bird pose posing joints props keyframe motion studio',
    'design': '디자인컨셉 디자인콘셉트 스타일 카탈로그 레퍼런스 웹디자인 랜딩페이지 대시보드 타이포그래피 서체 컬러팔레트 디자인토큰 색상규칙 디자인가이드 코딩에이전트 design.md styles visual inspiration typography palette preview catalog',
    'tips': '구글 구글AI 제미나이 지메일 워크스페이스 활용팁 활용법 사용법 꿀팁 프롬프트 예시 예제 모음 70선 따라하기 gemini google workspace gmail tips tricks prompts examples',
    'api': '서버리스 음성합성API 연동 호출 엔드포인트 개발자 에이전트 인증 API키 api rest mcp serverless openapi oauth playground gateway endpoint integration huny-speech-1',
    'stt': '음성인식 녹취 녹음 받아쓰기 받아적 전사 녹취록 마이크 말한내용 말한걸 말하면 말하는걸 말한거 말소리 글로 글자 텍스트변환 음성을텍스트 자막생성 자동자막 타임스탬프 stt speech to text transcribe transcription dictation microphone recording timestamps subtitles captions srt vtt',
    'ocr': '문자인식 글자인식 글자추출 텍스트추출 글씨 스캔 스크린샷 캡처 캡쳐 사진속 이미지속 문서인식 ocr screenshot screenshots scan scanned recognize extract recognition',
    'cut': '누끼 누끼따기 오려내기 오브젝트 피사체 배경제거 배경삭제 배경지우기 투명배경 스티커 cutout background removal transparent sticker isolate',
    'ffmpeg': '에프에프엠펙 동영상 영상편집 미디어 인코딩 포맷변환 확장자 압축 용량 줄이기 자르기 잘라 합치기 병합 이어붙이기 움짤 자막 배속 역재생 워터마크 회전 크롭 음원추출 프레임추출 mp4 mp3 mov mkv webm wav flac gif srt vtt video compress trim crop merge transcode subtitles watermark',
    'human': '디지털휴먼 얼굴 얼굴형 아바타 웹캠 표정 시선 체형 전신 포즈 손동작 인체 손가락 표정추적 페이셜 모션캡처 3d gnm avatar face facial expression webcam body pose hands',
    'orbit': '오빗 오르빗 에이전시 고객관리 고객지원 영업 거래처 클라이언트 외주 견적 견적서 청구 청구서 인보이스 수금 입금 미수금 프로젝트관리 crm agency clients quotes estimates invoice billing payments sales leads',
    'tabler': '태블러 테이블러 디자인시스템 컴포넌트 구성요소 테마 디자인에셋 디자인가이드 ui tabler design component theme library',
    'roket': '로켓 로케트 스타십 스타쉽 스페이스엑스 슈퍼헤비 부스터 우주선 인공위성 우주비행 발사대 발사탑 재진입 궤도 귀환 회수 착륙 재사용 더블캐치 rocket spacex starship booster orbit satellite reentry reusable launch landing recovery',
    'xr': '확장현실 증강현실 혼합현실 가상현실 공간컴퓨팅 스마트안경 헤드셋 광학 위치추적 엑스알 브이알 에이알 ar mr vr xr headset optics tracking glasses augmented mixed virtual extended reality',
    'runtime': '런타임 런처 실행기 윈도우 윈도 Windows 고전게임 레트로게임 옛날게임 게임실행 실행파일 호환 로컬파일 설치없이 세이브 웹어셈블리 wasm webassembly x86 win32 exe launcher compatibility local retro games',
    'sing': '키메라싱 가창 가창합성 보컬 보컬합성 노래합성 악보 음표 한글가사 가사편집 조옮김 창법 반주 노래부르기 노래해 비브라토 score sheetmusic lyrics vocal vocals singing synthesizer transpose accompaniment',
    'sejong': '세종 세종시 세종특별자치시 정부세종청사 이응다리 호수공원 나성동 조치원 도시 입체지도 지도 디지털트윈 명소 랜드마크 투어 건물 단면 비행 보행 야경 3d sejong city map digital twin tour landmark fly walk buildings',
    'inspect': '인스펙트 도메인 웹주소 등록일 만료일 등록기관 호스팅 기술스택 프레임워크 단축링크 단축주소 리다이렉트 목적지 메타태그 인증서 피싱 url domain dns rdap hosting registration registrar technology framework stack redirect shortened destination tls certificate phishing',
    'huny.dev': '후니데브 홈 홈페이지 프로필 개발자 소개 포트폴리오 에디터 작업물 hunydev homepage portfolio profile',
    'mascot': '마스코트 후니버드 후니새 캐릭터 에셋 애셋 아카이브 갤러리 일러스트 표정 포즈 몸짓 짤 움짤 움직이는그림 움직이는이미지 스티커 마크다운 삽입코드 mascot bird character assets poses expressions stickers animated gif gifs markdown',
    'chimera': '키메라 발음 발성 말하기 성대 혀 입술 성도 소리나는원리 노래 음색 억양 선율 비브라토 음성합성 vocal tract articulation pronounce pronunciation sing singing speech intonation',
    'silence': '무음 묵음 침묵 정적 공백 빈구간 소리없는 소리가없는 조용한구간 소리안나는 쉬는구간 녹음 오디오 음성 음량 분석 제로패딩 silence silent quiet gaps pauses detection padding csv',
    'toys': '아이 아기 유아 어린이 장난감 놀이 동물 울음소리 효과음 소리맞히기 낱말 악기 연주 toddler kids children toy animal sounds soundboard',
    'layers': '패럴랙스 시차 스크롤 스크롤효과 입체 레이어 배경 분해 전시 애니메이션 웹디자인 인터랙션 parallax scroll layers animation motion exhibition',
    'interview': '취업 구직 채용 면접준비 면접연습 면접관 예상질문 자기소개 이력서 자소서 답변 모의면접 인터뷰 mock job interview practice recruiter resume questions answers',
    'gacha': '가챠 가차 뽑기 몬스터 캐릭터 수집 랜덤 도감 게임 멀티플레이 monster creature collect game gacha',
    'og': '카톡 카카오톡 썸네일 섬네일 미리보기 공유카드 링크공유 링크보내 메타태그 메타데이터 오픈그래프 디스코드 sns ogtag ogimage opengraph link preview unfurl social thumbnail metadata discord kakao',
    'gulbi': '쇼핑몰 쇼핑 스토어 상점 선물세트 수산물 굴비 보리굴비 생선 브랜딩 브랜드 ecommerce store food fish gift branding',
    'nobait': '스미싱 스캠 보이스피싱 피싱 사기 스팸 의심 수상 이상한문자 이상한링크 안전 위험 악성 가짜 택배문자 사칭 문자메시지 눌러도 클릭해도 눌러봐도 링크검사 phishing scam spam suspicious safe dangerous sms fraud smishing',
    'fsd': '자율주행 무인운전 자동차 차량 운전 도로 교통 주행 돌발상황 시뮬레이션 selfdriving autonomous driving car traffic simulator',
    'ax': '인공지능 AI활용 역량 수준 실력 점수 능력 진단 평가 잘쓰 프롬프트연습 테스트 assessment skills literacy proficiency benchmark',
    'cert': '라이선스 라이센스 증명서 증서 사용권 소프트웨어 문서작성 계약서 발급 양식 license licence certificate licensing document agreement generator',
    'keyboard': '키보드 자판 가상키보드 타이핑 입력기 한글입력 다국어 키입력 키이벤트 virtual keyboard typing key events',
    'hwanse.dev': '환세취호전 환세 고전게임 레트로 미니게임 공략 팬사이트 아타호 호랑이 retro game fan hwanse',
    'aimg': '사진 그림 이미지 스타일변환 필터 화풍 변신 바꾸 셀카 일러스트 만화 그림체 프롬프트 AI이미지 picture photo image restyle stylize style transfer filter illustration portrait',
    'note': '회의 회의록 미팅 강의 수업 녹취 녹음 음성메모 녹취록 전사 화자 대화 인터뷰기록 회의내용 요약 정리 voice memo notes meeting minutes speaker recording summarize lecture',
    'riano.app': '리아노 수학 과학 실험 공부 개념 학습 교육 그래프 물리 함수 시뮬레이션 시각화 math physics science learn interactive graph simulation education',
    'help': '원격지원 원격도움 컴퓨터도움 화면공유 화면보여 화면보면서 화면같이 화면을같이 같이보 원격 화면상담 screenshare screen sharing remote help assistance support',
    'qa': '버그 오류 신고 제보 이슈 티켓 테스트 테스터 품질관리 재현 결함 리포트 소프트웨어테스트 bug report tickets test issue tracker reproduction testing',
    'blog': '블로그 기술글 개발글 개발기 튜토리얼 사용기 개발기록 코드예제 기술문서 포스팅 blog articles programming tutorial code examples',
    'app': '후니 캐릭터 단짝 도우미 집중 타이머 뽀모도로 스니펫 미리보기 companion focus pomodoro timer snippet',
    'wavespec': '웨이브스펙 음성 음악 노래 오디오 녹음 음원 영상 동영상 파일 소리 음량 볼륨 음높이 음정 높낮이 속도 박자 템포 분당박자 피치 주파수 파형 스펙트럼 스펙트로그램 음향 라우드니스 음압 포먼트 코덱 분석 bpm lufs db hz pitch volume loudness audio sound waveform music song tempo beat spectrum frequency spectrogram analyzer',
    'call': '후니콜 전화 통화 대신전화 전화걸 전화해 연락 문자발송 전화알림 에이전트 phone calls calling sms agent notify',
    'smtp': '메일 이메일 발송 전송 안가 안보내 안와 안오 안돼 실패 오류 수신 배달 인증 연결 메일서버 진단 smtp email mail delivery send test troubleshoot tls',
    'rc': '터미널 원격접속 셸 콘솔 명령어 세션 유지 이어서실행 명령줄 원격 브라우저 terminal command line remote shell persistent session cli',
    'board': '협업 화이트보드 칠판 판서 발표 프레젠테이션 슬라이드 필기 그리기 그림그 스케치 손글씨 보드 ppt collaboration whiteboard draw drawing slides sketch presentation',
    'ntfy': '푸시알림 알림예약 알림보내 알림받아 알림받고 알림설정 알림 리마인더 메시지 웹훅 플러그인 notification notify webhook push reminder schedule',
    'g729': '통화 음성코덱 인터넷전화 코덱 압축 지칠이구 g729a rtp voip codec telephony golang',
    'youself.app': '지식관리 링크모음 링크저장 북마크 스크랩 즐겨찾기 자료수집 보관 메모 태그 저장 정리 나중에읽 읽을거리 세컨드브레인 bookmark save links organize notes knowledge base read later',
    'insights': '사이트속도 로딩 느려 느린 느리 빨라 빠른지 성능 최적화 점수 페이지속도 속도측정 웹성능 페이지스피드 사이트진단 라이트하우스 lighthouse pagespeed performance speed loading slow website vitals lcp',
    'pcm': '로우 피씨엠 헤더없는 무헤더 원시데이터 음원 소리 재생 듣기 비트깊이 채널 파형 오디오 raw pcm headerless binary samples play audio playback',
    'clock': '시계 시간 현재시각 몇시 실시간시계 구슬 구슬길 레일 골드버그 루브골드버그 연쇄반응 장치 톱니바퀴 전체화면 time clock marble track machine mechanism rube goldberg',
    'unicode': '유니코드 이모지 이모티콘 문자코드 코드포인트 글자 바이트 한글 인코딩 깨짐 utf8 utf16 utf32 emoji character codepoint encoding bytes',
    'render': '스크린샷 스크린숏 스크린샷찍 캡처 캡쳐 갈무리 사이트화면 웹페이지 웹사이트 주소로 링크미리보기 화면저장 screenshot capture webpage website snapshot url link preview',
    'tts': '음성합성 글읽기 읽어 읽기 문장읽 텍스트읽 대신읽 소리내 말해 텍스트를음성 글을음성 목소리 말하기 발음편집 원고 낭독 내레이션 나레이션 억양 다국어 9개언어 22종 text to speech speak read aloud voice synthesis synthesizer tts pronunciation narration mp3 wav',
    'ttf': '정규화 전처리 숫자 기호 단위 금액 가격 날짜 시간 시각 발음 읽는법 한글로 풀어쓰기 읽는방법 읽는형태 읽도록 읽을수 음성합성 tts normalization normalize preprocessing numbers symbols currency pronunciation',
    'pulse': '개발일지 개발노트 짧은글 기술기록 기술메모 개발로그 개발기 개발기록 devlog journal engineering log notes',
    'base64': '베이스64 진법 변환 인코딩 디코딩 인코더 디코더 바이너리 바이트 16진수 64진수 hex base16 base32 base58 base64 base85 encode decode encoding decoding converter bytes',
    'autopad': '클립보드 복사 붙여넣기 복붙 복사본 캡쳐편집 캡처편집 스크린샷편집 주석 표시 고치 수정 편집 붙여넣기전 윈도우 오토패드 clipboard copy copied paste edit annotate windows screenshot markup',
    'samplerate': '샘플레이트 샘플링레이트 샘플링 주파수 대역 원본 원래 업샘플링 원음 음원 오디오 음질 추정 몇헤르츠 몇킬로헤르츠 sampling rate samplerate upsample original frequency khz audio',
    'rss': '뉴스 소식 새글 피드 구독 기사 모아보기 매체 릴리스 업데이트 오픈소스 커뮤니티 테크뉴스 news feed reader releases headlines tech',
    'noise': '화이트노이즈 백색소음 잡음 잡소리 소음 노이즈생성 수면 집중 잠잘때 오디오생성 잡음생성 white noise generator sleep focus wav',
    'jwt': '토큰 페이로드 헤더 서명검증 검증 디코딩 인코딩 액세스토큰 인증토큰 제이더블유티 json web token payload signature verify decode encode',
    'svg2png': '벡터 로고 아이콘 이미지변환 PNG로 투명배경 배경색 크기 이미지링크 svg png convert vector icon rasterize transparent background resize',
  };

  const words = str => str.normalize('NFKC').toLowerCase().match(/[가-힣]+|[a-z0-9]+/g) || [];
  const compact = str => words(str).join('');
  const stop = new Set(('내 내가 이런 그런 있는 있나 있나요 있을까 없나 없나요 어떻게 어떤 하는 하고 싶은 싶어 싶다 싶어요 필요 필요한 알려줘 찾아 줘 찾아줘 있는지 있을까요 해줘 추천 추천해줘 바로 직접 하나 만들어 만들고 해주는 해볼 있는지 싶을 보여 줘요 주세요 확인 확인하고 확인하는 확인할 앱으로 도구 기능 프로그램 서비스 후니데브에서 여기서 가능한 가능한가요 뭔가 방법 말고 그냥 위해 가능 있니 필요해 해당 혹시 나도 하기 하는데 있을 공개 문제 여러 통해 바탕 함께 사용 작업 내용을 사이트에서 앱이 도와줘 도와 찾아서 ' +
    'i a an the at and or any to of on can how me for in do my want app apps tool tools with that is it as this what from have need there where find helpme please like would show see use you your make get check into').split(' '));
  const weak = new Set('분석 파일 변환 생성 저장 화면 보기 웹사이트 사이트 페이지 이미지 방법 텍스트 내용 기록 링크 정보 사이트주소 테스트 만들 수정 음악 데이터 글자 소리 음성 오디오 영어 한국어 개발 읽기 진단 인공지능 웹페이지 관리 브라우저 가격 영상 편집 비교 코드 동영상 함께 입력 직접 다른 있으면 글을 text sound file website image audio web online data analyze convert test'.split(' '));
  const stem = t => t.replace(/(으로부터|에서|으로|이나|하고|부터|이나|하면|하는|하려고|하고싶어|하기|하고싶다|하고싶어요|까지|처럼|해서|해줘|했어|이야|이랑|하려면|거나|하는데|을|를|에|가|이|와|과|은|는|로|도|의|좀|해|한)$/,'').replace(/([a-z]{3,})s$/,'$1');
  const hostKey = host => host.replace(/\.huny\.dev$/, '');
  const phrases = {
    show: ['브랜딩 영상','브랜드 영상','소개 영상','후니데브 쇼릴','brand video','brand film','brand showreel'],
    gear: ['IT 기기','개발 장비','기기 모음','기기 수집','전자 기기','구매 기록','everyday carry','gadget collection','developer gear'],
    clock: ['구슬 시계','골드버그 장치','골드버그 시계','marble clock','rube goldberg'],
    goods: ['후니 굿즈','마스코트 굿즈','티셔츠 만들기','가상 굿즈','커스텀 굿즈','mascot merch','custom shirt','virtual shop'],
    learn: ['음성 합성 원리','음성 합성 수업','tts 원리','tts란','tts 수업','모음 만들기','how text to speech works','learn speech synthesis','tts lesson','how tts works'],
    anime: ['캐릭터 애니메이션','캐릭터가 걷','캐릭터 걷기','걷는 캐릭터','캐릭터 의상','character animation','character walk','walking character'],
    '3d': ['3d 마스코트','마스코트 포즈','후니버드 포즈','후니버드 3d','관절 조절','3d mascot','mascot pose','huny bird 3d','pose a bird'],
    design: ['design.md','디자인 스타일','디자인 컨셉','디자인 콘셉트','디자인 레퍼런스','design styles','visual styles','design inspiration'],
    tips: ['AI 활용 팁','구글 AI','프롬프트 예시','프롬프트 모음','google ai','prompt examples','gemini prompts'],
    ffmpeg: ['영상 편집','영상 변환','오디오 변환','영상 용량','용량을 줄','용량 줄','소리만 추출','소리만 빼','동영상 자르','영상을 잘라','움짤 만들','gif 만들','compress video','reduce video size','extract audio','video to gif','convert audio'],
    human: ['3d 얼굴','얼굴 사진','내 얼굴','표정 따라','표정을 따라','전신 모델','손 포즈','디지털 휴먼','3d face','digital human','facial expressions','face tracking'],
    orbit: ['고객 관리','고객 문의','프로젝트 관리','견적 승인','입금 확인','웹 에이전시','client management','client projects','web agency','track payments'],
    tabler: ['디자인 시스템','제품 테마','디자인 플랫폼','UI 컴포넌트','컴포넌트 관리','design system','design platform','ui components','product themes'],
    roket: ['로켓 발사','로켓을 회수','우주로 쏘','로켓이 돌아','스페이스 X','더블 캐치','double catch','launch tower','rocket launch'],
    xr: ['가상 현실','증강 현실','혼합 현실','확장 현실','AR과 VR','AR이랑 VR','VR 안경','XR field guide','virtual reality','augmented reality','mixed reality'],
    runtime: ['윈도우 게임','윈도 게임','게임 실행','게임을 실행','설치 없이 게임','브라우저에서 게임','windows game','play a retro game','run a game'],
    sing: ['키메라 싱','가사를 넣','가사로 노래','가사를 노래','노래를 불러','노래하게','악보로 노래','악보를 노래','sheet music','sing a score','sing korean lyrics','singing voice'],
    sejong: ['3D 지도','도시 둘러보기','세종 여행','정부 청사','세종 구경','세종시를 걷','3d city','digital twin'],
    inspect: ['무슨 기술','어떤 기술','뭘로 만들','뭘로 만든','기술 스택','어디서 호스팅','단축 URL','짧은 링크','링크가 어디','tech stack','built with','short link','domain registration'],
    mascot: ['후니 캐릭터','후니 이미지','후니 그림','움직이는 후니','후니의 표정','후니 짤','코딩하는 후니','huny bird','huny character','animated mascot'],
    pulse: ['개발 일지','기술 메모'],
    fsd: ['self driving','자율 주행'],
    api: ['음성 합성 API','TTS API','speech API','MCP 서버','remote MCP','REST API'],
    stt: ['speech to text','audio to text','voice to text','말을 글로','말을 텍스트','목소리를 글','녹음 파일을 글','자막을 만들','자동 자막','generate subtitles'],
    ocr: ['사진에서 글','이미지에서 글','사진 속 글','이미지 속 글','글자 복사','텍스트 추출','image to text','text from a photo','text from an image','text from a screenshot'],
    cut: ['배경을 지','배경 지우','배경을 없','배경을 제거','투명 png','remove background','remove the background','cut out','transparent png'],
    note: ['회의 정리','회의록','회의를 글로','meeting recording','meeting notes'],
    tts: ['text to speech','read out loud','글을 읽','글자를 소리','문장을 음성','텍스트 음성 변환','문서를 읽','음성 변환'],
    help: ['share my screen','share a screen','화면을 보여','화면을 공유','컴퓨터 화면','화면을 다른','원격 협업'],
    qa: ['앱 테스트','테스트 관리','버그 잡','오류 신고','오류 제보','test my app'],
    ntfy: ['알림을 보내','알림을 받','푸시를 보내','푸시를 받'],
    silence: ['소리가 안','소리가 없','소리 없는','말이 없','아무 소리','소리 안 나'],
    autopad: ['방금 복사','복사한','붙여 넣기','캡처한 이미지','캡처에 표시'],
    render: ['사이트 캡처','웹 캡처','사이트 캡쳐','페이지 캡처','페이지 캡쳐','website screenshot'],
    nobait: ['눌러도 돼','눌러도 될','눌러도 되','문자가 왔','문자 받','이상한 문자','이상한 링크','문자 링크','링크 열어','링크를 열어','링크가 믿을','받은 문자','문자 이상','믿어도','수상한 주소'],
    og: ['링크 공유','공유 미리보기','링크를 공유','링크 보낼','카톡에 링크','link preview'],
    'youself.app': ['나중에 보','링크를 저장','링크를 모','링크 모아','링크 관리','자료를 모','자료 관리','지식 정리','save for later'],
    samplerate: ['sample rate','샘플링 주파수'],
    ttf: ['숫자를 읽','금액을 읽','숫자를 글','숫자 읽','숫자를 한글','시간을 읽'],
    wavespec: ['노래 속도','음악 속도','목소리 높','음 높이','오디오 분석','빠르기','bpm 측정'],
    ax: ['ai를 잘','ai를 얼마나','ai skill','ai 활용'],
    keyboard: ['key events','키 입력'],
    svg2png: ['svg to png','svg를 png'],
    insights: ['사이트가 느','웹사이트가 느','사이트 속도','페이지가 느','로딩 속도','브라우저 속도','loads slowly','slow site'],
  };

  // Build once. Descriptions are always indexed, including newly discovered projects.
  function index(projects) {
    const counts = new Map();
    const docs = projects.map((project,id) => {
      const key = hostKey(project.host);
      const tags = new Map();
      const add = (str,weight) => {
        for(const word of words(str)){
          const tag=weight<1 && stem(word).length>=2?stem(word):word;
          if(tag.length < 2 || stop.has(tag)) continue;
          tags.set(tag,Math.max(tags.get(tag)||0,weight));
        }
      };
      add(project.description,0.45);
      add(project.search || '',1.2);
      add(tasks[key] || '',1.45);
      add(project.category,1.7);
      add(project.title,2);
      if(key !== 'app') add(key,1.6);
      for(const word of tags.keys()) counts.set(word,(counts.get(word)||0)+1);
      return {id,key,tags,host:compact(project.host),title:compact(project.title),
        phrases:(phrases[key] || []).map(compact)};
    });
    return query => {
      const parts = words(query.trim().slice(0,160));
      const full = parts.join('');
      if(!full) return [];
      const tokens = new Set(parts.filter(w=>w.length>1 && !stop.has(w)));
      for(const t of [...tokens]){
        const base = stem(t);
        if(base.length>1 && !stop.has(base)) tokens.add(base);
      }
      const korean = parts.map(w=>/^[가-힣]/.test(w)?w:' ').join('').replaceAll('아이디어','메모').replaceAll('클립보드','복사').replaceAll('메타태그','오픈그래프');
      const terms=[...tokens];
      const single=terms.length===1 || (terms.length===2 && stem(terms[0])===terms[1]);
      const ranked = docs.map(doc => {
        let score=0;
        if(full===doc.host || full===doc.title || full===compact(doc.key)) score=90;
        else if(full.length>=2 && (doc.title.includes(full)||compact(doc.key).startsWith(full))) score=6;
        else if(doc.title.length>=4 && parts.length>1 && !/^[a-z]+$/.test(doc.title) && full.includes(doc.title)) score=7;
        if(doc.phrases.some(p=>full.includes(p))) score+=8;
        if(doc.key==='learn' && (/(tts|stt|ocr|llm|음성합성|음성인식|문자인식|언어모델|texttospeech|speechtotext|speechsynthesis|speechrecognition|languagemodels?).{0,8}(원리|배우|수업|강의|works?|lessons?|tutorial)/.test(full)
          || /learn(about)?(tts|stt|ocr|llm|speechrecognition|languagemodels?)/.test(full))) score+=14;
        if(doc.key==='note' && /(회의|미팅|강의|수업).{0,20}(정리|요약)/.test(full)) score+=10;
        // Direction matters: transcribing sound is the inverse of reading aloud.
        if(doc.key==='stt' && /(음성|말한|소리|녹음|오디오|대화|말을).{0,12}(글로|글자|문자|텍스트|받아)|(audio|speech|voice)(in)?totext/.test(full)) score+=10;
        if(doc.key==='tts' && /(문장|텍스트|글자|글을|글씨).{0,12}(소리|읽|음성|말해)/.test(full)) score+=10;
        if(doc.key==='wavespec' && /(목소리|노래|음악|음성|소리|음원|오디오).{0,8}(분석|측정|검사|높낮이|크기|주파수)/.test(full)) score+=9;
        let strong=score>0;
        for(const [tag,weight] of doc.tags){
          let match=0;
          if(tokens.has(tag)) match=1;
          else if(/^[가-힣]/.test(tag) && korean.includes(tag) && weight>=1) match=0.9;
          else if(tag.length>=4 && full===tag && weight>=1) match=0.85;
          else if(weight<1 && terms.some(t=>stem(tag)===t || (t.length>=3 && tag.startsWith(t)))) match=0.9;
          else if(full.length>=2 && tag.startsWith(full)) match=0.62;
          if(!match) continue;
          // Distinctive work terms outrank common nouns such as "file".
          const rarity = 1 + Math.log((docs.length+1)/(1+counts.get(tag)))*0.34;
          const modifier = (weak.has(tag)||tag==='배경') && !single && full!==tag ? 0.14 : 1;
          if(modifier===1) strong=true;
          score+=match*weight*rarity*modifier;
        }
        return {id:doc.id,score:strong?score:0};
      }).sort((a,b)=>b.score-a.score);
      const cutoff=Math.max(0.78,Math.min(ranked[0]?.score*0.46 || 0,8));
      return ranked.filter(r=>r.score>=cutoff).map(r=>r.id);
    };
  }

  const labels = {
    ko: {
      open:'앱 검색', prompt:'어떤 작업을 하고 싶으세요?', clear:'검색어 지우기', close:'검색 닫기',
      empty:'일치하는 앱이 없습니다. 다른 표현으로 검색해 보세요.',
      try:'이렇게 검색해 보세요', count:n=>'관련 앱 '+n+'개', results:'검색 결과',
      examples:['녹음한 회의를 글로 정리하고 싶어','문자로 온 링크, 눌러도 될까?','카톡에 공유할 때 썸네일 확인하기','노래의 빠르기와 음높이 알아보기'],
    },
    en: {
      open:'Find an app', prompt:'What do you want to do?', clear:'Clear search', close:'Close search',
      empty:'No matching apps. Try a different phrase.',
      try:'Try a search', count:n=>n===1?'1 matching app':n+' matching apps', results:'Search results',
      examples:['Turn a meeting recording into notes','Is this text message a scam?','Preview a link before sharing it','Find the tempo and pitch of a song'],
    }
  };
  function mount(projects,{before,container,select,onChange}){
    const ui=labels[document.documentElement.lang] || labels.ko;
    const rank=index(projects);
    const glass='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>';
    const x='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
    const trigger=document.createElement('button');
    trigger.type='button';
    trigger.className='find-trigger';
    trigger.setAttribute('aria-label',ui.open);
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.setAttribute('aria-keyshortcuts','/ Control+k Meta+k');
    trigger.innerHTML=glass+'<span>'+ui.open+'</span><kbd>/</kbd>';
    if(before) before.before(trigger);
    else container.append(trigger);

    const panel=document.createElement('dialog');
    panel.id='finder';
    panel.setAttribute('aria-label',ui.open);
    panel.setAttribute('data-nosnippet','');
    panel.innerHTML='<div class="find-field">'+glass+
      '<input type="text" role="combobox" aria-autocomplete="list" aria-controls="find-list" aria-expanded="true" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" maxlength="160" autofocus>'+
      '<button class="find-clear" type="button" hidden>'+x+'</button>'+
      '<button class="find-close" type="button">'+x+'</button></div>'+
      '<div class="find-scroll"><div class="find-status" role="status"></div>'+
      '<div id="find-list" role="listbox"></div></div>';
    document.body.append(panel);
    const input=panel.querySelector('input');
    const clear=panel.querySelector('.find-clear');
    const close=panel.querySelector('.find-close');
    const list=panel.querySelector('#find-list');
    const status=panel.querySelector('.find-status');
    const scroller=panel.querySelector('.find-scroll');
    input.placeholder=ui.prompt;
    input.setAttribute('aria-label',ui.prompt);
    clear.setAttribute('aria-label',ui.clear);
    close.setAttribute('aria-label',ui.close);
    list.setAttribute('aria-label',ui.results);

    let current=-1, matches=[], showingExamples=false;
    function highlight(i,scroll=false){
      list.children[current]?.setAttribute('aria-selected','false');
      current=i;
      const row=list.children[i];
      if(!row){ input.removeAttribute('aria-activedescendant');return; }
      row.setAttribute('aria-selected','true');
      input.setAttribute('aria-activedescendant',row.id);
      if(scroll) row.scrollIntoView({block:'nearest'});
    }
    function choose(i){
      if(i<0) return;
      if(showingExamples){
        input.value=ui.examples[i];
        render();
        input.focus();
      }else if(select){
        input.blur();
        select(matches,i);
      }else{
        window.open(projects[matches[i]].url,'_blank','noopener,noreferrer');
      }
    }
    function render(){
      const query=input.value.trim();
      clear.hidden=!input.value;
      matches=query?rank(query):[];
      showingExamples=!matches.length;
      const choices=showingExamples?ui.examples:matches;
      status.textContent=query?(matches.length?ui.count(matches.length):ui.empty):ui.try;
      highlight(-1);
      list.replaceChildren();
      scroller.scrollTop=0;
      choices.forEach((choice,i)=>{
        const row=document.createElement('div');
        row.setAttribute('role','option');
        row.setAttribute('aria-selected','false');
        row.id='find-option-'+i;
        if(showingExamples){
          row.className='find-example';
          row.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v10h14m-5-5 5 5-5 5"/></svg>';
          row.append(choice);
        }else{
          const p=projects[choice];
          row.className='find-match';
          row.innerHTML='<img width="112" height="70" alt="" loading="lazy"><div><b></b><span></span><p></p></div>'+
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(select?'m9 6 6 6-6 6':'M5 19 19 5M6 5h13v13')+'"/></svg>';
          row.querySelector('img').src=p.image;
          row.querySelector('b').textContent=p.title;
          row.querySelector('span').textContent=p.category;
          row.querySelector('p').textContent=p.description;
        }
        row.addEventListener('click',()=>choose(i));
        row.addEventListener('mousedown',event=>event.preventDefault());
        row.addEventListener('pointermove',event=>{if(event.pointerType==='mouse' && current!==i) highlight(i);});
        list.append(row);
      });
      if(matches.length) highlight(0);
    }
    function fitKeyboard(){
      // On phones the keyboard can shrink the visual viewport without resizing the page.
      if(panel.open && window.visualViewport)
        panel.style.setProperty('--available',window.visualViewport.height+'px');
    }
    function open(){
      if(panel.open || document.querySelector('dialog[open]'))return;
      input.value='';
      render();
      panel.showModal();
      fitKeyboard();
      window.visualViewport?.addEventListener('resize',fitKeyboard);
      input.focus();
      onChange?.();
    }
    trigger.addEventListener('click',open);
    document.addEventListener('keydown',e=>{
      if(e.isComposing || e.defaultPrevented || e.altKey || e.target.closest('input,textarea,select,[contenteditable],dialog'))return;
      if((e.key==='/' && !e.metaKey && !e.ctrlKey) || (e.key.toLowerCase()==='k' && (e.metaKey||e.ctrlKey))){
        e.preventDefault();open();
      }
    });
    input.addEventListener('input',render);
    input.addEventListener('keydown',e=>{
      if(e.isComposing || e.keyCode===229)return;
      if(e.key==='Enter'){
        e.preventDefault();choose(current);
      }else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();
        const n=list.children.length;
        highlight(current<0 ? (e.key==='ArrowDown'?0:n-1) : (current+(e.key==='ArrowDown'?1:-1)+n)%n,true);
      }
    });
    clear.addEventListener('click',()=>{input.value='';render();input.focus();});
    close.addEventListener('click',()=>panel.close());
    panel.addEventListener('click',e=>{
      if(e.target!==panel)return;
      const r=panel.getBoundingClientRect();
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) panel.close();
    });
    panel.addEventListener('close',()=>{
      window.visualViewport?.removeEventListener('resize',fitKeyboard);
      onChange?.();
    });
    return {panel,restore(){input.focus({preventScroll:true});highlight(current,true);}};
  }
  return {mount,index};
})();
if(typeof module!=='undefined') module.exports=AppSearch;
