// Dữ liệu từ vựng cho flashcard
const vocabularyData = [
    {
        word: "Abundant",
        phonetic: "/əˈbʌndənt/",
        meaning: "Dồi dào, phong phú",
        synonym: "Plentiful, Rich",
        image: "💰"
    },
    {
        word: "Anticipate",
        phonetic: "/ænˈtɪsɪpeɪt/",
        meaning: "Dự đoán, mong đợi",
        synonym: "Expect, Predict",
        image: "🔮"
    },
    {
        word: "Conservation",
        phonetic: "/ˌkɒnsəˈveɪʃn/",
        meaning: "Bảo tồn, gìn giữ",
        synonym: "Protection, Preservation",
        image: "🌱"
    },
    {
        word: "Constraint",
        phonetic: "/kənˈstreɪnt/",
        meaning: "Hạn chế, ràng buộc",
        synonym: "Limitation, Restriction",
        image: "⛓️"
    },
    {
        word: "Contaminated",
        phonetic: "/kənˈtæmɪneɪtɪd/",
        meaning: "Bị ô nhiễm",
        synonym: "Polluted, Tainted",
        image: "☣️"
    },
    {
        word: "Disposal",
        phonetic: "/dɪˈspəʊzl/",
        meaning: "Sự vứt bỏ, xử lý",
        synonym: "Removal, Discarding",
        image: "🗑️"
    },
    {
        word: "Dubious",
        phonetic: "/ˈdjuːbiəs/",
        meaning: "Nghi ngờ, không chắc chắn",
        synonym: "Doubtful, Uncertain",
        image: "🤔"
    },
    {
        word: "Elimination",
        phonetic: "/ɪˌlɪmɪˈneɪʃn/",
        meaning: "Sự loại bỏ",
        synonym: "Removal, Eradication",
        image: "❌"
    },
    {
        word: "Incinerate",
        phonetic: "/ɪnˈsɪnəreɪt/",
        meaning: "Đốt, thiêu hủy",
        synonym: "Burn, Cremate",
        image: "🔥"
    },
    {
        word: "Obsolete",
        phonetic: "/ˈɒbsəliːt/",
        meaning: "Lỗi thời, cổ lỗ",
        synonym: "Outdated, Old-fashioned",
        image: "📟"
    },
    {
        word: "Sustainable",
        phonetic: "/səˈsteɪnəbl/",
        meaning: "Bền vững, có thể duy trì",
        synonym: "Eco-friendly, Renewable",
        image: "♻️"
    },
    {
        word: "Thrive",
        phonetic: "/θraɪv/",
        meaning: "Phát triển mạnh, thịnh vượng",
        synonym: "Flourish, Prosper",
        image: "📈"
    }
];

// Câu hỏi cho Room 1 - Word Forms (Dạng từ)
const room1Questions = [
    {
        question: "Write the noun form of 'abundant'.",
        word: "abundant",
        meaning: "Dồi dào, phong phú",
        answer: ["abundance", "Abundance"],
        hint: "Danh từ của từ này"
    },
    {
        question: "Write the noun form of 'anticipate'.",
        word: "anticipate",
        meaning: "Dự đoán, mong đợi",
        answer: ["anticipation", "Anticipation"],
        hint: "Danh từ của từ này"
    },
    {
        question: "Write the verb form of 'conservation'.",
        word: "conservation",
        meaning: "Bảo tồn, gìn giữ",
        answer: ["conserve", "Conserve"],
        hint: "Động từ của từ này"
    },
    {
        question: "Write the adjective form of 'constraint'.",
        word: "constraint",
        meaning: "Hạn chế, ràng buộc",
        answer: ["constrained", "Constrained"],
        hint: "Tính từ của từ này"
    },
    {
        question: "Write the noun form of 'contaminated'.",
        word: "contaminated",
        meaning: "Bị ô nhiễm",
        answer: ["contamination", "Contamination", "contaminant", "Contaminant"],
        hint: "Danh từ của từ này"
    },
    {
        question: "Write the adjective form of 'disposal'.",
        word: "disposal",
        meaning: "Sự vứt bỏ, xử lý",
        answer: ["disposable", "Disposable"],
        hint: "Tính từ của từ này"
    },
    {
        question: "Write the noun form of 'dubious'.",
        word: "dubious",
        meaning: "Nghi ngờ, không chắc chắn",
        answer: ["dubiety", "Dubiety", "dubiousness", "Dubiousness"],
        hint: "Danh từ của từ này"
    },
    {
        question: "Write the verb form of 'elimination'.",
        word: "elimination",
        meaning: "Sự loại bỏ",
        answer: ["eliminate", "Eliminate"],
        hint: "Động từ của từ này"
    },
    {
        question: "Write the noun form of 'incinerate'.",
        word: "incinerate",
        meaning: "Đốt, thiêu hủy",
        answer: ["incineration", "Incineration", "incinerator", "Incinerator"],
        hint: "Danh từ của từ này"
    },
    {
        question: "Write the noun form of 'obsolete'.",
        word: "obsolete",
        meaning: "Lỗi thời, cổ lỗ",
        answer: ["obsolescence", "Obsolescence"],
        hint: "Danh từ của từ này"
    },
    {
        question: "Write the adverb form of 'sustainable'.",
        word: "sustainable",
        meaning: "Bền vững, có thể duy trì",
        answer: ["sustainably", "Sustainably"],
        hint: "Trạng từ của từ này"
    },
    {
        question: "Write the adjective form of 'thrive'.",
        word: "thrive",
        meaning: "Phát triển mạnh, thịnh vượng",
        answer: ["thriving", "Thriving"],
        hint: "Tính từ của từ này"
    }
];

