// Story content is pure data so it can be tested and reused by the journal and dialogue UI.
export const STORY_TITLE = "Tu Tiên · Chân Kinh 200: Hồi Sinh Linh Mạch";

export const STORY_CHAPTERS = [
  {
    id: "chapter-1",
    act: "HỒI I",
    title: "Lửa từ Linh Khí Cốc",
    zone: "valley",
    bossKind: "fireSerpent",
    bossName: "Hỏa Diễm Tế Xà",
    objective: "Đánh bại Hỏa Diễm Tế Xà để khôi phục Hỏa Ấn.",
    summary: "Linh mạch của Thanh Vân Sơn Môn bỗng bị cắt đứt. Một ngọn lửa cổ xưa đang nuốt dần sinh khí của Linh Khí Cốc.",
    hint: "Hãy trò chuyện với Thanh Vân Cổ, chuẩn bị linh đan rồi đi theo con đường phía đông đến Linh Khí Cốc.",
    intro: [
      "Đệ tử, linh mạch bốn vùng đang rỉ máu. Ta nhìn thấy một vết rách trên trang Chân Kinh cổ.",
      "Hỏa Diễm Tế Xà đã nuốt Hỏa Ấn tại Linh Khí Cốc. Nếu ngọn lửa ấy tiếp tục lan, sơn môn sẽ không còn một ngày bình yên.",
      "Ngươi hãy đi theo con đường phía đông, khôi phục Hỏa Ấn. Nhớ rằng sức mạnh không bao giờ thay thế được đạo tâm.",
    ],
    outro: [
      "Hỏa Ấn trở về với linh mạch. Một phần ký ức của Chân Kinh đã sáng lên trong lòng ngươi.",
      "Nhưng bóng đen dưới U Minh Đầm đã nghe thấy tiếng gọi. Đừng để tham vọng biến ngươi thành một ngọn lửa khác.",
    ],
    reward: { gold: 150, spiritStones: 2 },
    codex: "fireSerpent",
  },
  {
    id: "chapter-2",
    act: "HỒI II",
    title: "Bóng đen dưới U Minh",
    zone: "swamp",
    bossKind: "shadowBoss",
    bossName: "U Minh Cổ Quái",
    objective: "Đánh bại U Minh Cổ Quái để thu hồi U Minh Ấn.",
    summary: "Tiếng thì thầm của tà khí len vào từng giấc mơ. U Minh Cổ Quái đang canh giữ mảnh ký ức thứ hai của Chân Kinh.",
    hint: "U Minh Đầm nằm phía nam Linh Khí Cốc. Hãy dùng kỹ năng đúng lúc và đừng để auto-battle đưa ngươi vào vòng vây.",
    intro: [
      "Hỏa Ấn đã trở lại, nhưng U Minh Ấn thì biến mất. Những linh hồn trong đầm bắt đầu quên tên của chính mình.",
      "U Minh Cổ Quái không chỉ là một con quái vật. Nó là chiếc gương phản chiếu mọi ham muốn mà ngươi cố che giấu.",
      "Hãy bước vào đầm với một trái tim sạch. Khi bóng đen hiện ra, ngươi phải chọn giữa né tránh và đối diện.",
    ],
    outro: [
      "U Minh Ấn đã được thu hồi. Tiếng thì thầm tạm im, nhưng ngươi vẫn nghe thấy giọng của chính mình trong bóng tối.",
      "Thiên Địa Phong đang rung chuyển. Mảnh ký ức cuối cùng nằm trên đỉnh núi, nơi Thiên Địa Tôn Giả đang chờ.",
    ],
    reward: { gold: 300, spiritStones: 4 },
    codex: "shadowBoss",
  },
  {
    id: "chapter-3",
    act: "HỒI III",
    title: "Phép thử trên Thiên Địa Phong",
    zone: "peak",
    bossKind: "heavenBoss",
    bossName: "Thiên Địa Tôn Giả",
    objective: "Đánh bại Thiên Địa Tôn Giả để khôi phục Thiên Địa Ấn.",
    summary: "Trên đỉnh Thiên Địa Phong, ba mảnh ký ức đã tụ lại thành một lời cảnh báo. Thiên Địa Tôn Giả sẽ kiểm tra giá trị của ngươi.",
    hint: "Thiên Địa Phong nằm phía đông bắc. Hãy nâng cấp trang bị, luyện đan và tích lũy điểm kỹ năng trước khi bước vào vòng tròn linh trận.",
    intro: [
      "Hai ấn đã tụ lại. Thiên Địa Phong đang mở ra một cánh cửa mà chỉ những kẻ đủ kiên nhẫn mới nhìn thấy.",
      "Thiên Địa Tôn Giả không tấn công vì căm ghét. Ngài tấn công để biết ngươi có đủ kiên định để gánh lấy Chân Kinh hay không.",
      "Hãy bước vào linh trận. Nếu ngã xuống, sơn môn vẫn sẽ đón ngươi trở về; nếu đứng vững, ba mảnh ký ức sẽ hoàn chỉnh.",
    ],
    outro: [
      "Thiên Địa Ấn đã tụ hội. Ba mảnh ký ức của Chân Kinh sáng lên thành một trang nguyên vẹn.",
      "Trang sách cho thấy một sự thật: Chân Kinh không phải để thống trị linh mạch, mà để giữ cho bốn vùng không nuốt lẫn nhau.",
      "Hãy trở về Thanh Vân Sơn Môn. Lựa chọn cuối cùng thuộc về ngươi.",
    ],
    reward: { gold: 600, spiritStones: 8 },
    codex: "heavenBoss",
  },
  {
    id: "chapter-4",
    act: "HỒI IV",
    title: "Chân Kinh tái thế",
    zone: "town",
    bossKind: null,
    bossName: null,
    objective: "Về Thanh Vân Sơn Môn, trò chuyện với Thanh Vân Cổ và chọn số phận Chân Kinh.",
    summary: "Ba ấn đã hoàn chỉnh. Giờ là lúc người tu luyện phải quyết định Chân Kinh sẽ thuộc về ai.",
    hint: "Hãy trở về Thanh Vân Sơn Môn và trò chuyện với Thanh Vân Cổ. Nhật ký kịch bản sẽ ghi lại lựa chọn của ngươi.",
    intro: [
      "Ba ấn đã tụ hội. Chân Kinh hiện ra không phải như một cuốn sách, mà như một lời hứa của bốn vùng linh mạch.",
      "Ta đã già, đệ tử. Ta không thể quyết định thay ngươi. Hãy lắng nghe trái tim mình trước khi lắng nghe tham vọng.",
      "Ngươi muốn giữ gìn cân bằng cho thế gian, hay muốn trở thành người nắm giữ sức mạnh tối thượng?",
    ],
    outro: [],
    codex: "chan-kinh",
  },
];

