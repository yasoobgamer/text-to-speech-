import { BaseGeminiVoice, StoryTemplate, VoiceCategory, VoiceProfile } from "../types/studio";

export const FEATURED_VOICES: VoiceProfile[] = [
  {
    id: "in-arjun-mumbai",
    name: "Arjun Kulkarni",
    regionGroup: "India",
    language: "Hinglish / Hindi",
    accent: "Mumbai Urban",
    city: "Mumbai",
    gender: "Male",
    ageGroup: "Adult",
    category: "Storytelling",
    baseVoice: "Charon",
    stylePrompt: "Warm, cinematic Mumbai Hindi-English narrator, gentle baritone resonance, unhurried emotional pacing, authentic Indian pronunciation",
    bio: "Rich conversational baritone tuned for Hindi-English audio dramas, nocturnal city stories, and documentary voiceovers.",
    sampleText: "Raat ke gyarah baje, Mumbai ki baarish mein jab akhri local station chhodti hai, tab har khamoshi ek nayi kahani ban jaati hai.",
    featured: true,
    avatarUrl: "/src/assets/images/narrator_arjun_mumbai_1796738429659.jpg",
  },
  {
    id: "in-meera-chennai",
    name: "Meera Subramanian",
    regionGroup: "India",
    language: "Indian English",
    accent: "Chennai Literary",
    city: "Chennai",
    gender: "Female",
    ageGroup: "Young Adult",
    category: "Audiobook",
    baseVoice: "Kore",
    stylePrompt: "Poised, articulate South Indian English narrator from Chennai, warm melodic cadence, crystal-clear diction, thoughtful audiobook pacing",
    bio: "Warm, expressive South Indian English voice crafted for literary fiction, cultural essays, and calm editorial narration.",
    sampleText: "By the time the monsoon clouds gathered over Marina Beach, the old brass lamp inside the veranda had already been lit for three generations.",
    featured: true,
    avatarUrl: "/src/assets/images/narrator_meera_chennai_1796738431733.jpg",
  },
  {
    id: "in-kabir-lucknow",
    name: "Kabir Rizvi",
    regionGroup: "India",
    language: "Hindi / Urdu",
    accent: "Awadhi Lucknow",
    city: "Lucknow",
    gender: "Male",
    ageGroup: "Mature",
    category: "Storytelling",
    baseVoice: "Fenrir",
    stylePrompt: "Deep, soulful Lucknowi Hindustani storyteller, poetic tehzeeb cadence, deliberate dramatic pauses, rich velvet texture",
    bio: "Poetic Hindustani baritone steeped in Lucknowi tehzeeb, suited for historical epics, sher-o-shayari, and folklore.",
    sampleText: "Waqt ki sabse khoobsurat baat yeh hai ki woh guzar toh jaata hai, par uski dastaan hawaon mein zinda rehti hai.",
    featured: true,
  },
  {
    id: "in-ananya-delhi",
    name: "Ananya Kapoor",
    regionGroup: "India",
    language: "Hinglish / Hindi",
    accent: "Delhi Studio",
    city: "New Delhi",
    gender: "Female",
    ageGroup: "Young Adult",
    category: "Podcast",
    baseVoice: "Zephyr",
    stylePrompt: "Bright, expressive New Delhi podcast co-host speaking natural Hinglish, upbeat rhythm, candid conversational warmth",
    bio: "Lively, natural Delhi conversationalist built for dual-host podcasts, creator reels, and modern urban storytelling.",
    sampleText: "Okay wait, honestly, jab pehli baar maine woh purani diary kholi na, mujhe laga kisi ne mere hi thoughts likh diye hain.",
    featured: true,
  },
  {
    id: "in-vikram-jaipur",
    name: "Vikramaditya Rathore",
    regionGroup: "India",
    language: "Hindi",
    accent: "Rajasthani Heritage",
    city: "Jaipur",
    gender: "Male",
    ageGroup: "Mature",
    category: "Trailer & Drama",
    baseVoice: "Fenrir",
    stylePrompt: "Commanding, resonant Rajasthani dramatic narrator, deep theatrical gravitas, slow suspenseful build",
    bio: "Commanding epic voice built for historical sagas, mythological trailers, and high-stakes thriller openings.",
    sampleText: "Registaan ki ret mein sirf qadam nahi chhupte, wahan sadiyon purane raaz bhi dafn hote hain.",
    featured: true,
  },
  {
    id: "in-roshni-kolkata",
    name: "Roshni Chatterjee",
    regionGroup: "India",
    language: "Bengali / English",
    accent: "Kolkata Cultural",
    city: "Kolkata",
    gender: "Female",
    ageGroup: "Adult",
    category: "Audiobook",
    baseVoice: "Kore",
    stylePrompt: "Gentle, lyrical Kolkata Bengali-accented English and Bengali narrator, soft breathy warmth, literary intimacy",
    bio: "Intimate literary voice with soft Kolkata cadence for detective fiction, family sagas, and nocturnal radio essays.",
    sampleText: "College Street er purono boi-er dokan gulo jokhon brishti te bhije jaay, tokhon protita patay ekta notun golpo jonmo ney.",
    featured: true,
  },
  {
    id: "in-karthik-hyderabad",
    name: "Karthikeya Reddy",
    regionGroup: "India",
    language: "Telugu / English",
    accent: "Hyderabad Deccan",
    city: "Hyderabad",
    gender: "Male",
    ageGroup: "Adult",
    category: "News & Documentary",
    baseVoice: "Puck",
    stylePrompt: "Crisp, authoritative Hyderabadi Indian English and Telugu narrator, confident journalistic pacing, clean studio presence",
    bio: "Crisp, trustworthy documentary anchor voice for investigative tech stories, history explainers, and bilingual narrations.",
    sampleText: "From the Charminar bazaars at dawn to the quiet glass corridors of HITEC City, two centuries of craft still share the same skyline.",
    featured: true,
  },
  {
    id: "in-harpreet-amritsar",
    name: "Harpreet Singh Gill",
    regionGroup: "India",
    language: "Punjabi / Hinglish",
    accent: "Amritsar Warm",
    city: "Amritsar",
    gender: "Male",
    ageGroup: "Adult",
    category: "Conversational",
    baseVoice: "Puck",
    stylePrompt: "Hearty, warm Punjabi-inflected storyteller, joyful energy, grounded sincerity, welcoming rhythmic flow",
    bio: "Heartfelt, spirited Punjabi voice ideal for family comedies, travelogues, and inspiring real-life stories.",
    sampleText: "Pind di thandi hawa te maa de hath di roti, eh do cheezan duniya de kise vi kone vich mil jawan te dil khush ho jaanda ae.",
    featured: true,
  },
];

