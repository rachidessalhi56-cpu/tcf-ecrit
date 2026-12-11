/* Dispositions de clavier et niveaux d'entraînement.
   Chaque touche : [code physique, normal, Maj, AltGr]. */

window.LAYOUTS = {
  azerty: {
    nom: { fr: "AZERTY français", ar: "AZERTY الفرنسي" },
    dead: ["^", "¨"],
    rows: [
      [["Backquote","²","",""],["Digit1","&","1",""],["Digit2","é","2","~"],["Digit3","\"","3","#"],["Digit4","'","4","{"],["Digit5","(","5","["],["Digit6","-","6","|"],["Digit7","è","7","`"],["Digit8","_","8","\\"],["Digit9","ç","9","^"],["Digit0","à","0","@"],["Minus",")","°","]"],["Equal","=","+","}"]],
      [["KeyQ","a","A",""],["KeyW","z","Z",""],["KeyE","e","E","€"],["KeyR","r","R",""],["KeyT","t","T",""],["KeyY","y","Y",""],["KeyU","u","U",""],["KeyI","i","I",""],["KeyO","o","O",""],["KeyP","p","P",""],["BracketLeft","^","¨",""],["BracketRight","$","£","¤"]],
      [["KeyA","q","Q",""],["KeyS","s","S",""],["KeyD","d","D",""],["KeyF","f","F",""],["KeyG","g","G",""],["KeyH","h","H",""],["KeyJ","j","J",""],["KeyK","k","K",""],["KeyL","l","L",""],["Semicolon","m","M",""],["Quote","ù","%",""],["Backslash","*","µ",""]],
      [["IntlBackslash","<",">",""],["KeyZ","w","W",""],["KeyX","x","X",""],["KeyC","c","C",""],["KeyV","v","V",""],["KeyB","b","B",""],["KeyN","n","N",""],["KeyM",",","?",""],["Comma",";",".",""],["Period",":","/",""],["Slash","!","§",""]]
    ],
    astuces: { fr: ["ê, â, î, ô, û : appuyez sur ^ puis sur la voyelle.", "ë, ï : Maj + ^ (¨) puis la voyelle.", "Le point « . » et les chiffres demandent la touche Maj.", "Majuscules accentuées (É, À) : Verr. Maj ne suffit pas, utilisez la barre d'accents à l'écran."],
               ar: ["ê, â, î, ô, û: ضغط على ^ ومن بعد على الحرف.", "ë, ï: Maj + ^ ومن بعد الحرف.", "النقطة والأرقام كيحتاجو Maj.", "الحروف الكبيرة بالعلامة (É, À): استعمل شريط العلامات فالشاشة."] }
  },
  csa: {
    nom: { fr: "Canadien multilingue (CSA)", ar: "الكندي الفرنسي (CSA)" },
    dead: ["^", "¨", "`"],
    rows: [
      [["Backquote","/","\\","|"],["Digit1","1","!",""],["Digit2","2","@",""],["Digit3","3","#",""],["Digit4","4","$",""],["Digit5","5","%",""],["Digit6","6","?",""],["Digit7","7","&","{"],["Digit8","8","*","}"],["Digit9","9","(","["],["Digit0","0",")","]"],["Minus","-","_",""],["Equal","=","+","¬"]],
      [["KeyQ","q","Q",""],["KeyW","w","W",""],["KeyE","e","E","€"],["KeyR","r","R",""],["KeyT","t","T",""],["KeyY","y","Y",""],["KeyU","u","U",""],["KeyI","i","I",""],["KeyO","o","O",""],["KeyP","p","P",""],["BracketLeft","^","¨","`"],["BracketRight","ç","Ç","~"]],
      [["KeyA","a","A",""],["KeyS","s","S",""],["KeyD","d","D",""],["KeyF","f","F",""],["KeyG","g","G",""],["KeyH","h","H",""],["KeyJ","j","J",""],["KeyK","k","K",""],["KeyL","l","L",""],["Semicolon",";",":","°"],["Quote","è","È",""],["Backslash","à","À",""]],
      [["IntlBackslash","ù","Ù",""],["KeyZ","z","Z",""],["KeyX","x","X",""],["KeyC","c","C",""],["KeyV","v","V",""],["KeyB","b","B",""],["KeyN","n","N",""],["KeyM","m","M",""],["Comma",",","'","<"],["Period",".","\"",">"],["Slash","é","É",""]]
    ],
    astuces: { fr: ["é, è, à, ç, ù ont leur propre touche.", "L'apostrophe ' : Maj + virgule.", "Le point d'interrogation ? : Maj + 6.", "ê, â, î, ô, û : ^ puis la voyelle."],
               ar: ["é, è, à, ç, ù عندهم أزرار خاصة.", "الفاصلة العليا ': Maj + الفاصلة.", "علامة الاستفهام ?: Maj + 6.", "ê, â, î, ô, û: ^ ومن بعد الحرف."] }
  },
  qwerty: {
    nom: { fr: "QWERTY (États-Unis international)", ar: "QWERTY (الأمريكي الدولي)" },
    dead: ["`", "~", "^", "'", "\""],
    rows: [
      [["Backquote","`","~",""],["Digit1","1","!",""],["Digit2","2","@",""],["Digit3","3","#",""],["Digit4","4","$",""],["Digit5","5","%",""],["Digit6","6","^",""],["Digit7","7","&",""],["Digit8","8","*",""],["Digit9","9","(",""],["Digit0","0",")",""],["Minus","-","_",""],["Equal","=","+",""]],
      [["KeyQ","q","Q",""],["KeyW","w","W",""],["KeyE","e","E",""],["KeyR","r","R",""],["KeyT","t","T",""],["KeyY","y","Y",""],["KeyU","u","U",""],["KeyI","i","I",""],["KeyO","o","O",""],["KeyP","p","P",""],["BracketLeft","[","{",""],["BracketRight","]","}",""]],
      [["KeyA","a","A",""],["KeyS","s","S",""],["KeyD","d","D",""],["KeyF","f","F",""],["KeyG","g","G",""],["KeyH","h","H",""],["KeyJ","j","J",""],["KeyK","k","K",""],["KeyL","l","L",""],["Semicolon",";",":",""],["Quote","'","\"",""],["Backslash","\\","|",""]],
      [["KeyZ","z","Z",""],["KeyX","x","X",""],["KeyC","c","C",""],["KeyV","v","V",""],["KeyB","b","B",""],["KeyN","n","N",""],["KeyM","m","M",""],["Comma",",","<",""],["Period",".",">",""],["Slash","/","?",""]]
    ],
    astuces: { fr: ["Windows : ajoutez la disposition « États-Unis international » (Paramètres › Heure et langue › Langue › Clavier).", "Avec cette disposition : ' puis e = é, ` puis e = è, ^ puis e = ê, ' puis c = ç.", "Pour une apostrophe seule : ' puis Espace.", "Mac : Option + e puis e = é, Option + ` puis e = è, Option + i puis e = ê, Option + c = ç.", "Sans configuration : codes Alt (Alt + 0233 = é, Alt + 0232 = è, Alt + 0224 = à, Alt + 0231 = ç)."],
               ar: ["ويندوز: زيد الكلافيي « États-Unis international » من الإعدادات (اللغة › لوحة المفاتيح).", "بهاد الكلافيي: ' ومن بعد e = é، ` ومن بعد e = è، ^ ومن بعد e = ê، ' ومن بعد c = ç.", "باش تكتب ' بوحدها: ' ومن بعد المسافة.", "ماك: Option + e ومن بعد e = é، Option + ` ومن بعد e = è، Option + c = ç.", "بلا إعداد: أكواد Alt (Alt + 0233 = é، Alt + 0232 = è، Alt + 0224 = à، Alt + 0231 = ç)."] }
  }
};