export const ENDINGS = [
  {
    id: "balance",
    name: "Giữ gìn cân bằng",
    description: "Trả Chân Kinh về với bốn vùng, trở thành người gác cổng của linh mạch.",
    epilogue: [
      "Ngươi đặt Chân Kinh trở về trung tâm linh mạch. Ánh sáng không biến mất; nó lan tỏa đến từng ngọn cỏ, từng dòng suối.",
      "Thanh Vân Sơn Môn không còn là nơi ẩn cư cuối cùng. Nó trở thành ngọn hải đăng cho những người tu luyện sau này.",
      "Ngươi mỉm cười. Đạo lộ chưa kết thúc, nhưng thế gian đã có một điểm tựa.",
    ],
    reward: { gold: 1000, spiritStones: 10 },
  },
  {
    id: "ascend",
    name: "Thu phục Chân Kinh",
    description: "Hấp thụ toàn bộ Chân Kinh và trở thành Thiên Địa Tôn Giả mới.",
    epilogue: [
      "Ngươi nuốt trọn trang Chân Kinh. Sức mạnh tối thượng tràn vào cơ thể, vừa rực rỡ vừa lạnh lẽo.",
      "Bốn vùng cúi đầu trước một Thiên Địa Tôn Giả mới. Thanh Vân Cổ nhìn ngươi bằng ánh mắt vừa tự hào vừa lo lắng.",
      "Chân Kinh đã có chủ. Nhưng lần này, chủ nhân của nó phải học cách lắng nghe thế gian.",
    ],
    reward: { gold: 2000, spiritStones: 20 },
  },
];

