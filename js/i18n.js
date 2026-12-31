// All words in the app, in the same 16 languages as sacredpoly.com.
// Each language has six groups in the same order as IDS. A missing entry falls back to English.

const EZI18n = (() => {
  const IDS = {
    c: "clear|partly_cloudy|overcast|fog|light_rain|steady_rain|heavy_rain|thunderstorm|hailstorm|snow_flurries|heavy_snow|blizzard|sleet|freezing_rain|black_ice_frost|high_winds|extreme_heat|dust_storm|flash_flood|tornado|hurricane|wildfire|smoke_haze|sunrise|sunset|rainbow|poor_air_quality",
    u: "settings|units|language|flashes|flashesHint|done|changeLoc|useLoc|searchCity|close|yourCities|remove|retry|searchFor|finding|errLoad|errLoc|offline|seeAll|tapClose|back|free|photo|updated|night",
    w: "next24|tenDay|temperature|chance|now|today|hi|lo|feels|wind|gusts|snow|storms|uv|humidity|dew|pressure|visibility|air|moon|lit|daylight|hourly|under10|rising|falling|steady|low|moderate|high|veryHigh|extreme|good|sensitive|unhealthy|veryUnhealthy|hazardous",
    s: "likely|easing|onoff|soon|dry|coldest|windColder|humidWarmer|sameFeel",
    m: "m0|m1|m2|m3|m4|m5|m6|m7",
    p: "savePlace|opensFirst|openFirst|saveHint|noCity",
  };

  const LANGS = [
    ["en", "English", "en-US"], ["es", "Español", "es"], ["pt", "Português (Brasil)", "pt-BR"], ["fr", "Français", "fr"],
    ["de", "Deutsch", "de"], ["ru", "Русский", "ru"], ["ar", "العربية", "ar-u-nu-latn"], ["sw", "Kiswahili", "sw"],
    ["id", "Bahasa Indonesia", "id"], ["ur", "اردو", "ur-u-nu-latn"], ["tr", "Türkçe", "tr"], ["ha", "Hausa", "ha"],
    ["bn", "বাংলা", "bn-u-nu-latn"], ["ms", "Bahasa Melayu", "ms"], ["fil", "Filipino", "fil"], ["th", "ไทย", "th-u-ca-gregory-nu-latn"],
  ];

  const T = {
    en: {
      p: "Save this place|Opens first|Open this place first|Tap the star next to a place to save it here.|No place found. Check the spelling, or add the country.",
      c: "Clear|Partly cloudy|Overcast|Fog|Light rain|Rain|Heavy rain|Thunderstorm|Hail|Snow flurries|Heavy snow|Blizzard|Sleet|Freezing rain|Ice and frost|High winds|Extreme heat|Dust storm|Flash flood|Tornado|Hurricane|Wildfire|Smoke and haze|Sunrise|Sunset|Rainbow|Poor air quality",
      u: "Settings|Units|Language|Lightning flashes|Screen flashes during thunderstorms|Done|Change location|Use my current location|Search city|Close|Your cities|Remove|Try again|Search for a city|Finding you|Couldn't load the weather. Check your internet connection.|Couldn't find your location. Search for a city instead.|No internet. Showing the last forecast.|See all weather|Tap the picture to close|Back|Free|Photo|Updated {t}|night",
      w: "Next 24 hours|10-day forecast|Temperature|Chance of rain or snow|Now|Today|High {v}|Low {v}|Feels like|Wind|Gusts|Snow|Storms|UV index|Humidity|Dew point|Pressure|Visibility|Air quality|Moon|{n}% lit|Daylight|Hour by hour|Under 10% all day|Rising|Falling|Steady|Low|Moderate|High|Very high|Extreme|Good|Unhealthy for sensitive groups|Unhealthy|Very unhealthy|Hazardous",
      s: "{k} likely around {t}.|{k} should ease around {t}.|{k} on and off for the next 24 hours.|{k} could start in about {n} minutes.|Dry for the next 24 hours.|Coldest around {t} at {v}.|Wind makes it feel colder|Humidity makes it feel warmer|Close to the real temperature",
      m: "New moon|Waxing crescent|First quarter|Waxing gibbous|Full moon|Waning gibbous|Last quarter|Waning crescent",
    },
    es: {
      p: "Guardar este lugar|Se abre primero|Abrir este lugar primero|Toca la estrella junto a un lugar para guardarlo aquí.|No se encontró ningún lugar. Revisa la ortografía o añade el país.",
      c: "Despejado|Parcialmente nublado|Nublado|Niebla|Lluvia ligera|Lluvia|Lluvia fuerte|Tormenta eléctrica|Granizo|Nevada ligera|Nevada fuerte|Ventisca|Aguanieve|Lluvia helada|Hielo y escarcha|Vientos fuertes|Calor extremo|Tormenta de polvo|Inundación repentina|Tornado|Huracán|Incendio forestal|Humo y bruma|Amanecer|Atardecer|Arcoíris|Mala calidad del aire",
      u: "Ajustes|Unidades|Idioma|Destellos de relámpagos|La pantalla destella durante las tormentas|Listo|Cambiar ubicación|Usar mi ubicación actual|Buscar ciudad|Cerrar|Tus ciudades|Quitar|Reintentar|Buscar una ciudad|Buscando tu ubicación|No se pudo cargar el tiempo. Revisa tu conexión a internet.|No se encontró tu ubicación. Busca una ciudad.|Sin internet. Se muestra el último pronóstico.|Ver todos los climas|Toca la imagen para cerrar|Volver|Gratis|Foto|Actualizado {t}|noche",
      w: "Próximas 24 horas|Pronóstico de 10 días|Temperatura|Probabilidad de lluvia o nieve|Ahora|Hoy|Máx. {v}|Mín. {v}|Sensación térmica|Viento|Ráfagas|Nieve|Tormentas|Índice UV|Humedad|Punto de rocío|Presión|Visibilidad|Calidad del aire|Luna|{n}% iluminada|Horas de luz|Hora por hora|Menos del 10% todo el día|Subiendo|Bajando|Estable|Bajo|Moderado|Alto|Muy alto|Extremo|Buena|Dañina para grupos sensibles|Dañina|Muy dañina|Peligrosa",
      s: "{k}: probable alrededor de las {t}.|{k}: debería parar alrededor de las {t}.|{k}: a ratos durante las próximas 24 horas.|{k}: podría empezar en unos {n} minutos.|Sin lluvia en las próximas 24 horas.|Mínima de {v} alrededor de las {t}.|El viento hace que se sienta más frío|La humedad hace que se sienta más calor|Similar a la temperatura real",
      m: "Luna nueva|Creciente|Cuarto creciente|Gibosa creciente|Luna llena|Gibosa menguante|Cuarto menguante|Menguante",
    },
    pt: {
      p: "Salvar este lugar|Abre primeiro|Abrir este lugar primeiro|Toque na estrela ao lado de um lugar para salvá-lo aqui.|Nenhum lugar encontrado. Confira a grafia ou acrescente o país.",
      c: "Céu limpo|Parcialmente nublado|Nublado|Neblina|Chuva fraca|Chuva|Chuva forte|Trovoada|Granizo|Neve fraca|Neve forte|Nevasca|Chuva com neve|Chuva congelante|Gelo e geada|Ventos fortes|Calor extremo|Tempestade de poeira|Enchente repentina|Tornado|Furacão|Incêndio florestal|Fumaça e névoa|Nascer do sol|Pôr do sol|Arco-íris|Ar de má qualidade",
      u: "Configurações|Unidades|Idioma|Clarões de relâmpagos|A tela pisca durante trovoadas|Pronto|Mudar local|Usar minha localização atual|Buscar cidade|Fechar|Suas cidades|Remover|Tentar de novo|Buscar uma cidade|Localizando você|Não foi possível carregar o tempo. Verifique sua internet.|Não encontramos sua localização. Busque uma cidade.|Sem internet. Mostrando a última previsão.|Ver todos os climas|Toque na imagem para fechar|Voltar|Grátis|Foto|Atualizado às {t}|noite",
      w: "Próximas 24 horas|Previsão de 10 dias|Temperatura|Chance de chuva ou neve|Agora|Hoje|Máx. {v}|Mín. {v}|Sensação térmica|Vento|Rajadas|Neve|Trovoadas|Índice UV|Umidade|Ponto de orvalho|Pressão|Visibilidade|Qualidade do ar|Lua|{n}% iluminada|Luz do dia|Hora a hora|Menos de 10% o dia todo|Subindo|Caindo|Estável|Baixo|Moderado|Alto|Muito alto|Extremo|Boa|Ruim para grupos sensíveis|Ruim|Muito ruim|Perigosa",
      s: "{k}: provável por volta de {t}.|{k}: deve parar por volta de {t}.|{k}: vai e volta nas próximas 24 horas.|{k}: pode começar em cerca de {n} minutos.|Sem chuva nas próximas 24 horas.|Mínima de {v} por volta de {t}.|O vento faz parecer mais frio|A umidade faz parecer mais quente|Perto da temperatura real",
      m: "Lua nova|Crescente|Quarto crescente|Gibosa crescente|Lua cheia|Gibosa minguante|Quarto minguante|Minguante",
    },
    fr: {
      p: "Enregistrer ce lieu|S'ouvre en premier|Ouvrir ce lieu en premier|Touchez l'étoile à côté d'un lieu pour l'enregistrer ici.|Aucun lieu trouvé. Vérifiez l'orthographe ou ajoutez le pays.",
      c: "Ciel dégagé|Partiellement nuageux|Couvert|Brouillard|Pluie légère|Pluie|Forte pluie|Orage|Grêle|Averses de neige|Fortes chutes de neige|Blizzard|Neige fondue|Pluie verglaçante|Verglas et givre|Vents forts|Chaleur extrême|Tempête de poussière|Crue soudaine|Tornade|Ouragan|Feu de forêt|Fumée et brume|Lever du soleil|Coucher du soleil|Arc-en-ciel|Mauvaise qualité de l'air",
      u: "Réglages|Unités|Langue|Éclairs|L'écran clignote pendant les orages|Terminé|Changer de lieu|Utiliser ma position actuelle|Rechercher une ville|Fermer|Vos villes|Retirer|Réessayer|Rechercher une ville|Recherche de votre position|Impossible de charger la météo. Vérifiez votre connexion internet.|Position introuvable. Recherchez une ville.|Pas d'internet. Dernières prévisions affichées.|Voir toutes les météos|Touchez l'image pour fermer|Retour|Gratuit|Photo|Mis à jour à {t}|nuit",
      w: "Prochaines 24 heures|Prévisions sur 10 jours|Température|Risque de pluie ou de neige|Maint.|Auj.|Max. {v}|Min. {v}|Ressenti|Vent|Rafales|Neige|Orages|Indice UV|Humidité|Point de rosée|Pression|Visibilité|Qualité de l'air|Lune|Éclairée à {n} %|Durée du jour|Heure par heure|Moins de 10 % toute la journée|En hausse|En baisse|Stable|Faible|Modéré|Élevé|Très élevé|Extrême|Bonne|Mauvaise pour les personnes sensibles|Mauvaise|Très mauvaise|Dangereuse",
      s: "{k} : probable vers {t}.|{k} : fin prévue vers {t}.|{k} : par moments pendant 24 heures.|{k} : possible dans environ {n} minutes.|Temps sec pendant 24 heures.|Minimum de {v} vers {t}.|Le vent accentue le froid|L'humidité accentue la chaleur|Proche de la température réelle",
      m: "Nouvelle lune|Premier croissant|Premier quartier|Gibbeuse croissante|Pleine lune|Gibbeuse décroissante|Dernier quartier|Dernier croissant",
    },
    de: {
      p: "Diesen Ort speichern|Öffnet zuerst|Diesen Ort zuerst öffnen|Tippe auf den Stern neben einem Ort, um ihn hier zu speichern.|Kein Ort gefunden. Prüfe die Schreibweise oder ergänze das Land.",
      c: "Klar|Teilweise bewölkt|Bedeckt|Nebel|Leichter Regen|Regen|Starkregen|Gewitter|Hagel|Leichter Schneefall|Starker Schneefall|Schneesturm|Schneeregen|Gefrierender Regen|Eis und Frost|Starker Wind|Extreme Hitze|Staubsturm|Sturzflut|Tornado|Hurrikan|Waldbrand|Rauch und Dunst|Sonnenaufgang|Sonnenuntergang|Regenbogen|Schlechte Luftqualität",
      u: "Einstellungen|Einheiten|Sprache|Blitze|Der Bildschirm blitzt bei Gewitter auf|Fertig|Ort ändern|Meinen Standort verwenden|Stadt suchen|Schließen|Deine Städte|Entfernen|Erneut versuchen|Stadt suchen|Standort wird gesucht|Wetter konnte nicht geladen werden. Prüfe deine Internetverbindung.|Standort nicht gefunden. Suche stattdessen eine Stadt.|Kein Internet. Letzte Vorhersage wird angezeigt.|Alle Wetterlagen ansehen|Zum Schließen auf das Bild tippen|Zurück|Kostenlos|Foto|Aktualisiert {t}|Nacht",
      w: "Nächste 24 Stunden|10-Tage-Vorhersage|Temperatur|Regen- oder Schneewahrscheinlichkeit|Jetzt|Heute|Max. {v}|Min. {v}|Gefühlt|Wind|Böen|Schnee|Gewitter|UV-Index|Luftfeuchte|Taupunkt|Luftdruck|Sichtweite|Luftqualität|Mond|{n} % beleuchtet|Tageslicht|Stunde für Stunde|Ganztägig unter 10 %|Steigend|Fallend|Stabil|Niedrig|Mäßig|Hoch|Sehr hoch|Extrem|Gut|Ungesund für empfindliche Gruppen|Ungesund|Sehr ungesund|Gefährlich",
      s: "{k}: wahrscheinlich gegen {t}.|{k}: lässt gegen {t} nach.|{k}: immer wieder in den nächsten 24 Stunden.|{k}: möglich in etwa {n} Minuten.|Trocken in den nächsten 24 Stunden.|Am kältesten gegen {t} mit {v}.|Durch den Wind fühlt es sich kälter an|Durch die Feuchte fühlt es sich wärmer an|Nahe an der echten Temperatur",
      m: "Neumond|Zunehmende Sichel|Erstes Viertel|Zunehmender Mond|Vollmond|Abnehmender Mond|Letztes Viertel|Abnehmende Sichel",
    },
    ru: {
      p: "Сохранить это место|Открывается первым|Открывать это место первым|Нажмите на звезду рядом с местом, чтобы сохранить его здесь.|Ничего не найдено. Проверьте написание или добавьте страну.",
      c: "Ясно|Переменная облачность|Пасмурно|Туман|Небольшой дождь|Дождь|Сильный дождь|Гроза|Град|Небольшой снег|Сильный снег|Метель|Мокрый снег|Ледяной дождь|Гололёд и иней|Сильный ветер|Сильная жара|Пыльная буря|Внезапный паводок|Торнадо|Ураган|Лесной пожар|Дым и дымка|Восход|Закат|Радуга|Плохое качество воздуха",
      u: "Настройки|Единицы|Язык|Вспышки молний|Экран вспыхивает во время грозы|Готово|Сменить место|Использовать моё местоположение|Поиск города|Закрыть|Ваши города|Удалить|Повторить|Найти город|Ищем вас|Не удалось загрузить погоду. Проверьте интернет.|Не удалось найти вас. Выполните поиск города.|Нет интернета. Показан последний прогноз.|Вся погода|Нажмите на картинку, чтобы закрыть|Назад|Бесплатно|Фото|Обновлено в {t}|ночь",
      w: "Ближайшие 24 часа|Прогноз на 10 дней|Температура|Вероятность дождя или снега|Сейчас|Сегодня|Макс. {v}|Мин. {v}|Ощущается как|Ветер|Порывы|Снег|Грозы|УФ-индекс|Влажность|Точка росы|Давление|Видимость|Качество воздуха|Луна|Освещена на {n}%|Световой день|По часам|Весь день ниже 10%|Растёт|Падает|Стабильно|Низкий|Умеренный|Высокий|Очень высокий|Экстремальный|Хорошее|Вредно для чувствительных групп|Вредно|Очень вредно|Опасно",
      s: "{k}: вероятно около {t}.|{k}: должно закончиться около {t}.|{k}: временами в ближайшие 24 часа.|{k}: может начаться примерно через {n} мин.|Без осадков в ближайшие 24 часа.|Холоднее всего около {t}: {v}.|Из-за ветра кажется холоднее|Из-за влажности кажется теплее|Близко к реальной температуре",
      m: "Новолуние|Растущий серп|Первая четверть|Растущая луна|Полнолуние|Убывающая луна|Последняя четверть|Убывающий серп",
    },
    ar: {
      p: "حفظ هذا المكان|يُفتح أولاً|فتح هذا المكان أولاً|اضغط على النجمة بجانب أي مكان لحفظه هنا.|لم يُعثر على أي مكان. تحقق من الإملاء أو أضف اسم البلد.",
      c: "صافٍ|غائم جزئيًا|غائم|ضباب|مطر خفيف|مطر|مطر غزير|عاصفة رعدية|برَد|ثلوج خفيفة|ثلوج كثيفة|عاصفة ثلجية|مطر ثلجي|مطر متجمد|جليد وصقيع|رياح شديدة|حر شديد|عاصفة ترابية|سيل مفاجئ|إعصار قمعي|إعصار|حريق غابات|دخان وضباب خفيف|شروق الشمس|غروب الشمس|قوس قزح|جودة هواء سيئة",
      u: "الإعدادات|الوحدات|اللغة|ومضات البرق|تومض الشاشة أثناء العواصف الرعدية|تم|تغيير الموقع|استخدام موقعي الحالي|ابحث عن مدينة|إغلاق|مدنك|إزالة|حاول مجددًا|البحث عن مدينة|جارٍ تحديد موقعك|تعذر تحميل الطقس. تحقق من اتصالك بالإنترنت.|تعذر تحديد موقعك. ابحث عن مدينة.|لا يوجد إنترنت. يظهر آخر توقع.|عرض كل أحوال الطقس|اضغط على الصورة للإغلاق|رجوع|مجاني|صورة|آخر تحديث {t}|ليلًا",
      w: "الـ 24 ساعة القادمة|توقعات 10 أيام|درجة الحرارة|احتمال المطر أو الثلج|الآن|اليوم|العظمى {v}|الصغرى {v}|المحسوسة|الرياح|الهبات|الثلج|عواصف رعدية|مؤشر الأشعة فوق البنفسجية|الرطوبة|نقطة الندى|الضغط|الرؤية|جودة الهواء|القمر|مضاء بنسبة {n}%|ضوء النهار|ساعة بساعة|أقل من 10% طوال اليوم|يرتفع|ينخفض|مستقر|منخفض|متوسط|مرتفع|مرتفع جدًا|شديد|جيدة|غير صحية للفئات الحساسة|غير صحية|غير صحية جدًا|خطرة",
      s: "{k}: متوقع حوالي {t}.|{k}: يتوقف حوالي {t}.|{k}: على فترات خلال 24 ساعة.|{k}: قد يبدأ خلال {n} دقيقة تقريبًا.|جاف خلال الـ 24 ساعة القادمة.|الأبرد حوالي {t} عند {v}.|الرياح تزيد الإحساس بالبرد|الرطوبة تزيد الإحساس بالحر|قريبة من الحرارة الفعلية",
      m: "محاق|هلال متزايد|التربيع الأول|أحدب متزايد|بدر|أحدب متناقص|التربيع الأخير|هلال متناقص",
    },
    sw: {
      p: "Hifadhi mahali hapa|Hufunguka kwanza|Fungua mahali hapa kwanza|Gusa nyota kando ya mahali ili kupahifadhi hapa.|Hakuna mahali palipopatikana. Angalia tahajia au ongeza nchi.",
      c: "Anga safi|Mawingu kiasi|Mawingu mengi|Ukungu|Mvua nyepesi|Mvua|Mvua kubwa|Mvua ya radi|Mvua ya mawe|Theluji nyepesi|Theluji nzito|Dhoruba ya theluji|Mvua ya theluji|Mvua ya barafu|Barafu na jalidi|Upepo mkali|Joto kali|Dhoruba ya vumbi|Mafuriko ya ghafla|Kimbunga cha tornado|Kimbunga|Moto wa msituni|Moshi na utusitusi|Macheo|Machweo|Upinde wa mvua|Hewa chafu",
      u: "Mipangilio|Vipimo|Lugha|Mimuliko ya radi|Skrini humweka wakati wa radi|Tayari|Badilisha mahali|Tumia mahali nilipo|Tafuta mji|Funga|Miji yako|Ondoa|Jaribu tena|Tafuta mji|Tunakutafuta|Hali ya hewa haikupakiwa. Angalia intaneti yako.|Hatukupata mahali ulipo. Tafuta mji.|Hakuna intaneti. Tunaonyesha utabiri wa mwisho.|Ona hali zote za hewa|Gusa picha kufunga|Rudi|Bure|Picha|Imesasishwa {t}|usiku",
      w: "Saa 24 zijazo|Utabiri wa siku 10|Halijoto|Uwezekano wa mvua au theluji|Sasa|Leo|Juu {v}|Chini {v}|Inahisi kama|Upepo|Upepo wa ghafla|Theluji|Radi|Kiwango cha UV|Unyevu|Kiwango cha umande|Shinikizo|Mwonekano|Ubora wa hewa|Mwezi|Umeangaza {n}%|Mwanga wa mchana|Saa kwa saa|Chini ya 10% siku nzima|Inapanda|Inashuka|Imetulia|Chini|Wastani|Juu|Juu sana|Kali mno|Nzuri|Mbaya kwa watu nyeti|Mbaya|Mbaya sana|Hatari",
      s: "{k}: huenda karibu {t}.|{k}: itapungua karibu {t}.|{k}: mara kwa mara kwa saa 24 zijazo.|{k}: huenda ikaanza baada ya dakika {n} hivi.|Hakuna mvua kwa saa 24 zijazo.|Baridi zaidi karibu {t}, {v}.|Upepo unafanya ihisi baridi zaidi|Unyevu unafanya ihisi joto zaidi|Karibu na halijoto halisi",
      m: "Mwezi mwandamo|Hilali inayokua|Robo ya kwanza|Mwezi unaokua|Mwezi mpevu|Mwezi unaopungua|Robo ya mwisho|Hilali inayopungua",
    },
    id: {
      p: "Simpan tempat ini|Dibuka pertama|Buka tempat ini lebih dulu|Ketuk bintang di samping tempat untuk menyimpannya di sini.|Tempat tidak ditemukan. Periksa ejaan atau tambahkan negaranya.",
      c: "Cerah|Cerah berawan|Mendung|Kabut|Hujan ringan|Hujan|Hujan lebat|Badai petir|Hujan es|Salju ringan|Salju lebat|Badai salju|Hujan campur salju|Hujan beku|Es dan embun beku|Angin kencang|Panas ekstrem|Badai debu|Banjir bandang|Tornado|Badai topan|Kebakaran hutan|Asap dan kabut asap|Matahari terbit|Matahari terbenam|Pelangi|Kualitas udara buruk",
      u: "Pengaturan|Satuan|Bahasa|Kilatan petir|Layar berkedip saat badai petir|Selesai|Ubah lokasi|Gunakan lokasi saya|Cari kota|Tutup|Kota Anda|Hapus|Coba lagi|Cari kota|Mencari lokasi Anda|Cuaca gagal dimuat. Periksa koneksi internet Anda.|Lokasi tidak ditemukan. Cari kota saja.|Tidak ada internet. Menampilkan prakiraan terakhir.|Lihat semua cuaca|Ketuk gambar untuk menutup|Kembali|Gratis|Foto|Diperbarui {t}|malam",
      w: "24 jam ke depan|Prakiraan 10 hari|Suhu|Peluang hujan atau salju|Kini|Hari ini|Maks. {v}|Min. {v}|Terasa seperti|Angin|Embusan|Salju|Badai petir|Indeks UV|Kelembapan|Titik embun|Tekanan|Jarak pandang|Kualitas udara|Bulan|{n}% terang|Lama siang|Jam demi jam|Di bawah 10% sepanjang hari|Naik|Turun|Stabil|Rendah|Sedang|Tinggi|Sangat tinggi|Ekstrem|Baik|Tidak sehat bagi kelompok sensitif|Tidak sehat|Sangat tidak sehat|Berbahaya",
      s: "{k}: mungkin sekitar pukul {t}.|{k}: mereda sekitar pukul {t}.|{k}: sesekali selama 24 jam ke depan.|{k}: bisa mulai dalam sekitar {n} menit.|Kering selama 24 jam ke depan.|Terdingin sekitar pukul {t}, {v}.|Angin membuatnya terasa lebih dingin|Kelembapan membuatnya terasa lebih panas|Mendekati suhu sebenarnya",
      m: "Bulan baru|Sabit awal|Paruh awal|Cembung awal|Purnama|Cembung akhir|Paruh akhir|Sabit akhir",
    },
    ur: {
      p: "یہ جگہ محفوظ کریں|سب سے پہلے کھلتی ہے|یہ جگہ سب سے پہلے کھولیں|کسی جگہ کو یہاں محفوظ کرنے کے لیے اس کے ساتھ والے ستارے کو دبائیں۔|کوئی جگہ نہیں ملی۔ ہجے چیک کریں یا ملک کا نام شامل کریں۔",
      c: "صاف|جزوی ابر آلود|ابر آلود|دھند|ہلکی بارش|بارش|تیز بارش|گرج چمک|ژالہ باری|ہلکی برف باری|شدید برف باری|برفانی طوفان|برف ملی بارش|جمتی بارش|برف اور پالا|تیز ہوائیں|شدید گرمی|گرد کا طوفان|اچانک سیلاب|بگولا|سمندری طوفان|جنگل کی آگ|دھواں اور کہر|طلوع آفتاب|غروب آفتاب|قوس قزح|خراب ہوا کا معیار",
      u: "ترتیبات|اکائیاں|زبان|بجلی کی چمک|گرج چمک کے دوران اسکرین چمکتی ہے|ہو گیا|مقام بدلیں|میرا موجودہ مقام استعمال کریں|شہر تلاش کریں|بند کریں|آپ کے شہر|ہٹائیں|دوبارہ کوشش کریں|شہر تلاش کریں|آپ کا مقام تلاش ہو رہا ہے|موسم لوڈ نہیں ہو سکا۔ اپنا انٹرنیٹ چیک کریں۔|آپ کا مقام نہیں ملا۔ کوئی شہر تلاش کریں۔|انٹرنیٹ نہیں ہے۔ آخری پیش گوئی دکھائی جا رہی ہے۔|تمام موسم دیکھیں|بند کرنے کے لیے تصویر کو چھوئیں|واپس|مفت|تصویر|تازہ کاری {t}|رات",
      w: "اگلے 24 گھنٹے|10 دن کی پیش گوئی|درجہ حرارت|بارش یا برف کا امکان|ابھی|آج|زیادہ {v}|کم {v}|محسوس|ہوا|جھونکے|برف|گرج چمک|یو وی انڈیکس|نمی|نقطہ شبنم|دباؤ|حد نگاہ|ہوا کا معیار|چاند|{n}% روشن|دن کی روشنی|گھنٹہ بہ گھنٹہ|سارا دن 10% سے کم|بڑھ رہا ہے|گر رہا ہے|مستحکم|کم|معتدل|زیادہ|بہت زیادہ|انتہائی|اچھا|حساس افراد کے لیے مضر|مضر صحت|بہت مضر|خطرناک",
      s: "{k}: تقریباً {t} پر امکان۔|{k}: تقریباً {t} پر رک جائے گی۔|{k}: اگلے 24 گھنٹے وقفے وقفے سے۔|{k}: تقریباً {n} منٹ میں شروع ہو سکتی ہے۔|اگلے 24 گھنٹے خشک۔|سب سے زیادہ سردی تقریباً {t} پر، {v}۔|ہوا سے زیادہ سردی محسوس ہوتی ہے|نمی سے زیادہ گرمی محسوس ہوتی ہے|اصل درجہ حرارت کے قریب",
      m: "نیا چاند|بڑھتا ہلال|پہلی چوتھائی|بڑھتا چاند|پورا چاند|گھٹتا چاند|آخری چوتھائی|گھٹتا ہلال",
    },
    tr: {
      p: "Bu yeri kaydet|İlk açılan|Önce bu yeri aç|Bir yeri buraya kaydetmek için yanındaki yıldıza dokunun.|Yer bulunamadı. Yazımı kontrol edin veya ülkeyi ekleyin.",
      c: "Açık|Parçalı bulutlu|Kapalı|Sis|Hafif yağmur|Yağmur|Şiddetli yağmur|Gök gürültülü fırtına|Dolu|Hafif kar|Yoğun kar|Kar fırtınası|Karla karışık yağmur|Dondurucu yağmur|Buz ve kırağı|Kuvvetli rüzgâr|Aşırı sıcak|Toz fırtınası|Ani sel|Hortum|Kasırga|Orman yangını|Duman ve pus|Gün doğumu|Gün batımı|Gökkuşağı|Kötü hava kalitesi",
      u: "Ayarlar|Birimler|Dil|Şimşek parlamaları|Fırtınada ekran parlar|Tamam|Konumu değiştir|Mevcut konumumu kullan|Şehir ara|Kapat|Şehirleriniz|Kaldır|Tekrar dene|Bir şehir ara|Konumunuz bulunuyor|Hava durumu yüklenemedi. İnternet bağlantınızı kontrol edin.|Konumunuz bulunamadı. Bir şehir arayın.|İnternet yok. Son tahmin gösteriliyor.|Tüm havaları gör|Kapatmak için resme dokunun|Geri|Ücretsiz|Fotoğraf|Güncellendi {t}|gece",
      w: "Önümüzdeki 24 saat|10 günlük tahmin|Sıcaklık|Yağmur veya kar olasılığı|Şimdi|Bugün|En yüksek {v}|En düşük {v}|Hissedilen|Rüzgâr|Hamle|Kar|Fırtına|UV indeksi|Nem|Çiy noktası|Basınç|Görüş|Hava kalitesi|Ay|%{n} aydınlık|Gün ışığı|Saat saat|Tüm gün %10 altında|Yükseliyor|Düşüyor|Sabit|Düşük|Orta|Yüksek|Çok yüksek|Aşırı|İyi|Hassas gruplar için sağlıksız|Sağlıksız|Çok sağlıksız|Tehlikeli",
      s: "{k}: {t} civarında olası.|{k}: {t} civarında diner.|{k}: önümüzdeki 24 saat aralıklı.|{k}: yaklaşık {n} dakika içinde başlayabilir.|Önümüzdeki 24 saat kuru.|En soğuk {t} civarında, {v}.|Rüzgâr daha soğuk hissettiriyor|Nem daha sıcak hissettiriyor|Gerçek sıcaklığa yakın",
      m: "Yeni ay|Büyüyen hilal|İlk dördün|Büyüyen ay|Dolunay|Küçülen ay|Son dördün|Küçülen hilal",
    },
    ha: {
      p: "Ajiye wannan wuri|Yana buɗewa da farko|Buɗe wannan wuri da farko|Taɓa tauraron da ke kusa da wuri don ajiye shi a nan.|Ba a sami wuri ba. Duba rubutun ko ƙara sunan ƙasa.",
      c: "Sarari a washe|Gajimare kaɗan|Gajimare sosai|Hazo|Yayyafi|Ruwan sama|Ruwan sama mai ƙarfi|Guguwar tsawa|Ƙanƙara|Dusar ƙanƙara kaɗan|Dusar ƙanƙara mai yawa|Guguwar dusar ƙanƙara|Ruwa da dusar ƙanƙara|Ruwan sama mai daskarewa|Ƙanƙara da jaura|Iska mai ƙarfi|Zafi mai tsanani|Guguwar ƙura|Ambaliya ta gaggawa|Guguwar tornado|Mahaukaciyar guguwa|Gobarar daji|Hayaƙi da buda|Fitowar rana|Faɗuwar rana|Bakan gizo|Iska marar kyau",
      u: "Saituna|Ma'auni|Harshe|Walƙiya|Allo yana walƙiya lokacin tsawa|An gama|Canza wuri|Yi amfani da wurin da nake|Nemi birni|Rufe|Biranenka|Cire|Sake gwadawa|Nemi birni|Ana neman wurinka|Ba a iya loda yanayi ba. Duba intanet ɗinka.|Ba a gano wurinka ba. Nemi birni.|Babu intanet. Ana nuna hasashe na ƙarshe.|Duba duk yanayi|Taɓa hoton don rufewa|Koma|Kyauta|Hoto|An sabunta {t}|dare",
      w: "Awa 24 masu zuwa|Hasashen kwana 10|Zafin yanayi|Yiwuwar ruwa ko dusar ƙanƙara|Yanzu|Yau|Mafi yawa {v}|Mafi ƙaranci {v}|Ana ji kamar|Iska|Iska ta bazata|Dusar ƙanƙara|Tsawa|Ma'aunin UV|Danshi|Matakin raɓa|Matsin iska|Nisan gani|Ingancin iska|Wata|Haske {n}%|Hasken rana|Awa bayan awa|Ƙasa da 10% duk yini|Yana hawa|Yana sauka|Daidai|Ƙarami|Matsakaici|Babba|Babba sosai|Matuƙa|Mai kyau|Marar kyau ga masu rauni|Marar kyau|Marar kyau sosai|Mai haɗari",
      s: "{k}: mai yiwuwa wajen {t}.|{k}: zai ragu wajen {t}.|{k}: lokaci-lokaci cikin awa 24 masu zuwa.|{k}: zai iya farawa cikin minti {n}.|Babu ruwa cikin awa 24 masu zuwa.|Mafi sanyi wajen {t}, {v}.|Iska tana ƙara jin sanyi|Danshi yana ƙara jin zafi|Kusa da zafin gaske",
      m: "Sabon wata|Jinjirin wata mai girma|Kwatan farko|Wata mai girma|Cikakken wata|Wata mai raguwa|Kwatan ƙarshe|Jinjirin wata mai raguwa",
    },
    bn: {
      p: "এই জায়গাটি সংরক্ষণ করুন|প্রথমে খোলে|এই জায়গাটি প্রথমে খুলুন|এখানে সংরক্ষণ করতে জায়গার পাশের তারায় ট্যাপ করুন।|কোনো জায়গা পাওয়া যায়নি। বানান দেখুন বা দেশের নাম যোগ করুন।",
      c: "পরিষ্কার|আংশিক মেঘলা|মেঘাচ্ছন্ন|কুয়াশা|হালকা বৃষ্টি|বৃষ্টি|ভারী বৃষ্টি|বজ্রঝড়|শিলাবৃষ্টি|হালকা তুষারপাত|ভারী তুষারপাত|তুষারঝড়|তুষারমিশ্রিত বৃষ্টি|হিমায়িত বৃষ্টি|বরফ ও তুহিন|প্রবল বাতাস|চরম গরম|ধুলোঝড়|আকস্মিক বন্যা|টর্নেডো|হারিকেন|দাবানল|ধোঁয়া ও ধোঁয়াশা|সূর্যোদয়|সূর্যাস্ত|রংধনু|খারাপ বায়ুমান",
      u: "সেটিংস|একক|ভাষা|বিদ্যুৎ চমক|বজ্রঝড়ের সময় পর্দা চমকায়|সম্পন্ন|অবস্থান বদলান|আমার বর্তমান অবস্থান ব্যবহার করুন|শহর খুঁজুন|বন্ধ করুন|আপনার শহরগুলো|সরান|আবার চেষ্টা করুন|একটি শহর খুঁজুন|আপনাকে খোঁজা হচ্ছে|আবহাওয়া লোড হয়নি। ইন্টারনেট সংযোগ দেখুন।|আপনার অবস্থান পাওয়া যায়নি। একটি শহর খুঁজুন।|ইন্টারনেট নেই। শেষ পূর্বাভাস দেখানো হচ্ছে।|সব আবহাওয়া দেখুন|বন্ধ করতে ছবিতে চাপুন|ফিরে যান|বিনামূল্যে|ছবি|হালনাগাদ {t}|রাত",
      w: "পরবর্তী ২৪ ঘণ্টা|১০ দিনের পূর্বাভাস|তাপমাত্রা|বৃষ্টি বা তুষারের সম্ভাবনা|এখন|আজ|সর্বোচ্চ {v}|সর্বনিম্ন {v}|অনুভূত|বাতাস|দমকা|তুষার|বজ্রঝড়|ইউভি সূচক|আর্দ্রতা|শিশিরাঙ্ক|চাপ|দৃশ্যমানতা|বায়ুমান|চাঁদ|{n}% আলোকিত|দিনের আলো|ঘণ্টায় ঘণ্টায়|সারাদিন ১০% এর নিচে|বাড়ছে|কমছে|স্থির|কম|মাঝারি|বেশি|খুব বেশি|চরম|ভালো|সংবেদনশীলদের জন্য অস্বাস্থ্যকর|অস্বাস্থ্যকর|খুব অস্বাস্থ্যকর|বিপজ্জনক",
      s: "{k}: প্রায় {t} এ সম্ভাবনা।|{k}: প্রায় {t} এ কমবে।|{k}: আগামী ২৪ ঘণ্টা থেমে থেমে।|{k}: প্রায় {n} মিনিটে শুরু হতে পারে।|আগামী ২৪ ঘণ্টা শুষ্ক।|সবচেয়ে ঠান্ডা প্রায় {t} এ, {v}।|বাতাসে বেশি ঠান্ডা লাগছে|আর্দ্রতায় বেশি গরম লাগছে|আসল তাপমাত্রার কাছাকাছি",
      m: "অমাবস্যা|বাড়ন্ত বাঁকা চাঁদ|প্রথম চতুর্থাংশ|বাড়ন্ত চাঁদ|পূর্ণিমা|ক্ষীয়মাণ চাঁদ|শেষ চতুর্থাংশ|ক্ষীয়মাণ বাঁকা চাঁদ",
    },
    ms: {
      p: "Simpan tempat ini|Dibuka dahulu|Buka tempat ini dahulu|Ketik bintang di sebelah tempat untuk menyimpannya di sini.|Tempat tidak dijumpai. Semak ejaan atau tambah nama negara.",
      c: "Cerah|Separa berawan|Mendung|Kabus|Hujan renyai|Hujan|Hujan lebat|Ribut petir|Hujan batu|Salji ringan|Salji lebat|Ribut salji|Hujan bercampur salji|Hujan beku|Ais dan fros|Angin kencang|Panas melampau|Ribut debu|Banjir kilat|Puting beliung|Taufan|Kebakaran hutan|Asap dan jerebu|Matahari terbit|Matahari terbenam|Pelangi|Kualiti udara buruk",
      u: "Tetapan|Unit|Bahasa|Kilat|Skrin berkelip semasa ribut petir|Selesai|Tukar lokasi|Guna lokasi semasa saya|Cari bandar|Tutup|Bandar anda|Buang|Cuba lagi|Cari bandar|Mencari lokasi anda|Cuaca tidak dapat dimuatkan. Semak sambungan internet anda.|Lokasi tidak ditemui. Cari bandar.|Tiada internet. Menunjukkan ramalan terakhir.|Lihat semua cuaca|Ketik gambar untuk tutup|Kembali|Percuma|Foto|Dikemas kini {t}|malam",
      w: "24 jam akan datang|Ramalan 10 hari|Suhu|Peluang hujan atau salji|Kini|Hari ini|Tinggi {v}|Rendah {v}|Terasa seperti|Angin|Tiupan|Salji|Ribut petir|Indeks UV|Kelembapan|Takat embun|Tekanan|Jarak penglihatan|Kualiti udara|Bulan|{n}% bercahaya|Waktu siang|Jam demi jam|Bawah 10% sepanjang hari|Meningkat|Menurun|Stabil|Rendah|Sederhana|Tinggi|Sangat tinggi|Melampau|Baik|Tidak sihat untuk golongan sensitif|Tidak sihat|Sangat tidak sihat|Berbahaya",
      s: "{k}: mungkin sekitar {t}.|{k}: reda sekitar {t}.|{k}: sekejap-sekejap dalam 24 jam akan datang.|{k}: boleh bermula dalam kira-kira {n} minit.|Kering untuk 24 jam akan datang.|Paling sejuk sekitar {t}, {v}.|Angin membuatkan terasa lebih sejuk|Kelembapan membuatkan terasa lebih panas|Hampir dengan suhu sebenar",
      m: "Anak bulan|Sabit membesar|Suku pertama|Bulan membesar|Bulan penuh|Bulan mengecil|Suku akhir|Sabit mengecil",
    },
    fil: {
      p: "I-save ang lugar na ito|Unang bumubukas|Buksan muna ang lugar na ito|I-tap ang bituin sa tabi ng lugar para i-save ito rito.|Walang nahanap na lugar. Suriin ang baybay o idagdag ang bansa.",
      c: "Maaliwalas|Bahagyang maulap|Makulimlim|Hamog|Mahinang ulan|Ulan|Malakas na ulan|Bagyong may kulog|Ulang yelo|Mahinang niyebe|Malakas na niyebe|Bagyo ng niyebe|Ulang may niyebe|Nagyeyelong ulan|Yelo at nagyelong hamog|Malakas na hangin|Matinding init|Bagyo ng alikabok|Biglaang baha|Buhawi|Bagyo|Sunog sa kagubatan|Usok at ulap|Pagsikat ng araw|Paglubog ng araw|Bahaghari|Masamang kalidad ng hangin",
      u: "Mga setting|Mga yunit|Wika|Kislap ng kidlat|Kumikislap ang screen kapag may kulog|Tapos na|Palitan ang lugar|Gamitin ang lokasyon ko|Maghanap ng lungsod|Isara|Mga lungsod mo|Alisin|Subukan muli|Maghanap ng lungsod|Hinahanap ka|Hindi ma-load ang panahon. Tingnan ang internet mo.|Hindi mahanap ang lokasyon mo. Maghanap ng lungsod.|Walang internet. Ipinapakita ang huling taya.|Tingnan ang lahat ng panahon|Pindutin ang larawan para isara|Bumalik|Libre|Larawan|Na-update {t}|gabi",
      w: "Susunod na 24 oras|Taya sa 10 araw|Temperatura|Tsansa ng ulan o niyebe|Ngayon|Ngayong araw|Taas {v}|Baba {v}|Pakiramdam|Hangin|Bugso|Niyebe|Kulog|UV index|Halumigmig|Dew point|Presyon|Tanaw|Kalidad ng hangin|Buwan|{n}% maliwanag|Liwanag ng araw|Oras-oras|Mababa sa 10% buong araw|Tumataas|Bumababa|Hindi nagbabago|Mababa|Katamtaman|Mataas|Napakataas|Matindi|Mabuti|Masama sa mga sensitibo|Masama|Napakasama|Mapanganib",
      s: "{k}: malamang bandang {t}.|{k}: hihina bandang {t}.|{k}: paputol-putol sa susunod na 24 oras.|{k}: maaaring magsimula sa loob ng {n} minuto.|Walang ulan sa susunod na 24 oras.|Pinakamalamig bandang {t}, {v}.|Mas malamig ang pakiramdam dahil sa hangin|Mas mainit ang pakiramdam dahil sa halumigmig|Malapit sa totoong temperatura",
      m: "Bagong buwan|Papalaking gasuklay|Unang kwarto|Papalaking buwan|Kabilugan ng buwan|Papaliit na buwan|Huling kwarto|Papaliit na gasuklay",
    },
    th: {
      p: "บันทึกสถานที่นี้|เปิดเป็นที่แรก|เปิดสถานที่นี้เป็นที่แรก|แตะดาวข้างสถานที่เพื่อบันทึกไว้ที่นี่|ไม่พบสถานที่ ตรวจสอบตัวสะกดหรือเพิ่มชื่อประเทศ",
      c: "ท้องฟ้าแจ่มใส|มีเมฆบางส่วน|มีเมฆมาก|หมอก|ฝนเล็กน้อย|ฝนตก|ฝนตกหนัก|พายุฝนฟ้าคะนอง|ลูกเห็บ|หิมะเล็กน้อย|หิมะตกหนัก|พายุหิมะ|ฝนปนหิมะ|ฝนเยือกแข็ง|น้ำแข็งและน้ำค้างแข็ง|ลมแรง|ร้อนจัด|พายุฝุ่น|น้ำท่วมฉับพลัน|ทอร์นาโด|เฮอริเคน|ไฟป่า|ควันและหมอกควัน|พระอาทิตย์ขึ้น|พระอาทิตย์ตก|รุ้งกินน้ำ|คุณภาพอากาศแย่",
      u: "ตั้งค่า|หน่วย|ภาษา|แสงฟ้าแลบ|หน้าจอกะพริบระหว่างพายุฝนฟ้าคะนอง|เสร็จ|เปลี่ยนสถานที่|ใช้ตำแหน่งปัจจุบัน|ค้นหาเมือง|ปิด|เมืองของคุณ|ลบ|ลองอีกครั้ง|ค้นหาเมือง|กำลังหาตำแหน่งของคุณ|โหลดสภาพอากาศไม่ได้ ตรวจสอบอินเทอร์เน็ตของคุณ|หาตำแหน่งไม่พบ ลองค้นหาเมือง|ไม่มีอินเทอร์เน็ต แสดงพยากรณ์ล่าสุด|ดูสภาพอากาศทั้งหมด|แตะรูปเพื่อปิด|กลับ|ฟรี|ภาพ|อัปเดต {t}|กลางคืน",
      w: "24 ชั่วโมงข้างหน้า|พยากรณ์ 10 วัน|อุณหภูมิ|โอกาสฝนหรือหิมะ|ตอนนี้|วันนี้|สูงสุด {v}|ต่ำสุด {v}|รู้สึกเหมือน|ลม|ลมกระโชก|หิมะ|พายุ|ดัชนี UV|ความชื้น|จุดน้ำค้าง|ความกดอากาศ|ทัศนวิสัย|คุณภาพอากาศ|ดวงจันทร์|สว่าง {n}%|ช่วงกลางวัน|รายชั่วโมง|ต่ำกว่า 10% ทั้งวัน|เพิ่มขึ้น|ลดลง|คงที่|ต่ำ|ปานกลาง|สูง|สูงมาก|รุนแรง|ดี|มีผลต่อกลุ่มเสี่ยง|มีผลต่อสุขภาพ|มีผลต่อสุขภาพมาก|อันตราย",
      s: "{k}: น่าจะประมาณ {t}|{k}: น่าจะเบาลงประมาณ {t}|{k}: เป็นช่วง ๆ ใน 24 ชั่วโมงข้างหน้า|{k}: อาจเริ่มในอีกประมาณ {n} นาที|ไม่มีฝนใน 24 ชั่วโมงข้างหน้า|หนาวสุดประมาณ {t} ที่ {v}|ลมทำให้รู้สึกหนาวขึ้น|ความชื้นทำให้รู้สึกร้อนขึ้น|ใกล้เคียงอุณหภูมิจริง",
      m: "จันทร์ดับ|ข้างขึ้นเสี้ยว|ขึ้นครึ่งดวง|ข้างขึ้นค่อนดวง|จันทร์เต็มดวง|ข้างแรมค่อนดวง|แรมครึ่งดวง|ข้างแรมเสี้ยว",
    },
  };

  const words = {}, problems = [];
  for (const [code] of LANGS) {
    const out = (words[code] = {});
    for (const g in IDS) {
      const ids = IDS[g].split("|"), vals = (T[code][g] || "").split("|");
      if (ids.length !== vals.length) problems.push(`${code}.${g}: ${vals.length} of ${ids.length}`);
      ids.forEach((id, i) => { if (vals[i]) out[id] = vals[i]; });
    }
  }

  function detect() {
    const saved = localStorage.getItem("ez_lang");
    if (saved && words[saved]) return saved;
    for (const l of navigator.languages || [navigator.language]) {
      const b = String(l || "").toLowerCase().split("-")[0], code = b === "tl" ? "fil" : b;
      if (words[code]) return code;
    }
    return "en";
  }

  let lang = detect();
  const t = (id, vars) => {
    const s = words[lang][id] ?? words.en[id] ?? id;
    return vars ? s.replace(/\{(\w+)\}/g, (all, k) => (k in vars ? vars[k] : all)) : s;
  };

  function apply() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" || lang === "ur" ? "rtl" : "ltr";
    document.querySelectorAll("[data-t]").forEach((n) => { n.textContent = t(n.dataset.t); });
    document.querySelectorAll("[data-label]").forEach((n) => { n.setAttribute("aria-label", t(n.dataset.label)); });
    document.querySelectorAll("[data-ph]").forEach((n) => { n.placeholder = t(n.dataset.ph); });
  }

  return {
    LANGS, t, apply, problems,
    get lang() { return lang; },
    get locale() { return LANGS.find((l) => l[0] === lang)[2]; },
    set(code) { if (words[code]) { lang = code; localStorage.setItem("ez_lang", code); apply(); } },
  };
})();

window.EZI18n = EZI18n;