const INDIAN_REGION_SPECS: Array<{
  language: string;
  accent: string;
  city: string;
  maleNames: string[];
  femaleNames: string[];
  sampleByLang: string;
}> = [
  {
    language: "Hindi",
    accent: "Delhi NCR",
    city: "New Delhi",
    maleNames: ["Rohan", "Siddharth", "Manish", "Devansh", "Aditya", "Nikhil", "Prateek", "Yash", "Saurabh", "Gaurav", "Anirudh", "Varun"],
    femaleNames: ["Priya", "Neha", "Riya", "Sakshi", "Kritika", "Shreya", "Aditi", "Pallavi", "Tanya", "Aarti", "Pooja", "Swati"],
    sampleByLang: "Subah ki pehli kiran jab khidki se andar aati hai, tab ek nayi shuruaat ka ehsaas hota hai.",
  },
  {
    language: "Hinglish / Hindi",
    accent: "Mumbai Studio",
    city: "Mumbai",
    maleNames: ["Aarav", "Karan", "Vivaan", "Rishabh", "Ranveer", "Kabir", "Samar", "Reyansh", "Omkar", "Tejas", "Tanmay", "Mihir"],
    femaleNames: ["Tara", "Sana", "Ira", "Kiara", "Nisha", "Simran", "Diya", "Rhea", "Avni", "Komal", "Mahi", "Nandini"],
    sampleByLang: "Marine Drive ki hawa aur ek cup cutting chai — bas itna hi kaafi hota hai ek badi kahani shuru karne ke liye.",
  },
  {
    language: "Indian English",
    accent: "Bengaluru Tech",
    city: "Bengaluru",
    maleNames: ["Akash", "Raghav", "Nitin", "Prashant", "Sandeep", "Vivek", "Abhinav", "Chetan", "Darshan", "Harish", "Pavan", "Shashank"],
    femaleNames: ["Divya", "Deepika", "Shruti", "Bhavana", "Anjali", "Keerthi", "Meghana", "Rashmi", "Spandana", "Vidya", "Archana", "Sneha"],
    sampleByLang: "Beneath the rain-soaked canopy of Lalbagh, every quiet morning walk reveals a story waiting to be told.",
  },
  {
    language: "Tamil",
    accent: "Madras Classic",
    city: "Chennai",
    maleNames: ["Aravind", "Surya", "Vignesh", "Prakash", "Senthil", "Bala", "Dinesh", "Ganesh", "Naveen", "Selvam", "Ashwin", "Raghu"],
    femaleNames: ["Kaveri", "Lakshmi", "Nithya", "Pavithra", "Revathi", "Sandhya", "Uma", "Janani", "Aishwarya", "Keerthana", "Malini", "Shalini"],
    sampleByLang: "Kaalaiyil kadal karaiyil veesum kaatru, nam pazhaiya ninaivugalai meendum uyirppikkirathu.",
  },
  {
    language: "Telugu",
    accent: "Coastal & Deccan",
    city: "Hyderabad",
    maleNames: ["Sai", "Chaitanya", "Vamsi", "Kiran", "Mahesh", "Ramesh", "Srikanth", "Tarun", "Uday", "Venkat", "Harsha", "Nagaraj"],
    femaleNames: ["Swapna", "Sravani", "Padma", "Lavanya", "Harika", "Gayathri", "Bhargavi", "Anusha", "Siri", "Tejaswini", "Vasavi", "Rohini"],
    sampleByLang: "Godavari teerana udayapu velugulo, prathi alaki oka madhuramaina katha vinipistundi.",
  },
  {
    language: "Bengali",
    accent: "Shantiniketan & Kolkata",
    city: "Kolkata",
    maleNames: ["Anirban", "Subhajit", "Ritwik", "Sourav", "Debashis", "Abhik", "Arnab", "Dipankar", "Kaushik", "Niladri", "Partha", "Sayan"],
    femaleNames: ["Sohini", "Ananya", "Maitreyi", "Nandita", "Poulomi", "Rupsa", "Sraboni", "Tannistha", "Urmila", "Baisakhi", "Chandrima", "Ishita"],
    sampleByLang: "Shondhyar aalo jokhon Hooghly nodir jole bheshe othe, tokhon shohortar shob shobdo theme jaay.",
  },
  {
    language: "Marathi",
    accent: "Pune Literary",
    city: "Pune",
    maleNames: ["Chinmay", "Amey", "Prasad", "Mandar", "Ashutosh", "Shrikant", "Suhrud", "Nachiket", "Sagar", "Pushkar", "Ninad", "Kedar"],
    femaleNames: ["Gauri", "Mugdha", "Prajakta", "Sayali", "Vaidehi", "Madhura", "Asavari", "Manasi", "Kalyani", "Sonali", "Shalmali", "Ketaki"],
    sampleByLang: "Paus padlyavar Sahyadritlya maticha sugandha manala ek veglich shanti deun jaato.",
  },
  {
    language: "Gujarati",
    accent: "Ahmedabad & Surat",
    city: "Ahmedabad",
    maleNames: ["Dhruv", "Parth", "Jigar", "Krunal", "Malhar", "Nisarg", "Pratik", "Ruchit", "Smit", "Tushar", "Urjit", "Yagnik"],
    femaleNames: ["Bhumi", "Dhwani", "Foram", "Hetal", "Janki", "Kinjal", "Maitri", "Nidhi", "Payal", "Riddhi", "Sonal", "Zalak"],
    sampleByLang: "Sabarmati na kinare sanje jyare diwa pragtay chhe, tyare akha shaher ma ek shant utsav chhavai jaay chhe.",
  },
  {
    language: "Kannada",
    accent: "Mysuru Warm",
    city: "Mysuru",
    maleNames: ["Abhishek", "Bharath", "Chandan", "Deepak", "Girish", "Jagadish", "Kiran", "Lokesh", "Manjunath", "Naveen", "Prajwal", "Santhosh"],
    femaleNames: ["Asha", "Deepa", "Kavitha", "Latha", "Madhu", "Nethra", "Pavani", "Rachana", "Sahana", "Shwetha", "Sowmya", "Vandana"],
    sampleByLang: "Belagina manjina naduve Chamundi bettada mele suryodaya noduvude ondu adbhuta anubhava.",
  },
  {
    language: "Malayalam",
    accent: "Kochi Coastal",
    city: "Kochi",
    maleNames: ["Adarsh", "Akhil", "Arjun", "Bipin", "Deepu", "Gokul", "Hari", "Jithin", "Manu", "Nikhil", "Pranav", "Sreejith"],
    femaleNames: ["Anju", "Athira", "Devika", "Gopika", "Lekshmi", "Meenakshi", "Nayana", "Parvathy", "Reshma", "Sreelakshmi", "Veena", "Arya"],
    sampleByLang: "Mazhakkalathu kayalinte theerathu irikkumbol, kaattinu polum oru pazhaya paattinte thalam undakum.",
  },
  {
    language: "Punjabi",
    accent: "Chandigarh & Doaba",
    city: "Chandigarh",
    maleNames: ["Gurpreet", "Jaspreet", "Manpreet", "Navjot", "Rajbir", "Sukhwinder", "Tarsem", "Yuvraj", "Amrit", "Bikram", "Diljit", "Hardeep"],
    femaleNames: ["Simranjit", "Amanpreet", "Gagan", "Harleen", "Jasleen", "Kiranpreet", "Maninder", "Navneet", "Parneet", "Rajwinder", "Sukhmani", "Taran"],
    sampleByLang: "Sarson de khetaan vichon aaundi thandi hawa har musafir nu apne ghar di yaad dila dindi ae.",
  },
  {
    language: "Urdu",
    accent: "Dakhani & Delhi",
    city: "Lucknow",
    maleNames: ["Farhan", "Zain", "Ayaan", "Danish", "Faisal", "Imran", "Junaid", "Kamran", "Nadeem", "Rehan", "Salman", "Tariq"],
    femaleNames: ["Zoya", "Alina", "Bushra", "Farah", "Hina", "Iram", "Mahira", "Nadia", "Sadia", "Sana", "Tehzeeb", "Yasmin"],
    sampleByLang: "Chaandni raat mein jab khamoshi bolti hai, toh har lafz dil ke sabse kareeb utar aata hai.",
  },
  {
    language: "Odia",
    accent: "Cuttack & Puri",
    city: "Bhubaneswar",
    maleNames: ["Subham", "Biswajit", "Debasis", "Gyana", "Jagannath", "Lipsit", "Manas", "Pradyumna", "Rakesh", "Satyajit", "Soumya", "Tapan"],
    femaleNames: ["Subhashree", "Ankita", "Barsha", "Ipsita", "Jharana", "Lopamudra", "Madhusmita", "Niharika", "Pragyan", "Rashmita", "Sasmita", "Swagatika"],
    sampleByLang: "Sakala pahantiya re samudra kulara paban mana ku ek apurba shanti dei jae.",
  },
  {
    language: "Assamese",
    accent: "Guwahati Valley",
    city: "Guwahati",
    maleNames: ["Ankur", "Bhaskar", "Chandan", "Dipak", "Gautam", "Hiren", "Jitu", "Kalyan", "Manoj", "Nayan", "Parag", "Ranjit"],
    femaleNames: ["Barnali", "Deepali", "Gitika", "Juri", "Kakoli", "Mousumi", "Nandita", "Pallabi", "Rimjhim", "Sangeeta", "Trishna", "Upasana"],
    sampleByLang: "Brahmaputra nodir paarot godhuli belika akash khon sonali rongere bhori pore.",
  },
  {
    language: "Bhojpuri",
    accent: "Varanasi & Patna",
    city: "Varanasi",
    maleNames: ["Akhilesh", "Brijesh", "Chandan", "Dheeraj", "Gopal", "Harishankar", "Mukesh", "Pankaj", "Rajan", "Santosh", "Umesh", "Vinod"],
    femaleNames: ["Archana", "Bindu", "Chanda", "Devi", "Gita", "Kiran", "Manju", "Neelam", "Punam", "Rekha", "Sarita", "Vandana"],
    sampleByLang: "Ganga ghat par sanjh ke aarti ke ghanti sunke man ekdam pavitra ho jala.",
  },
];