export const DIALOGUES = {
  elder: {
    name: "Thanh Vân Cổ",
    role: "Sư phụ của Thanh Vân Sơn Môn",
    spriteClass: "elder",
    npcId: "elder",
    lines: ["Linh khí không ngừng, đạo tâm mới bền. Hãy đi và lắng nghe thế gian."],
  },
  "valley-guide": {
    name: "Tiểu Đồng Linh Khí",
    role: "Hướng dẫn viên Linh Khí Cốc",
    spriteClass: "alchemist",
    npcId: "valley-guide",
    lines: [
      "Linh Thảo mọc cạnh con đường này. Nhấn F để thu hái, sau đó đem về luyện đan lô.",
      "Hỏa Diễm Tế Xà thường báo trước đòn tấn công bằng vòng lửa. Hãy di chuyển ra ngoài vòng tròn trước khi nó nổ.",
    ],
  },
  "swamp-guide": {
    name: "U Minh Thám Tử",
    role: "Người canh gác U Minh Đầm",
    spriteClass: "shadow",
    npcId: "swamp-guide",
    lines: [
      "Đừng tin vào tiếng thì thầm trong đầm. Nó chỉ muốn ngươi quên mất mục tiêu của mình.",
      "U Minh Cổ Quái triệu hồi quỷ ảnh. Hãy dọn lính thường trước khi tập trung vào boss.",
    ],
  },
  "peak-guide": {
    name: "Thiên Địa Sứ Giả",
    role: "Sứ giả của Thiên Địa Phong",
    spriteClass: "body",
    npcId: "peak-guide",
    lines: [
      "Vòng tròn trên đỉnh núi là linh trận. Dấu hiệu tấn công của Thiên Địa Tôn Giả sẽ hiện thành tia sáng.",
      "Hãy chuẩn bị ít nhất một Hồi Sinh Đan và một Tụ Linh Đan trước khi bước vào.",
    ],
  },
};

export const CODEX_ENTRIES = [
  { id: "town", title: "Thanh Vân Sơn Môn", text: "Nơi ẩn cư của các đệ tử, luyện đan lô và điểm hồi sinh. Thanh Vân Cổ là người giữ ký ức về Chân Kinh." },
  { id: "valley", title: "Linh Khí Cốc", text: "Thảo dược tươi tốt và linh thú lang thang. Hỏa Diễm Tế Xà từng là người canh giữ Hỏa Ấn trước khi bị tham vọng nuốt chửng." },
  { id: "swamp", title: "U Minh Đầm", text: "Vùng đầm lầy của tà khí và ký ức bị đánh cắp. U Minh Cổ Quái là chiếc gương của những ham muốn chưa được giải quyết." },
  { id: "peak", title: "Thiên Địa Phong", text: "Đỉnh núi linh khí hội tụ. Thiên Địa Tôn Giả canh giữ Thiên Địa Ấn và kiểm tra đạo tâm của người tu luyện." },
  { id: "fireSerpent", title: "Hỏa Diễm Tế Xà", text: "Boss vùng Linh Khí Cốc. Các vòng lửa báo hiệu vị trí sắp nổ; di chuyển ra ngoài trước khi đòn tấn công kết thúc." },
  { id: "shadowBoss", title: "U Minh Cổ Quái", text: "Boss vùng U Minh Đầm, có khả năng triệu hồi quỷ ảnh và tạo vùng tà khí nguy hiểm." },
  { id: "heavenBoss", title: "Thiên Địa Tôn Giả", text: "Boss vùng Thiên Địa Phong. Linh trận của ngài bắn ra mười tia sáng theo vòng tròn." },
  { id: "chan-kinh", title: "Chân Kinh", text: "Không phải vũ khí để thống trị, mà là lời hứa giữ cân bằng giữa bốn vùng linh mạch." },
];

export function createStoryState() {
  return { chapter: 1, completed: [], ending: null, flags: {} };
}

export function getStoryChapter(state) {
  const number = Math.max(1, Math.min(STORY_CHAPTERS.length, Math.floor(Number(state?.chapter) || 1)));
  return STORY_CHAPTERS[number - 1];
}

export function getStoryActStatus(state, chapter) {
  const story = state ?? createStoryState();
  if (chapter.bossKind) {
    if (story.completed?.includes(chapter.id)) return "completed";
    return getStoryChapter(story).id === chapter.id && !story.ending ? "current" : "locked";
  }
  if (story.ending) return "completed";
  return getStoryChapter(story).id === chapter.id ? "current" : "locked";
}

/** Migrate old saves by inferring sequential boss chapters from existing boss kills. */
export function normalizeStoryState(saved, bossKillsByType = {}) {
  const source = saved && typeof saved === "object" ? saved : {};
  const savedCompleted = new Set(Array.isArray(source.completed) ? source.completed : []);
  const completed = [];
  const bossChapters = STORY_CHAPTERS.filter((chapter) => chapter.bossKind);
  for (const chapter of bossChapters) {
    const inferred = Number(bossKillsByType?.[chapter.bossKind] ?? 0) > 0;
    if (savedCompleted.has(chapter.id) || inferred) completed.push(chapter.id);
    else break;
  }
  const allBossesDone = completed.length === bossChapters.length;
  const ending = allBossesDone && ENDINGS.some((item) => item.id === source.ending) ? source.ending : null;
  return {
    chapter: allBossesDone ? 4 : completed.length + 1,
    completed,
    ending,
    flags: source.flags && typeof source.flags === "object" ? { ...source.flags } : {},
  };
}