// Câu hỏi cho Room 2 - Synonyms
const room2Questions = [
    {
        question: "What is the synonym of 'abundant'?",
        options: ["scarce", "plentiful", "limited", "tiny"],
        answer: "plentiful",
        image: "💰"
    },
    {
        question: "What is the synonym of 'contaminated'?",
        options: ["clean", "fresh", "pure", "polluted"],
        answer: "polluted",
        image: "☣️"
    },
    {
        question: "What is the synonym of 'incinerate'?",
        options: ["freeze", "melt", "burn", "wash"],
        answer: "burn",
        image: "🔥"
    },
    {
        question: "What is the synonym of 'anticipate'?",
        options: ["ignore", "expect", "deny", "forget"],
        answer: "expect",
        image: "🔮"
    },
    {
        question: "What is the synonym of 'disposal'?",
        options: ["storage", "collection", "keeping", "removal"],
        answer: "removal",
        image: "🗑️"
    },
    {
        question: "What is the synonym of 'obsolete'?",
        options: ["modern", "outdated", "expensive", "popular"],
        answer: "outdated",
        image: "📟"
    },
    {
        question: "What is the synonym of 'conservation'?",
        options: ["destruction", "waste", "protection", "carelessness"],
        answer: "protection",
        image: "🌱"
    },
    {
        question: "What is the synonym of 'dubious'?",
        options: ["certain", "honest", "famous", "doubtful"],
        answer: "doubtful",
        image: "🤔"
    },
    {
        question: "What is the synonym of 'sustainable'?",
        options: ["fragile", "temporary", "harmful", "eco-friendly"],
        answer: "eco-friendly",
        image: "♻️"
    },
    {
        question: "What is the synonym of 'constraint'?",
        options: ["freedom", "opportunity", "limitation", "permission"],
        answer: "limitation",
        image: "⛓️"
    },
    {
        question: "What is the synonym of 'elimination'?",
        options: ["addition", "removal", "decoration", "celebration"],
        answer: "removal",
        image: "❌"
    },
    {
        question: "What is the synonym of 'thrive'?",
        options: ["decline", "stop", "fail", "flourish"],
        answer: "flourish",
        image: "📈"
    }
];

// Câu hỏi cho Room 3 - Sentence Building
const room3Questions = [
    {
        sentence: "Fish are ___________ in this lake. They are everywhere you look!",
        answer: "abundant"
    },
    {
        sentence: "The government __________ that local landfills will become full in the next five years.",
        answer: "anticipates"
    },
    {
        sentence: "Many people are interested in the ____________ of Earth's resources so that future generations will benefit from them.",
        answer: "conservation"
    },
    {
        sentence: "Putting ____________ on the amount of garbage we can throw away stops us from making more trash than the environment can handle.",
        answer: "constraints"
    },
    {
        sentence: "The local water supply became ___________ because someone dumped toxic waste into the river.",
        answer: "contaminated"
    },
    {
        sentence: "The safe ___________ of garbage is very important in order to protect the environment.",
        answer: "disposal"
    },
    {
        sentence: "The Maldives has the _____________ honor of having the first island of trash to rise from the sea.",
        answer: "dubious"
    },
    {
        sentence: "The ___________ of recyclable materials from people's garbage reduces the amount of trash that goes to landfills.",
        answer: "elimination"
    },
    {
        sentence: "Some countries ________ their garbage before it is put into a landfill. However, this often contributes to pollution in the atmosphere.",
        answer: "incinerate"
    },
    {
        sentence: "Environmental activists hope that one day everything will be recycled and landfills will become ___________.",
        answer: "obsolete"
    },
    {
        sentence: "Many countries want long-term, ___________ economic growth that preserves their resources.",
        answer: "sustainable"
    },
    {
        sentence: "Although there are only a few trees on the island, they can ___________ because they have enough sunshine and fresh water.",
        answer: "thrive"
    }
];

// Hints cho mỗi phòng
const hints = [
    "This place shares its name with a famous online store",
    "This region starts with the first letter of English alphabet",
    "It is the longest river in South America"
];

// Đáp án cuối cùng
const finalAnswer = "AMAZON";