/* Combinaisons des touches mortes */
window.COMPOSE = {
  "^": { a: "â", e: "ê", i: "î", o: "ô", u: "û", A: "Â", E: "Ê", I: "Î", O: "Ô", U: "Û" },
  "¨": { e: "ë", i: "ï", u: "ü", a: "ä", o: "ö" },
  "\"": { e: "ë", i: "ï", u: "ü", a: "ä", o: "ö" },
  "`": { a: "à", e: "è", u: "ù", A: "À", E: "È", U: "Ù" },
  "'": { e: "é", c: "ç", a: "á", E: "É", C: "Ç" },
  "~": { n: "ñ" }
};

window.MOTS = "le la les un une des et en du de il elle on nous vous ils pour par sur dans avec sans mais ou donc car que qui quoi pas plus tout tous toute bien faire dire aller voir venir pouvoir vouloir savoir prendre mettre partir sortir parler aimer donner trouver penser passer rester temps jour ville maison travail famille enfant ami amis vie monde pays homme femme chose fois aussi encore toujours jamais rien beaucoup peu trop petit grand bon bonne nouveau nouvelle heure semaine mois soir matin midi nuit lettre message bureau voisin quartier rue autobus train voiture argent loyer emploi cours langue texte mot phrase sujet avis raison exemple parfois souvent hier demain".split(" ");