const GLOBAL_REGION_SPECS: Array<{
  language: string;
  accent: string;
  city: string;
  maleNames: string[];
  femaleNames: string[];
  sampleByLang: string;
}> = [
  {
    language: "US English",
    accent: "New York Studio",
    city: "New York",
    maleNames: ["Marcus", "Julian", "Ethan", "Caleb", "Nathan", "Owen", "Lucas", "Daniel", "Miles", "Graham", "Trevor", "Victor"],
    femaleNames: ["Clara", "Hannah", "Maya", "Rachel", "Lauren", "Elena", "Natalie", "Audrey", "Sophia", "Chloe", "Grace", "Lydia"],
    sampleByLang: "Late autumn rain tapped against the brownstone glass while the tape reel spun quietly in the corner.",
  },
  {
    language: "US English",
    accent: "California Warm",
    city: "Los Angeles",
    maleNames: ["Liam", "Noah", "Dylan", "Carter", "Logan", "Wyatt", "Cole", "Mason", "Blake", "Hunter", "Grant", "Ryan"],
    femaleNames: ["Savannah", "Madison", "Sierra", "Brooke", "Hailey", "Paige", "Kendall", "Sydney", "Zoe", "Morgan", "Tessa", "Quinn"],
    sampleByLang: "Welcome back to the show. Today we are unpacking how a two-minute voice note turned into a feature film.",
  },
  {
    language: "UK English",
    accent: "London RP & Broadcast",
    city: "London",
    maleNames: ["Arthur", "Oliver", "Sebastian", "Henry", "Edward", "Alistair", "Benedict", "Callum", "Fraser", "Hugh", "Rupert", "Theo"],
    femaleNames: ["Eleanor", "Charlotte", "Imogen", "Beatrice", "Felicity", "Harriet", "Rosalind", "Philippa", "Clara", "Georgina", "Phoebe", "Alice"],
    sampleByLang: "Across the fog-draped arches of Waterloo Bridge, the morning bell struck seven with unmistakable clarity.",
  },
  {
    language: "Australian English",
    accent: "Melbourne Indie",
    city: "Melbourne",
    maleNames: ["Lachlan", "Jack", "Cooper", "Hamish", "Flynn", "Riley", "Callum", "Archer", "Oscar", "Mitchell", "Toby", "Zac"],
    femaleNames: ["Matilda", "Ruby", "Isla", "Sienna", "Poppy", "Willow", "Freya", "Gemma", "Mackenzie", "Tilly", "Evie", "Pippa"],
    sampleByLang: "The coastal highway winds past eucalyptus cliffs where the Pacific swells crash below the morning mist.",
  },
  {
    language: "Spanish",
    accent: "Madrid & Latin Studio",
    city: "Madrid",
    maleNames: ["Mateo", "Santiago", "Alejandro", "Diego", "Gabriel", "Carlos", "Javier", "Lucas", "Andres", "Rafael", "Emilio", "Tomas"],
    femaleNames: ["Lucia", "Sofia", "Valentina", "Camila", "Mariana", "Elena", "Carmen", "Isabel", "Paula", "Daniela", "Alba", "Valeria"],
    sampleByLang: "Cuando cae la tarde sobre los tejados antiguos, cada calle guarda una historia que merece ser contada.",
  },
  {
    language: "French",
    accent: "Parisian Cinema",
    city: "Paris",
    maleNames: ["Louis", "Gabriel", "Raphaël", "Arthur", "Jules", "Théo", "Bastien", "Clément", "Henri", "Maxime", "Olivier", "Romain"],
    femaleNames: ["Camille", "Léa", "Chloé", "Manon", "Juliette", "Claire", "Élodie", "Margaux", "Céline", "Amélie", "Inès", "Solène"],
    sampleByLang: "Sous les lumières douces du soir parisien, le vieux café retrouvait enfin le murmure de ses plus beaux récits.",
  },
  {
    language: "German",
    accent: "Berlin Documentary",
    city: "Berlin",
    maleNames: ["Lukas", "Jonas", "Maximilian", "Felix", "Paul", "Moritz", "Niklas", "Tobias", "Henrik", "Florian", "Stefan", "Bastian"],
    femaleNames: ["Hannah", "Lena", "Katharina", "Laura", "Sophie", "Julia", "Marie", "Annika", "Miriam", "Johanna", "Franziska", "Nora"],
    sampleByLang: "Am frühen Morgen lag ein ruhiger Nebel über dem Fluss, während in der Ferne der erste Zug vorbeifuhr.",
  },
  {
    language: "Japanese",
    accent: "Tokyo Narrative",
    city: "Tokyo",
    maleNames: ["Haruto", "Ren", "Sota", "Kaito", "Yuto", "Takumi", "Kenji", "Daiki", "Riku", "Shinji", "Naoki", "Kazuki"],
    femaleNames: ["Yui", "Hina", "Aoi", "Sakura", "Mio", "Kanon", "Natsuki", "Ayaka", "Haruka", "Rina", "Shiori", "Mayu"],
    sampleByLang: "静かな雨の夜、古い書店の灯りだけが街の角を優しく照らしていました。",
  },
  {
    language: "Korean",
    accent: "Seoul Drama",
    city: "Seoul",
    maleNames: ["Minjun", "Seojun", "Doyun", "Jiwon", "Hyunwoo", "Taehyung", "Junho", "Sanghoon", "Donghyun", "Seungmin", "Jaehyun", "Kyungho"],
    femaleNames: ["Seoyeon", "Jimin", "Haeun", "Suzy", "Yuna", "Jiyeon", "Eunbi", "Minji", "Sora", "Chaewon", "Dayeon", "Nayeon"],
    sampleByLang: "늦은 밤 한강 다리 위로 불어오는 바람 속에서 오래된 기억 하나가 조용히 떠올랐습니다.",
  },
  {
    language: "Arabic",
    accent: "Modern Standard & Gulf",
    city: "Dubai",
    maleNames: ["Omar", "Tariq", "Zayd", "Kareem", "Faisal", "Hassan", "Nasser", "Rami", "Samir", "Walid", "Youssef", "Adel"],
    femaleNames: ["Layla", "Nour", "Amira", "Salma", "Yasmin", "Huda", "Mariam", "Rania", "Dina", "Farida", "Lina", "Reem"],
    sampleByLang: "في هدوء المساء، تتهادى الحكايات القديمة كما يتهادى الضوء على صفحة الماء.",
  },
];

