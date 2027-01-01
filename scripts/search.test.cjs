'use strict';
const assert=require('node:assert/strict');
const {index}=require('../site/assets/search.js');
const {apps}=require('../apps.json');

// Test the task, not just the product name. Both editions accept both languages.
const tasks={
  show:['후니데브 쇼릴 보기','브랜딩 영상','watch the brand showreel'],
  goods:['후니 굿즈 구경하기','마스코트 티셔츠 만들기','custom mascot merchandise'],
  gear:['개발 장비 구매 기록','IT 기기 컬렉션','everyday carry gadget collection'],
  learn:['음성 합성 원리를 배우고 싶어','TTS 수업','음성 인식 원리','OCR 수업','언어 모델 원리','how text to speech works','how speech recognition works','learn about OCR','how LLMs work'],
  anime:['캐릭터가 걷고 뛰는 모습 보기','캐릭터 의상 바꾸기','watch a character walk and run'],
  '3d':['후니버드 3D 포즈 만들기','마스코트 관절 조절','pose a 3D mascot with props'],
  design:['웹 디자인 스타일을 비교하고 싶어','코딩 에이전트용 DESIGN.md','compare visual styles for a landing page'],
  tips:['구글 AI 활용 팁','제미나이 프롬프트 예시','Gemini prompt examples'],
  api:['음성 합성 API를 연동하고 싶어','connect a speech API via MCP','TTS API'],
  stt:['녹음 파일을 글로 바꾸기','동영상 자동 자막 생성','turn speech into text','transcribe audio to SRT'],
  ocr:['캡처 화면 글자 복사','사진에서 글자 추출','extract text from a screenshot'],
  cut:['사진 배경 지우기','누끼 따기','remove the background from a photo'],
  ffmpeg:['카톡으로 보낼 동영상 용량을 줄이고 싶어','extract audio from a video'],
  human:['얼굴 사진 한 장으로 3D 아바타 만들기','make a 3D face from a photo'],
  orbit:['고객별 견적서와 입금 내역을 관리하고 싶어','track client quotes and invoices'],
  tabler:['제품별 UI 컴포넌트와 테마 관리','manage a design system and product themes'],
  roket:['스타십 로켓은 어떻게 돌아와?','how does the rocket booster return to the launch tower'],
  xr:['증강현실이랑 가상현실의 차이','what is the difference between AR and VR'],
  runtime:['옛날 윈도우 게임을 브라우저에서 실행하고 싶어','play a Windows game without installing it'],
  sing:['악보에 한글 가사를 넣고 노래를 듣고 싶어','sing Korean lyrics from sheet music'],
  sejong:['세종시 명소를 3D 지도로 둘러보고 싶어','explore a digital twin of Sejong'],
  inspect:['단축 링크가 어디로 연결되는지 확인','what tech stack is this website built with'],
  huny:['개발자 홈페이지','developer portfolio'],
  mascot:['코딩하는 후니 움짤 찾기','animated mascot for my README'],
  chimera:['노래할 때 혀와 입술 움직임','vocal tract animation'],
  silence:['녹음에서 소리가 없는 부분 찾기','silent gaps in a recording'],
  toys:['아이에게 동물 울음소리 들려주기','animal sounds for kids'],
  layers:['스크롤할 때 입체 효과','parallax scrolling'],
  interview:['이력서로 취업 면접 연습','practice job interview questions'],
  gacha:['몬스터 뽑고 수집하기','collect monsters'],
  og:['카톡에 링크 보낼 때 어떤 이미지가 나올까','preview a link before sharing it'],
  gulbi:['보리굴비 쇼핑몰','fish gift store'],
  nobait:['택배 문자 링크 눌러도 돼?','is this text message a scam'],
  fsd:['자동차가 알아서 운전하는 시뮬레이션','self driving car'],
  ax:['내가 AI를 얼마나 잘 쓰는지','assess AI skills'],
  cert:['소프트웨어 사용권 증서 만들기','create a license certificate'],
  keyboard:['가상 자판으로 한글 입력','virtual keyboard'],
  hwanse:['환세취호전 공략','retro game fan site'],
  aimg:['내 사진을 만화처럼 바꾸고 싶어','apply an art style to my photo'],
  note:['회의 때 녹음한 내용을 글로 정리','turn a meeting recording into notes'],
  riano:['수학 물리 공부','interactive math graphs'],
  help:['다른 사람과 화면을 공유하고 싶어','share my screen'],
  qa:['버그 제보하고 재현 절차 남기기','report a bug'],
  blog:['코드 예제가 있는 기술글','programming blog'],
  app:['집중용 타이머','focus timer'],
  wavespec:['노래의 빠르기와 음높이 알아보기','find the tempo and pitch of a song'],
  call:['대신 전화 걸어주는 앱','phone calls'],
  smtp:['이메일이 안 보내져','email delivery failed'],
  rc:['원격 터미널 이어 쓰기','persistent terminal session'],
  board:['발표 중에 손으로 판서','draw on a whiteboard'],
  ntfy:['푸시 알림 예약','schedule a push notification'],
  g729:['통화용 음성 코덱','voip codec'],
  youself:['링크 모아두고 나중에 보기','bookmark links to read later'],
  insights:['내 사이트가 왜 이렇게 느려','my website loads slowly'],
  pcm:['헤더 없는 음원 재생','play raw samples'],
  clock:['구슬이 굴러가는 시계','골드버그 장치','marble clock','Rube Goldberg machine'],
  unicode:['이모지 코드 포인트','utf8 character bytes'],
  render:['주소 넣고 웹페이지 캡쳐','take a screenshot of a webpage'],
  tts:['글을 소리 내서 읽어줘','발음 편집 후 MP3 저장','read text aloud','text to speech'],
  ttf:['금액과 숫자를 한글로 풀어쓰기','normalize numbers for speech'],
  pulse:['개발 일지 모아보기','engineering journal'],
  base64:['베이스64 디코딩','decode base64'],
  autopad:['방금 복사한 글을 고치고 싶어','edit copied text before pasting'],
  samplerate:['원래 샘플링 주파수 찾기','estimate original sample rate'],
  rss:['오픈소스 뉴스 모아보기','tech news feed'],
  noise:['잘 때 들을 백색소음','generate white noise'],
  jwt:['토큰 서명 검증','verify token signature'],
  svg2png:['벡터 로고를 png로 바꾸기','convert svg to png'],
};
for(const lang of ['ko','en']){
  const docs=apps.map(a=>({...a,...(lang==='en'?a.en:{}),host:new URL(a.url).hostname}));
  const search=index(docs);
  for(const doc of docs){
    for(const query of [doc.host,doc.title])
      assert.equal(docs[search(query)[0]]?.host,doc.host,query);
  }
  const misses=[];
  for(const [key,queries] of Object.entries(tasks)){
    for(const query of queries){
      const first=docs[search(query)[0]]?.host.split('.')[0];
      if(first!==key) misses.push({query,expected:key,first});
    }
  }
  for(const query of ['','   ','강아지 산책 대행','맛집 추천','QR 코드 만들기','가격 비교','weather forecast']){
    if(search(query).length) misses.push({query,expected:'none',first:docs[search(query)[0]].host});
  }
  if(misses.length){ console.error(lang,misses); process.exitCode=1; }
  else console.log(lang,docs.length,'projects, both languages, title, host and empty results OK');
}