/* Niveaux : type "rang" = généré depuis la disposition ; "mots" = liste de mots ; "texte" = phrases. */
window.NIVEAUX = [
  { id: 1, type: "rang", rangs: [2], cible: 8,
    nom: { fr: "Rangée de repos", ar: "صف الراحة" },
    but: { fr: "Placez vos index sur F et J (les petites bosses). Tapez sans regarder vos doigts.", ar: "حط السبابة على F و J (فيهم نتوء صغير). كتب بلا ما تشوف صوابعك." } },
  { id: 2, type: "rang", rangs: [1, 2], cible: 10, mots: true,
    nom: { fr: "Rangée du haut", ar: "الصف الفوقاني" },
    but: { fr: "Montez vers la rangée du haut puis revenez toujours à la rangée de repos.", ar: "طلع للصف الفوقاني ورجع ديما لصف الراحة." } },
  { id: 3, type: "rang", rangs: [1, 2, 3], cible: 12, mots: true,
    nom: { fr: "Toutes les lettres", ar: "جميع الحروف" },
    but: { fr: "Des mots français courants, sans accents. Gardez un rythme régulier.", ar: "كلمات فرنسية شائعة بلا علامات. حافظ على إيقاع منتظم." } },
  { id: 4, type: "mots", cible: 10,
    nom: { fr: "Accents : é è à ç ù", ar: "العلامات: é è à ç ù" },
    liste: "été très déjà ça où père mère élève voilà français reçu première café télé après problème à leçon où déçu là école réponse préféré".split(" "),
    but: { fr: "Les accents les plus fréquents en français. Repérez leur touche sur votre clavier.", ar: "أكثر العلامات استعمالا فالفرنسية. عرف فين كاين الزر ديالها." } },
  { id: 5, type: "mots", cible: 10,
    nom: { fr: "Accent circonflexe et tréma", ar: "العلامة ^ و ¨" },
    liste: "être tête fête âge île hôtel sûr bientôt forêt coût même côté naïf noël maïs plaît connaître fenêtre tôt hôpital".split(" "),
    but: { fr: "La touche ^ est une touche morte : on l'appuie, puis on tape la voyelle.", ar: "الزر ^ ما كيكتب والو بوحدو: كتضغط عليه ومن بعد على الحرف." } },
  { id: 6, type: "texte", cible: 14,
    nom: { fr: "Apostrophes et mots fréquents", ar: "الفاصلة العليا والكلمات الشائعة" },
    textes: ["c'est j'ai qu'il l'école aujourd'hui d'abord jusqu'à n'est s'il quelqu'un l'emploi d'accord",
             "je n'ai pas l'heure, c'est l'hiver, qu'est-ce que c'est, il s'agit d'un message, j'espère que tu vas bien",
             "l'appartement d'un ami, l'autobus de l'aube, jusqu'à l'arrêt, qu'elle s'en aille, d'ici là"],
    but: { fr: "L'apostrophe revient sans arrêt à l'écrit. Elle doit devenir automatique.", ar: "الفاصلة العليا كتجي بزاف فالكتابة. خاصها تولي أوتوماتيكية." } },
  { id: 7, type: "texte", cible: 16,
    nom: { fr: "Phrases de message (tâche 1)", ar: "جمل رسالة (المهمة 1)" },
    textes: ["Bonjour Sophie, merci pour ton invitation. Je ne pourrai pas venir samedi, car je travaille. On se voit la semaine prochaine ?",
             "Madame, Monsieur, je vous écris pour demander un changement d'horaire. Pourriez-vous me répondre rapidement ? Merci d'avance.",
             "Salut Karim, je viens de m'installer à Montréal. Mon appartement est petit, mais il est très lumineux. Viens me voir bientôt !"],
    but: { fr: "Majuscules, virgules, points d'interrogation : comme le jour de l'examen.", ar: "الحروف الكبيرة والفواصل وعلامات الاستفهام: بحال نهار الامتحان." } },
  { id: 8, type: "texte", cible: 18,
    nom: { fr: "Argumentation (tâche 3)", ar: "الحجاج (المهمة 3)" },
    textes: ["D'abord, le télétravail permet de gagner du temps. Ensuite, il réduit le stress. Cependant, il peut isoler les employés.",
             "Selon moi, cette mesure est utile. En effet, elle protège les enfants. Néanmoins, il faudrait aussi informer les parents.",
             "Certains pensent que les réseaux sociaux isolent les jeunes, alors que d'autres estiment qu'ils les rapprochent."],
    but: { fr: "Les connecteurs que vous utiliserez dans la tâche 3. Tapez-les jusqu'à les connaître par cœur.", ar: "أدوات الربط اللي غادي تستعمل فالمهمة 3. كتبهم حتى تحفظهم." } },
  { id: 9, type: "texte", cible: 22,
    nom: { fr: "Épreuve finale : paragraphe complet", ar: "الاختبار النهائي: فقرة كاملة" },
    textes: ["Je suis arrivé au Canada il y a deux ans. Les premiers mois ont été difficiles, car je ne connaissais personne et l'hiver était très froid. Pourtant, grâce à mes collègues et à mes voisins, je me suis vite adapté. Aujourd'hui, je me sens chez moi à Montréal.",
             "Pour ma part, je pense que les transports en commun devraient être moins chers. En effet, beaucoup de familles n'ont pas les moyens d'acheter une voiture. Cependant, la gratuité totale coûterait trop cher à la ville. Il faudrait donc trouver une solution intermédiaire."],
    but: { fr: "Un vrai paragraphe d'examen. À 22 mots par minute, vous écrivez 180 mots en moins de 10 minutes.", ar: "فقرة حقيقية بحال الامتحان. بسرعة 22 كلمة فالدقيقة، كتكتب 180 كلمة فأقل من 10 دقايق." } }
];