const CATEGORIES: VoiceCategory[] = [
  "Storytelling",
  "Audiobook",
  "Conversational",
  "News & Documentary",
  "Podcast",
  "Meditation",
  "Trailer & Drama",
  "Kids & Bedtime",
];

const CATEGORY_STYLE_PHRASES: Record<VoiceCategory, { female: BaseGeminiVoice[]; male: BaseGeminiVoice[]; delivery: string }> = {
  Storytelling: {
    female: ["Kore", "Zephyr"],
    male: ["Charon", "Fenrir"],
    delivery: "expressive literary storyteller, evocative pauses, warm emotional arc",
  },
  Audiobook: {
    female: ["Kore", "Zephyr"],
    male: ["Charon", "Puck"],
    delivery: "steady long-form audiobook narrator, balanced breath control, clear diction",
  },
  Conversational: {
    female: ["Zephyr", "Kore"],
    male: ["Puck", "Charon"],
    delivery: "natural everyday conversational speaker, relaxed warmth, authentic cadence",
  },
  "News & Documentary": {
    female: ["Kore", "Zephyr"],
    male: ["Puck", "Charon"],
    delivery: "crisp, authoritative documentary anchor, poised articulation, measured pace",
  },
  Podcast: {
    female: ["Zephyr", "Kore"],
    male: ["Puck", "Charon"],
    delivery: "engaging modern podcast host, upbeat conversational rhythm, dynamic inflection",
  },
  Meditation: {
    female: ["Kore", "Zephyr"],
    male: ["Charon", "Kore"],
    delivery: "soothing, unhurried breath-led mindfulness guide, soft tranquil tone",
  },
  "Trailer & Drama": {
    female: ["Kore", "Fenrir"],
    male: ["Fenrir", "Charon"],
    delivery: "dramatic, resonant theatrical voice actor, heightened tension and gravitas",
  },
  "Kids & Bedtime": {
    female: ["Zephyr", "Kore"],
    male: ["Puck", "Charon"],
    delivery: "gentle, playful bedtime fable teller, comforting melodic warmth",
  },
};

