"use strict";
(()=>{
const rows={
 language:["Language","Idioma","اللغة"],
 "home.nav":["Main navigation","Navegación principal","القائمة الرئيسية"],
 "home.house":["Our story","Nuestra casa","عن فينيتسيا"],
 "home.feedback":["Your feedback","Tu opinión","رأيك"],
 "home.navMenus":["Our menus","Nuestras cartas","قوائم الطعام"],
 "home.kicker":["Coffee · Ice cream · Restaurant","Café · Heladería · Restaurante","مقهى · مثلجات · مطعم"],
 "home.heroLine1":["From the first coffee","Del primer café","من أول فنجان قهوة"],
 "home.heroLine2":["to the last","a la última","إلى آخر"],
 "home.heroEm":["spoonful.","cucharada.","ملعقة."],
 "home.heroIntro":["A sundae to share, a leisurely brunch or simply a good coffee. The moment is yours.","Una copa de helado para compartir, un brunch sin prisas o el placer de un buen café. Tú eliges el momento.","كأس مثلجات تتقاسمه مع أحبابك، أو فطور على مهل، أو متعة قهوة طيبة. اللحظة لك."],
 "home.chooseStore":["Choose my location","Elegir mi local","اختر فرعك"],
 "home.signature":["The sundae","La copa","كأس المثلجات"],
 "home.atTable":["At your table","En tu mesa","على مائدتك"],
 "home.directoryTitle":["The menu at your","La carta de tu","قائمة الطعام في"],
 "home.directoryEm":["Venezia.","Venezia.","فرعك."],
 "home.directoryIntro":["Choose a location to see its menu and prices in Moroccan dirhams.","Elige un local para consultar su carta y sus precios en dírhams marroquíes.","اختر الفرع للاطلاع على قائمته وأسعاره بالدرهم المغربي."],
 "home.maisonTag":["The house of Venezia","La casa Venezia","دار فينيتسيا"],
 "home.houseLine1":["Good reasons","Buenas excusas","أجمل الأسباب"],
 "home.houseLine2":["to get","para","كي"],
 "home.houseEm":["together.","vernos.","نلتقي."],
 "home.houseIntro":["An early breakfast, ice cream to share and coffee worth taking your time over. Make your own Venezia moment.","Un desayuno temprano, helados para compartir y un café sin prisas. Disfruta de tu momento Venezia.","فطور في الصباح الباكر، ومثلجات نتقاسمها، وقهوة نستمتع بها على مهل. لكلّ منا لحظته مع فينيتسيا."],
 "home.seeMenus":["Browse location menus","Ver las cartas de los locales","تصفّح قوائم الفروع"],
 "home.signatureLine":["A Venezia moment for every craving.","Un momento Venezia para cada antojo.","لكل رغبة لحظة مع فينيتسيا."],
 "home.giveFeedback":["Share my feedback","Dejar mi opinión","شاركنا رأيك"],
 "home.skip":["Skip to location selection","Ir a la selección de locales","انتقل إلى اختيار الفرع"],
 "home.cities":["Choose a city","Elige una ciudad","اختر المدينة"],
 "home.viewMenu":["View menu: {store}","Ver la carta: {store}","عرض القائمة: {store}"],
 "city.casablanca":["Casablanca","Casablanca","الدار البيضاء"],"city.aeroports":["Airports","Aeropuertos","المطارات"],
 "city.agadir":["Agadir and Taghazout","Agadir y Taghazout","أكادير وتغازوت"],"city.marrakech":["Marrakech","Marrakech","مراكش"],
 "city.tanger":["Tangier","Tánger","طنجة"],"city.saidia":["Saïdia","Saïdia","السعيدية"],
 "store.maarif":["Maârif","Maârif","المعاريف"],"store.tahiti":["Tahiti","Tahiti","تاهيتي"],"store.morocco-mall":["Morocco Mall","Morocco Mall","موروكو مول"],
 "store.m5-sd":["Mohammed V Airport · Airside","Aeropuerto Mohammed V · Zona de embarque","مطار محمد الخامس · بعد المراقبة"],
 "store.m5-hd":["Mohammed V Airport · Landside","Aeropuerto Mohammed V · Zona pública","مطار محمد الخامس · المنطقة العامة"],
 "store.rabat-sd":["Rabat–Salé Airport · Airside","Aeropuerto Rabat-Salé · Zona de embarque","مطار الرباط سلا · بعد المراقبة"],
 "store.agadir-bay":["Agadir Bay","Agadir Bay","أكادير باي"],"store.agadir-marina":["Agadir Marina","Marina de Agadir","مارينا أكادير"],"store.taghazout":["Taghazout","Taghazout","تغازوت"],
 "store.marrakech":["Menara Mall","Menara Mall","منارة مول"],"store.tanger":["Tangier Marina","Marina de Tánger","مارينا طنجة"],"store.saidia":["Saïdia Marina","Marina de Saïdia","مارينا السعيدية"],
 "label.m5":["Mohammed V","Mohammed V","محمد الخامس"],"label.rabat":["Rabat–Salé","Rabat-Salé","الرباط سلا"],
 "zone.airside":["Airside","Zona de embarque","بعد المراقبة"],"zone.landside":["Landside","Zona pública","المنطقة العامة"],
 "menu.title":["Menu","Carta","القائمة"],"menu.skip":["Skip to the menu","Ir a la carta","انتقل إلى القائمة"],
 "menu.searchLabel":["Search the menu","Buscar en la carta","ابحث في القائمة"],"menu.searchPlaceholder":["Craving something in particular?","¿Te apetece algo en especial?","هل تشتهي شيئًا معينًا؟"],
 "menu.clear":["Clear search","Borrar la búsqueda","مسح البحث"],"menu.store":["Your Venezia location","Tu local Venezia","فرع فينيتسيا"],
 "menu.discover":["Discover","Descubrir","اكتشف"],"menu.explore":["Explore the menu","Explorar la carta","تصفّح القائمة"],
 "menu.welcome0":["Welcome to","Bienvenido a","أهلًا بك في"],"menu.welcome1":["Venezia.","Venezia.","فينيتسيا."],
 "menu.welcomeIntro":["Get comfortable and take your time. Enjoy your Venezia moment.","Ponte a gusto y tómate tu tiempo. Disfruta de tu momento Venezia.","تفضّل بالجلوس وخذ وقتك. لحظتك الجميلة تبدأ هنا."],
 "menu.taste":["The taste of good times","El sabor de los buenos momentos","مذاق اللحظات الجميلة"],
 "menu.byCraving":["To suit your cravings","Según lo que te apetezca","على حسب رغبتك"],
 "menu.exploreCategories":["Explore our menu categories","Explora las secciones de la carta","تصفّح أقسام القائمة"],
 "menu.scroll":["Scroll to explore","Desliza para ver más","مرّر للاطّلاع على المزيد"],
 "menu.byMoment":["For any time of day","Para cada momento","لكل وقت"],"menu.craving":["What are you craving?","¿Qué te apetece?","ماذا تشتهي؟"],
 "menu.suggestions":["Today’s suggestions","Sugerencias del momento","اقتراحاتنا الآن"],
 "menu.categories":["Categories","Categorías","الأقسام"],"menu.price":["Prices in Moroccan dirhams","Precios en dírhams marroquíes","الأسعار بالدرهم المغربي"],
 "menu.loading":["Loading the menu…","Cargando la carta…","جارٍ تحميل القائمة…"],"menu.all":["Full menu","Toda la carta","القائمة كاملة"],"menu.everything":["All","Todo","الكل"],
 "menu.empty":["No results","Sin resultados","لا توجد نتائج"],"menu.emptyHelp":["Try another search or browse the full menu.","Prueba otra búsqueda o consulta toda la carta.","جرّب عبارة أخرى أو تصفّح القائمة كاملة."],
 "menu.allAction":["View full menu","Ver toda la carta","عرض القائمة كاملة"],"menu.photoView":["Photo view","Vista con fotos","عرض الصور"],"menu.compact":["Compact view","Vista compacta","عرض مختصر"],
 "menu.detail":["View details","Ver detalles","عرض التفاصيل"],"menu.count":["{count} items","{count} productos","عدد الأصناف: {count}"],"menu.one":["1 item","1 producto","صنف واحد"],
 "menu.unavailable":["The menu is temporarily unavailable.","La carta no está disponible temporalmente.","القائمة غير متاحة مؤقتًا."],
 "menu.loadError":["Could not load the menu","No se ha podido cargar la carta","تعذّر تحميل القائمة"],
 "menu.loadHelp":["Check your connection and try again.","Comprueba la conexión y vuelve a intentarlo.","تحقّق من الاتصال ثم أعد المحاولة."],
 "menu.retry":["Try again","Volver a intentar","أعد المحاولة"],"menu.chooseStore":["Choose another location","Elegir otro local","اختر فرعًا آخر"],
 "menu.close":["Close","Cerrar","إغلاق"],"menu.backTop":["Back to top","Volver arriba","العودة إلى الأعلى"],
 "menu.wifiHelp":["Scan the QR code to connect.","Escanea el código QR para conectarte.","امسح الرمز للاتصال."],
 "menu.composition":["What’s in it","Composición","المكوّنات"],"menu.ingredients":["Listed ingredients:","Ingredientes indicados:","المكوّنات المذكورة:"],
 "menu.allergenHeading":["Allergens","Alérgenos","مسببات الحساسية"],
 "menu.allergens":["Listed allergens:","Alérgenos indicados:","مسببات الحساسية المذكورة:"],
 "menu.allergensUnknown":["Allergens are not listed. Please check with our team.","No se han indicado los alérgenos. Consulta a nuestro equipo.","مسببات الحساسية غير مذكورة. يرجى سؤال فريقنا للتأكد."],
 "menu.recipeUnknown":["Detailed recipe unavailable.","Receta detallada no disponible.","تفاصيل الوصفة غير متاحة."],
 "menu.privacy":["Anonymous browsing statistics, without a customer identifier or search text.","Estadísticas de consulta sin identificador de cliente ni texto de búsqueda.","إحصاءات تصفح مجمّعة دون معرّف العميل أو نص البحث."],
 "menu.catalogNote":["Names and recipes without a translation are shown in French. Ask our team about allergens.","Los nombres y recetas sin traducción se muestran en francés. Consulta a nuestro equipo sobre alérgenos.","الأسماء والوصفات غير المترجمة معروضة بالفرنسية. اسأل فريقنا عن مسببات الحساسية."],
 "feedback.shortIntro":["A rating is enough. If you’d like, tell us what you enjoyed or what we could improve.","Con una nota basta. Si quieres, cuéntanos qué te gustó o qué podríamos mejorar.","تكفي نقطة تقييم واحدة. وإذا أردت، أخبرنا بما أعجبك أو بما يمكننا تحسينه."],
 "feedback.shortPrivacy":["Your feedback goes to the Venezia team. You can leave your name blank.","Tu opinión llega al equipo Venezia. Puedes dejar tu nombre en blanco.","تصل ملاحظاتك إلى فريق فينيتسيا. يمكنك ترك اسمك فارغًا."],
 "feedback.changeStore":["Change","Cambiar","تغيير"],
 "feedback.addDetails":["Add a few words","Añadir un comentario","إضافة تعليق قصير"],
 "feedback.topicLabel":["What would you like to comment on?","¿Sobre qué quieres opinar?","عن ماذا تريد إبداء رأيك؟"],
 "feedback.topicWelcome":["Welcome","Acogida","الاستقبال"],
 "feedback.topicService":["Service","Servicio","الخدمة"],
 "feedback.topicProducts":["Food & drinks","Comida y bebida","المأكولات والمشروبات"],
 "feedback.topicAtmosphere":["Atmosphere","Ambiente","الأجواء"],
 "feedback.kicker":["Your experience","Tu experiencia","تجربتك"],"feedback.heading0":["Your feedback","Tu opinión","رأيك"],
 "feedback.heading1":["matters.","importa.","يهمّنا."],
 "feedback.lead":["A moment of your time helps us make your next visit even better.","Un momento de tu tiempo nos ayuda a mejorar tu próxima visita.","لحظة من وقتك تساعدنا على تحسين زيارتك المقبلة."],
 "feedback.chooseStore":["Choose a location","Elige un local","اختر الفرع"],
 "feedback.visit":["How was your visit?","¿Cómo fue tu visita?","كيف كانت زيارتك؟"],"feedback.stars":["{n} out of 5","{n} de 5","{n} من 5"],
 "feedback.improve":["Could be better","Puede mejorar","يحتاج إلى تحسين"],"feedback.excellent":["Excellent","Excelente","ممتاز"],
 "feedback.comment":["Your comments","Tu comentario","ملاحظاتك"],"feedback.optional":["(optional)","(opcional)","(اختياري)"],
 "feedback.commentPlaceholder":["Welcome, service, food and drinks, atmosphere…","Acogida, servicio, comida y bebida, ambiente…","الاستقبال، الخدمة، الأطباق والمشروبات، الأجواء…"],
 "feedback.name":["Your name","Tu nombre","اسمك"],"feedback.anonymous":["You can stay anonymous","Puedes dejarlo en blanco","يمكنك المشاركة دون ذكر اسمك"],
 "feedback.privacy":["We share your feedback with the Venezia team. Please don’t include sensitive information.","Compartimos tu opinión con el equipo de Venezia. No incluyas datos sensibles.","نشارك ملاحظاتك مع فريق فينيتسيا. يُرجى عدم إدخال معلومات حساسة."],
 "feedback.send":["Send my feedback","Enviar mi opinión","إرسال رأيي"],"feedback.sending":["Sending…","Enviando…","جارٍ الإرسال…"],
 "feedback.thanks":["Thank you for your feedback.","Gracias por tu opinión.","شكرًا على رأيك."],
 "feedback.received":["Our team has received your feedback.","Nuestro equipo ha recibido tu opinión.","وصلت ملاحظاتك إلى فريقنا."],
 "feedback.failed":["Couldn’t send your feedback. Try again in a moment.","No hemos podido enviar tu opinión. Inténtalo de nuevo en unos instantes.","تعذّر إرسال رأيك. يُرجى المحاولة مجددًا بعد قليل."],
 "feedback.received":["Our team has received your feedback. See you soon at Venezia.","Nuestro equipo ha recibido tu opinión. Hasta pronto en Venezia.","وصلت ملاحظاتك إلى فريقنا. نراك قريبًا في فينيتسيا."],
 "feedback.backToMenu":["Back to the menu","Volver a la carta","العودة إلى القائمة"],
 "feedback.later":["Later","Más tarde","لاحقًا"],"feedback.backHome":["Back to Venezia","Volver a Venezia","العودة إلى فينيتسيا"]
};
Object.assign(rows,{
 "moment.morning.0":["A gentle","Un dulce","صباح"],
 "moment.morning.1":["start.","despertar.","هادئ."],
 "moment.morning.intro":["Coffee, brunch and breakfast for a good start.","Cafés, brunches y desayunos para empezar bien.","قهوة وفطور على مهل لبداية يوم جميلة."],
 "moment.lunch.0":["A delicious","Una pausa","استراحة"],
 "moment.lunch.1":["break.","sabrosa.","لذيذة."],
 "moment.lunch.intro":["Take time to enjoy lunch at Venezia.","Tómate tu tiempo para disfrutar del almuerzo en Venezia.","تمهّل واستمتع بغدائك في فينيتسيا."],
 "moment.afternoon.0":["Something","¿Te apetece","هل تشتهي"],
 "moment.afternoon.1":["sweet?","algo dulce?","شيئًا حلوًا؟"],
 "moment.afternoon.intro":["A sweet moment to share or keep for yourself.","Un momento dulce para compartir o disfrutar a solas.","لحظة حلوة تتقاسمها أو تستمتع بها على طريقتك."],
 "moment.evening.0":["The good","Los buenos","لحظات"],
 "moment.evening.1":["times.","momentos.","جميلة."],
 "moment.evening.intro":["Get together over something delicious.","Reuníos para disfrutar de algo rico.","اجتمعوا حول أطباق ومذاقات لذيذة."],
 "badge.recommended":["Our pick","Nuestra recomendación","اختيارنا"],"badge.new":["New","Nuevo","جديد"],
 "badge.top":["Bestseller","Más vendido","الأكثر طلبًا"],"badge.signature":["Signature","De la casa","من توقيعنا"],
 "feedback.visitThanks":["Thank you for visiting.","Gracias por tu visita.","شكرًا لزيارتك."]
});
const sections={
 "petit-dejeuner":["Breakfast","Desayuno","الفطور"],"menu-midi":["Lunch menu","Menú de mediodía","قائمة الغداء"],
 "snacking":["Snacks","Tentempiés","وجبات خفيفة"],"glaces":["Ice cream","Helados","المثلجات"],"gourmandise":["Desserts","Postres","الحلويات"],
 "boissons-chaudes":["Hot drinks","Bebidas calientes","مشروبات ساخنة"],"boissons-fraiches":["Cold drinks","Bebidas frías","مشروبات باردة"],
 "formules":["Meal deals","Menús combinados","عروض الوجبات"],"accompagnements-and-supplements":["Sides & extras","Acompañamientos y extras","إضافات وأطباق جانبية"]
};
const subtitles={
 "petit-dejeuner":["Breakfast plates, brunch and more","Desayunos, brunch y platos de la mañana","وجبات الفطور وأطباق الصباح"],
 "menu-midi":["Burgers, pizzas, pasta and dishes of the day","Hamburguesas, pizzas, pasta y platos del día","برغر وبيتزا ومعكرونة وأطباق اليوم"],
 "snacking":["Sweet and savoury crêpes to share","Crepes dulces y salados para compartir","كريب حلو ومالح للمشاركة"],
 "glaces":["Signature sundaes, scoops and flavours","Copas de la casa, bolas y sabores","كؤوس مميزة وكرات مثلجات ونكهات"],
 "gourmandise":["Desserts, cakes and sweet treats","Postres, bizcochos y dulces","حلوى وكعك ومعجنات"],
 "boissons-chaudes":["Coffee, tea and hot specialities","Cafés, tés y especialidades calientes","قهوة وشاي ومشروبات ساخنة خاصة"],
 "boissons-fraiches":["Juices, cocktails, milkshakes and iced drinks","Zumos, cócteles, batidos y bebidas con hielo","عصائر وكوكتيلات وميلك شيك ومشروبات مثلجة"],
 "formules":["Lunch combinations","Combinaciones para el almuerzo","وجبات غداء متنوعة"],
 "accompagnements-and-supplements":["Extras to complete your order","Extras para completar tu pedido","إضافات تكمل طلبك"]
};
const terms=[
 ["Brunch","Brunch","Brunch","فطور متأخر"],["Extra","Extras","Extras","إضافات"],["Extras","Extras","Extras","إضافات"],["Formules","Set menus","Menús combinados","وجبات مجمّعة"],["Oeufs & Omelettes","Eggs & omelettes","Huevos y tortillas","بيض وأومليت"],["À la carte","À la carte","A la carta","اختيارات فردية"],["Paniers Pain/Viennoiserie","Bread & pastry baskets","Cestas de pan y bollería","سلال خبز ومعجنات"],["Accompagnements Et Fraicheurs","Sides & fresh bites","Acompañamientos y opciones frescas","أطباق جانبية وخيارات طازجة"],["Burger","Burgers","Hamburguesas","برغر"],["Croque Monsieur","Croque Monsieur","Croque monsieur","كروك مسيو"],["Entrées","Starters","Entrantes","مقبلات"],["Kids","Kids’ menu","Menú infantil","قائمة الأطفال"],["Panini","Panini","Paninis","بانيني"],["Pastas","Pasta","Pasta","معكرونة"],["Pizzas","Pizza","Pizzas","بيتزا"],["Plats du Jour","Dishes of the day","Platos del día","أطباق اليوم"],["Sandwich","Sandwiches","Bocadillos","ساندويتشات"],["Crêpe Salée","Savoury crêpes","Crepes salados","كريب مالح"],["Crêpes Sucré","Sweet crêpes","Crepes dulces","كريب حلو"],["Coupes signature","Signature sundaes","Copas de la casa","كؤوس مثلجات مميزة"],["Crèmes glacées","Ice cream scoops","Bolas de helado","كرات مثلجات"],["Parfums Spéciaux","Special flavours","Sabores especiales","نكهات خاصة"],["Sorbets","Sorbets","Sorbetes","سوربيه"],["Venezia Junior","Venezia Junior","Venezia Junior","فينيتسيا جونيور"],["Entremets individuels","Individual desserts","Postres individuales","حلويات فردية"],["Entremets glacées","Ice cream cakes","Tartas heladas","كعكات مثلجة"],["Glace au kg","Ice cream by the kilo","Helado por kilo","مثلجات بالكيلوغرام"],["Desserts","Desserts","Postres","حلويات"],["Moelleux","Soft cakes","Bizcochos tiernos","كعك طري"],["Tarte","Tarts","Tartas","تارت"],["Pâtisseries","Pastries","Pastelería","معجنات وحلويات"],["Gateaux et Entremets","Cakes & desserts","Tartas y postres","كعكات وحلويات"],["Cafe","Coffee","Café","قهوة"],["Lait","Milk","Leche","حليب"],["Spécialités","Specialities","Especialidades","اختيارات خاصة"],["The","Tea","Té","شاي"],["Café Glacé","Iced coffee","Café con hielo","قهوة مثلجة"],["Cocktail","Cocktails","Cócteles","كوكتيلات"],["Eau","Water","Agua","ماء"],["Jus frais","Fresh juices","Zumos frescos","عصائر طازجة"],["Milkshake","Milkshakes","Batidos","ميلك شيك"],["Soda","Soft drinks","Refrescos","مشروبات غازية"],["Combo midi","Lunch combo","Combo de mediodía","وجبة غداء"],["Offre Gourmande","Sweet deal","Oferta golosa","عرض الحلويات"],["Combo Petit Déjeuner","Breakfast combo","Combo de desayuno","وجبة فطور"],["Combo Snacking","Snack combo","Combo de tentempiés","وجبة خفيفة"],["Supplements (In Dish)","Add-ons","Extras en el plato","إضافات للطبق"]
];
Object.assign(rows,Object.fromEntries(Object.entries(sections).map(([k,v])=>["section."+k,v])),Object.fromEntries(Object.entries(subtitles).map(([k,v])=>["subtitle."+k,v])));
const languageIndex={fr:-1,en:0,es:1,ar:2},valid=l=>Object.hasOwn(languageIndex,l);
const requested=new URLSearchParams(location.search).get("lang");
let saved;try{saved=localStorage.getItem("venezia-language")}catch{}
const lang=valid(requested)?requested:valid(saved)?saved:"fr",idx=languageIndex[lang];
if(valid(requested))try{localStorage.setItem("venezia-language",lang)}catch{}
const fill=(value,args)=>String(value).replace(/\{(\w+)\}/g,(m,k)=>String(args?.[k]??m));
const t=(key,fallback="",args)=>fill(rows[key]?.[idx]??fallback,args);
const url=(href,language=lang)=>{const u=new URL(href,location.href);if(u.origin!==location.origin)return href;if(language==="fr")u.searchParams.delete("lang");else u.searchParams.set("lang",language);return u.pathname+u.search+u.hash};
const termByTitle=new Map(terms.map(([title,...translations])=>[title,translations]));
function apply(){
 document.documentElement.lang=lang==="fr"?"fr-MA":lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";
 if(idx!==-1){
  for(const [selector,attr] of [["i18n",null],["i18n-label","aria-label"],["i18n-placeholder","placeholder"]]){
   document.querySelectorAll("[data-"+selector+"]").forEach(n=>{const v=t(n.getAttribute("data-"+selector));if(!v)return;
    if(attr)n.setAttribute(attr,v);else{const text=[...n.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());if(text)text.textContent=v;else n.prepend(document.createTextNode(v))}
   });
  }
  document.querySelectorAll("[data-rating-label]").forEach(n=>n.textContent=fill(({en:"{n} out of 5",es:"{n} de 5",ar:"{n} من 5"})[lang],{n:n.dataset.ratingLabel}));
  document.querySelectorAll("[data-store-link]").forEach(a=>a.setAttribute("aria-label",t("home.viewMenu","",{store:t("store."+a.dataset.storeLink,a.textContent.trim())})));
  for(const a of document.querySelectorAll("a[href^='/']:not([href^='//'])"))a.setAttribute("href",url(a.getAttribute("href")));
  const note=document.getElementById("translation-note");if(note)note.hidden=false;
 }
 document.querySelectorAll("[data-venezia-language]").forEach(n=>{n.value=lang;n.addEventListener("change",()=>{if(!valid(n.value))return;try{localStorage.setItem("venezia-language",n.value)}catch{}location.assign(url(location.href,n.value))},{once:true})});
}
window.VeneziaI18n={lang,t,url,section:(id,f)=>t("section."+id,f),category:(_id,f)=>termByTitle.get(f)?.[idx]??f};
apply();
})();