const LAST_NAME_POOL_INDIA = [
  "Sharma", "Verma", "Iyer", "Nair", "Patel", "Deshmukh", "Banerjee", "Menon",
  "Joshi", "Rao", "Malhotra", "Srivastava", "Bhattacharya", "Kulkarni", "Chauhan", "Saxena",
];

const LAST_NAME_POOL_GLOBAL = [
  "Bennett", "Mercer", "Vance", "Moreau", "Keller", "Sato", "Park", "Alvarez",
  "Haddad", "Sinclair", "Lindqvist", "Rossi", "Gallagher", "Fletcher", "Navarro", "Whitman",
];

function buildCatalog(): VoiceProfile[] {
  const catalog: VoiceProfile[] = [...FEATURED_VOICES];
  let idx = 1;

  // Generate 176 more Indian voices (total 184 Indian voices)
  for (let r = 0; r < INDIAN_REGION_SPECS.length; r++) {
    const spec = INDIAN_REGION_SPECS[r];
    for (let i = 0; i < 6; i++) {
      const mFirst = spec.maleNames[i % spec.maleNames.length];
      const fFirst = spec.femaleNames[i % spec.femaleNames.length];
      const mLast = LAST_NAME_POOL_INDIA[(r + i * 3) % LAST_NAME_POOL_INDIA.length];
      const fLast = LAST_NAME_POOL_INDIA[(r + i * 5 + 2) % LAST_NAME_POOL_INDIA.length];

      const catM = CATEGORIES[(r + i) % CATEGORIES.length];
      const catF = CATEGORIES[(r + i + 3) % CATEGORIES.length];
      const ageM = (["Young Adult", "Adult", "Mature"] as const)[(r + i) % 3];
      const ageF = (["Young Adult", "Adult", "Mature"] as const)[(r + i + 1) % 3];

      const styleSpecM = CATEGORY_STYLE_PHRASES[catM];
      const styleSpecF = CATEGORY_STYLE_PHRASES[catF];

      catalog.push({
        id: `in-v-${idx++}`,
        name: `${mFirst} ${mLast}`,
        regionGroup: "India",
        language: spec.language,
        accent: spec.accent,
        city: spec.city,
        gender: "Male",
        ageGroup: ageM,
        category: catM,
        baseVoice: styleSpecM.male[(r + i) % styleSpecM.male.length],
        stylePrompt: `${ageM} male ${spec.language} speaker with authentic ${spec.accent} inflection from ${spec.city}; ${styleSpecM.delivery}`,
        bio: `${spec.city}-based ${spec.language} voice talent specializing in ${catM.toLowerCase()} and regional character narration.`,
        sampleText: spec.sampleByLang,
      });

      catalog.push({
        id: `in-v-${idx++}`,
        name: `${fFirst} ${fLast}`,
        regionGroup: "India",
        language: spec.language,
        accent: spec.accent,
        city: spec.city,
        gender: "Female",
        ageGroup: ageF,
        category: catF,
        baseVoice: styleSpecF.female[(r + i) % styleSpecF.female.length],
        stylePrompt: `${ageF} female ${spec.language} speaker with authentic ${spec.accent} inflection from ${spec.city}; ${styleSpecF.delivery}`,
        bio: `${spec.city}-based ${spec.language} voice artist crafted for ${catF.toLowerCase()} with natural Indian cadence.`,
        sampleText: spec.sampleByLang,
      });
    }
  }

  // Generate 240 Global voices across 10 languages/regions (24 each)
  let gIdx = 1;
  for (let r = 0; r < GLOBAL_REGION_SPECS.length; r++) {
    const spec = GLOBAL_REGION_SPECS[r];
    for (let i = 0; i < 12; i++) {
      const mFirst = spec.maleNames[i % spec.maleNames.length];
      const fFirst = spec.femaleNames[i % spec.femaleNames.length];
      const mLast = LAST_NAME_POOL_GLOBAL[(r + i * 2) % LAST_NAME_POOL_GLOBAL.length];
      const fLast = LAST_NAME_POOL_GLOBAL[(r + i * 4 + 1) % LAST_NAME_POOL_GLOBAL.length];

      const catM = CATEGORIES[(r + i) % CATEGORIES.length];
      const catF = CATEGORIES[(r + i + 2) % CATEGORIES.length];
      const ageM = (["Young Adult", "Adult", "Mature"] as const)[(r + i) % 3];
      const ageF = (["Young Adult", "Adult", "Mature"] as const)[(r + i + 2) % 3];

      const styleSpecM = CATEGORY_STYLE_PHRASES[catM];
      const styleSpecF = CATEGORY_STYLE_PHRASES[catF];

      catalog.push({
        id: `gl-v-${gIdx++}`,
        name: `${mFirst} ${mLast}`,
        regionGroup: "Global",
        language: spec.language,
        accent: spec.accent,
        city: spec.city,
        gender: "Male",
        ageGroup: ageM,
        category: catM,
        baseVoice: styleSpecM.male[(r + i) % styleSpecM.male.length],
        stylePrompt: `${ageM} male ${spec.language} speaker with ${spec.accent} accent from ${spec.city}; ${styleSpecM.delivery}`,
        bio: `${spec.city} studio voice tuned for ${catM.toLowerCase()} in ${spec.language}.`,
        sampleText: spec.sampleByLang,
      });

      catalog.push({
        id: `gl-v-${gIdx++}`,
        name: `${fFirst} ${fLast}`,
        regionGroup: "Global",
        language: spec.language,
        accent: spec.accent,
        city: spec.city,
        gender: "Female",
        ageGroup: ageF,
        category: catF,
        baseVoice: styleSpecF.female[(r + i) % styleSpecF.female.length],
        stylePrompt: `${ageF} female ${spec.language} speaker with ${spec.accent} accent from ${spec.city}; ${styleSpecF.delivery}`,
        bio: `${spec.city} studio voice crafted for ${catF.toLowerCase()} in ${spec.language}.`,
        sampleText: spec.sampleByLang,
      });
    }
  }

  return catalog;
}

export const VOICE_CATALOG: VoiceProfile[] = buildCatalog();

export const VOICE_COUNTS = {
  total: VOICE_CATALOG.length,
  india: VOICE_CATALOG.filter((v) => v.regionGroup === "India").length,
  global: VOICE_CATALOG.filter((v) => v.regionGroup === "Global").length,
};

export const STORY_TEMPLATES: StoryTemplate[] = [
  {
    id: "tpl-monsoon-jaipur",
    title: "Lanterns in the Jaipur Monsoon",
    genre: "Modern Drama",
    language: "Hinglish (Hindi + English)",
    tone: "Nostalgic & Cinematic",
    mode: "single",
    prompt: "An old watchmaker in Jaipur repairs one final brass pocket watch during the first monsoon downpour of July, uncovering a forty-year-old letter hidden inside the casing.",
    sampleScript:
      "July ki pehli baarish jab Old Jaipur ki patthar waali galiyon par girti hai, toh har purani deewar se ek bhooli hui khushboo uthti hai. Masterji ne apne chashme ko saaf kiya aur us peetal ki ghadi ko dhoop-batti ke paas rakha. Jab peeche ka dhakkan khula, andar waqt nahi — ek chaalis saal purana kagaz chhupa tha, jisme sirf ek line likhi thi: Agar barish phir aaye, toh chaar baje Hawa Mahal ke neeche milna.",
    recommendedVoiceId: "in-arjun-mumbai",
    coverImage: "/src/assets/images/story_monsoon_cover_1796738431918.jpg",
  },
  {
    id: "tpl-chennai-harbour",
    title: "Letters Across Marina Pier",
    genre: "Literary Fiction",
    language: "Indian English",
    tone: "Warm & Reflective",
    mode: "single",
    prompt: "A marine archivist in Chennai discovers a cassette tape recorded in 1994 inside a wooden trunk donated by a retired lighthouse keeper.",
    sampleScript:
      "At five in the morning, before the trawlers cleared the harbour breakwater, Marina Pier belonged entirely to the salt wind and the crows. Inside the teakwood trunk was a single TDK cassette labeled simply in blue fountain pen: For whoever listens next. When Meera pressed play, the hiss of old magnetic tape gave way to waves, a distant harmonium, and a voice that sounded uncannily like her grandfather's.",
    recommendedVoiceId: "in-meera-chennai",
  },
  {
    id: "tpl-mumbai-podcast",
    title: "Late Night Cutting Chai",
    genre: "Podcast Dialogue",
    language: "Hinglish (Hindi + English)",
    tone: "Candid & Conversational",
    mode: "dual",
    prompt: "Two Mumbai friends sitting at a Marine Drive chai tapri at midnight debate whether leaving a corporate job to record independent Indian audio stories is brave or reckless.",
    sampleScript:
      "Aarav: Yaar Ananya, ek baat sach bata... kal subah resign mail bhejte waqt haath kaamp rahe the na? <breath>\nAnanya: <laugh> Bilkul! Teen baar draft save kiya aur do baar delete. |yeah| Par jab Marine Drive pe yeh cutting chai haath mein aayi, laga finally saans li hai.\nAarav: |mhm| Waise bhi, jo kahaniyaan hum studio mein banayenge, woh kisi spreadsheet mein fit hi nahi hoti thin.\nAnanya: Exactly! Chal, aaj raat pehla episode likhte hain.",
    recommendedVoiceId: "in-arjun-mumbai",
    recommendedVoiceBId: "in-ananya-delhi",
  },
  {
    id: "tpl-banaras-folklore",
    title: "The Bell of Dashashwamedh",
    genre: "Mythology & Folklore",
    language: "Hindi (Devanagari / Roman)",
    tone: "Poetic & Resonant",
    mode: "single",
    prompt: "A timeless parable from the ghats of Varanasi about a blind flute player whose music stills the river current for a single twilight.",
    sampleScript:
      "Dashashwamedh ghat par jab shaam ke diye Ganga ki lehron par tairne lagte hain, tab ek budhe bansuri wale ki dhun hawa mein ghul jaati hai. Kehte hain uski aankhon mein roshni nahi thi, par uske suron mein poora Banaras saans leta tha. Us shaam jab mandir ki aakhiri ghanti baji, toh nadi ki tez dhaar bhi ek pal ko ruk kar sunne lagi.",
    recommendedVoiceId: "in-kabir-lucknow",
  },
];
