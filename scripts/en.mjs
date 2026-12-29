// Собирает английскую страницу из русской: node scripts/en.mjs index.html site/en/index.html
// Если в русской странице появился текст без перевода, сборка остановится и покажет его.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {dirname} from 'node:path';

const T = [
  // --- страница ---
  ['<html lang="ru">', '<html lang="en">'],
  ['<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="../">'],
  ['GOAT: турнир песен', 'GOAT: song tournament'],
  ['Турнир песен из твоей медиатеки Apple Music: один на один, пока не останется лучшая.', 'A song tournament from your Apple Music library: one on one until only the best is left.'],
  ['<a href="en/" data-lang="en" lang="en">English</a>', '<a href="./" data-lang="ru" lang="ru">&#1056;&#1091;&#1089;&#1089;&#1082;&#1080;&#1081;</a>'],
  ["location.href=new URL(a.getAttribute('href'),location.href.split(/[?#]/)[0])", "location.href=new URL(a.getAttribute('href'),document.baseURI)"],
  ['Какая твоя песня лучшая за всё время?', 'What is your greatest song of all time?'],
  ['Открыть мой Apple Music', 'Open my Apple Music'],
  ['Попробовать на демо', 'Try the demo'],
  ['Spotify или список', 'Spotify or a list'],
  ['Нужна подписка Apple Music. Сайт только читает твои песни и ничего в медиатеке не меняет.', 'You need an Apple Music subscription. The site only reads your songs and changes nothing in your library.'],
  ['Свои песни без Apple Music', 'Your songs without Apple Music'],
  ['У меня Spotify', 'I use Spotify'],
  ['Открой <a href="https://www.spotify.com/account/privacy/" target="_blank" rel="noopener">страницу конфиденциальности Spotify</a> и войди.', 'Open the <a href="https://www.spotify.com/account/privacy/" target="_blank" rel="noopener">Spotify privacy page</a> and log in.'],
  ['В разделе загрузки данных отметь только Account data (данные аккаунта) и отправь запрос. Подтверди его в письме.', 'In the download section, tick only Account data and send the request. Confirm it from the email.'],
  ['Через несколько дней придёт письмо со ссылкой на архив. Скачай его.', 'In a few days you’ll get an email with a link to the archive. Download it.'],
  ['Выбери архив здесь, кнопкой «файлы» ниже. Распаковывать не нужно.', 'Choose the archive below. No need to unzip it.'],
  ['На Windows установи программу Spotify: песни из турнира будут открываться в ней. Удобно поставить окна рядом.', 'On Windows, install the Spotify app: songs from the tournament will open in it. Put the two windows side by side.'],
  ['Подходит для iPhone, Android, Windows и Mac.', 'Works on iPhone, Android, Windows and Mac.'],
  ['Apple Music без подписки', 'Apple Music without a subscription'],
  ['На Mac открой в «Музыке» список песен или плейлист.', 'On a Mac, open your song list or a playlist in the Music app.'],
  ['Выдели всё (Cmd+A), скопируй (Cmd+C) и вставь в поле ниже.', 'Select all (Cmd+A), copy (Cmd+C) and paste it into the box below.'],
  ['Остальные плейлисты добавь так же на экране статистики.', 'Add your other playlists the same way on the library screen.'],
  ['С подпиской проще кнопка «Открыть мой Apple Music» наверху.', 'With a subscription, use the “Open my Apple Music” button at the top.'],
  ['Просто впишу песни', 'I’ll just type songs'],
  ['Одна песня на строку: «Исполнитель – Название». Хватит четырёх.', 'One song per line: “Artist – Title”. Four is enough.'],
  ['<b>Список песен</b>', '<b>Song list</b>'],
  ['Исполнитель – Название', 'Artist – Title'],
  ['Загрузить список', 'Load the list'],
  ['<b>или файлы</b>', '<b>or files</b>'],
  ['Искать настоящие обложки', 'Look for real covers'],
  ['Список и результаты остаются в твоём браузере. Чтобы найти обложки, в открытый каталог MusicBrainz отправляются только имена артистов и названия альбомов.', 'Your list and results stay in your browser. To find covers, only artist names and album titles are sent to the open MusicBrainz catalogue.'],
  ['aria-label="Путь песни"', 'aria-label="Song path"'],
  ['На главную', 'Home'],
  // --- числа и слова ---
  ["n+' '+(n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c)", "n+' '+(n==1?a:c)"],
  ["'песня','песни','песен'", "'song','songs','songs'"], ["'матч','матча','матчей'", "'match','matches','matches'"],
  ["'артист','артиста','артистов'", "'artist','artists','artists'"], ["'жанр','жанра','жанров'", "'genre','genres','genres'"],
  ["return m<90?'около '+m+' мин':'около '+(m/60).toFixed(1).replace('.',',').replace(',0','')+' ч'", "return m<90?'about '+m+' min':'about '+(m/60).toFixed(1).replace('.0','')+' h'"],
  // --- демо: столько же слов, чтобы турниры на демо совпадали ---
  ['Инди-рок|Электроника|Хип-хоп|Поп|Джаз|Соул|Метал|Фолк|Эмбиент|Панк', 'Indie rock|Electronic|Hip-hop|Pop|Jazz|Soul|Metal|Folk|Ambient|Punk'],
  ['Отдел|Клуб|Бюро|Оркестр|Архив|Кафедра|Музей|Союз', 'Department of|Club of|Bureau of|Orchestra of|Archive of|Faculty of|Museum of|Union of'],
  ['погоды|тишины|забытых вещей|ночных смен|прогулок|соседей|мелкого шрифта|лифтов', 'Weather|Silence|Lost Things|Night Shifts|Long Walks|Neighbours|Fine Print|Lifts'],
  ['Снег|Поезд|Радио|Письмо|Ключи|Окно|Лампа|Чайник|Море|Пыль|Трамвай|Голос|Шум|Кофе|Лестница|Карта|Танец|Берег|Эхо|Пальто', 'Snow|Train|Radio|Letter|Keys|Lights|Lamp|Kettle|Sea|Dust|Tram|Voice|Noise|Coffee|Stairs|Map|Dance|Shore|Echo|Coat'],
  ['в июле|до утра|без адреса|на крыше|после дождя|для двоих|из прошлого|по средам|под мостом|за углом|на повторе|в темноте|без сахара|у моря|на память', 'in July|Until Morning|Without an Address|on the Roof|After the Rain|for Two|from the Past|on Wednesdays|Under the Bridge|Around the Corner|on Repeat|in the Dark|Without Sugar|by the Sea|to Remember'],
  // --- вход и чтение ---
  ['К моей медиатеке', 'Back to my library'],
  ["Сохранено в этом браузере: ${songsN(my.songs.length)}${from?', '+from:''}. Загружать заново не нужно.", "Saved in this browser: ${songsN(my.songs.length)}${from?', '+from:''}. No need to load it again."],
  ['Не получилось загрузить Apple Music. Проверь интернет и блокировщик рекламы, потом обнови страницу.', 'Couldn’t load Apple Music. Check your internet and ad blocker, then refresh the page.'],
  ['Вход не завершился. Нужен Apple ID с подпиской Apple Music. В приватной вкладке Safari вход не сработает, открой обычную.', 'Sign-in didn’t finish. You need an Apple Account with an Apple Music subscription. It won’t work in a private Safari tab, so open a regular one.'],
  ['Соединяюсь с Apple Music…', 'Connecting to Apple Music…'], ['Сначала войди в Apple Music.', 'Sign in to Apple Music first.'],
  ['of?`Песни: ${n} из ${of}`:\'Читаю песни…\'', 'of?`Songs: ${n} of ${of}`:\'Reading songs…\''],
  ['`Плейлисты: ${++k} из ${pls.length}`', '`Playlists: ${++k} of ${pls.length}`'], ['Ищу обложки и отрывки…', 'Finding covers and previews…'],
  ['Без названия', 'Untitled'], ["name:'Вся медиатека'", "name:'Whole library'"], ['Любимые песни', 'Liked songs'],
  ['Вход в Apple Music устарел. Нажми «К медиатеке» и выбери плейлисты заново.', 'Your Apple Music sign-in has expired. Press “Library” and choose your playlists again.'],
  ['Вход в Apple Music устарел. Выйди и войди ещё раз.', 'Your Apple Music sign-in has expired. Sign out and sign in again.'],
  ['Apple Music не ответила. Попробуй ещё раз.', 'Apple Music didn’t respond. Try again.'],
  ['Apple Music ещё загружается, нажми через пару секунд.', 'Apple Music is still loading. Press again in a couple of seconds.'],
  ['Открываю вход Apple…', 'Opening Apple sign-in…'], ['Разреши доступ в окне Apple.', 'Allow access in the Apple window.'],
  ['Не получилось прочитать медиатеку', 'Couldn’t read your library'], ['Попробовать снова', 'Try again'], ['Выйти из Apple Music', 'Sign out of Apple Music'],
  ['Читаю твою медиатеку', 'Reading your library'], ['Обычно это меньше минуты. Не закрывай страницу.', 'Usually under a minute. Keep this page open.'],
  ['Что участвует?', 'What’s playing?'], ['Отметь плейлисты, песни из которых идут в турнир. Повторы отсеются сами.', 'Tick the playlists that go into the tournament. Duplicates are removed.'],
  [' Текущий турнир останется в списке «Мои турниры».', ' Your current tournament stays in “My tournaments”.'],
  ['Отметить все', 'Select all'], ['Снять все', 'Clear all'], ['Не прочитались: ', 'Couldn’t read: '],
  ["'Собрать медиатеку: '+", "'Build library: '+"], ['Собрать медиатеку', 'Build library'],
  // --- звук ---
  ['Показать сейчас', 'Show now'],
  ["'Ищу обложки в открытом каталоге, осталось: '+n", "'Looking for covers in an open catalogue, left: '+n"],
  [' Обложки взяты из открытого каталога MusicBrainz, а где их там нет, остался узор.', ' Covers come from the open MusicBrainz catalogue. Where it has none, you see a pattern.'],
  ['Нажми ▶ ещё раз, и песня заиграет.', 'Press ▶ again and the song will play.'], ['Эту песню Apple Music сейчас не включает.', 'Apple Music can’t play this song right now.'],
  ['Песня не включилась. Нажми ещё раз.', 'The song didn’t start. Press again.'], ['Нажми на кнопку ▶, чтобы браузер разрешил звук.', 'Press ▶ so the browser allows sound.'],
  ['Отрывок не загрузился. Проверь интернет и нажми ещё раз.', 'The preview didn’t load. Check your internet and press again.'],
  ["'Запомнил: эта песня будет начинаться с '+clock(v)+'.'", "'Saved: this song will start at '+clock(v)+'.'"],
  ["(on?'Остановить: ':'Послушать отрывок: ')", "(on?'Stop: ':'Play a preview: ')"], ["on?'Пауза':'Слушать'", "on?'Pause':'Play'"],
  ['Момент песни', 'Position in the song'], ['>Вся песня<', '>Full song<'],
  // --- этапы ---
  ["k==1?'Финал':k==2?'Полуфинал':k==4?'Четвертьфинал':'1/'+k+' финала'", "k==1?'Final':k==2?'Semifinal':k==4?'Quarterfinal':'Round of '+2*k"],
  ["(k==1?'Финал, уступила ':k==2?'Полуфинал, уступила ':k==4?'Четвертьфинал, уступила ':'1/'+k+' финала, уступила ')+'«'+S.songs[w].t+'»'", "stage(k)+', lost to “'+S.songs[w].t+'”'"],
  ["'Раунд '+q+' из '+R", "'Match day '+q+' of '+R"], ["startsWith('Раунд')", "startsWith('Match day')"],
  ["'Побед до финала: '+sc.get(i)+' из '+R", "'Wins before the finals: '+sc.get(i)+' of '+R"],
  ['aria-label="Этап пройден"', 'aria-label="Stage progress"'], ['<span class="lg"> из </span>', '<span class="lg"> of </span>'],
  ['Последний матч', 'Last match'], ['`Этап ${v.st} из ${v.sts}`', '`Stage ${v.st} of ${v.sts}`'],
  ["v.q?'Осталось '+songsN(v.left):'Играют '+songsN(v.left)", "v.q?songsN(v.left)+' left':songsN(v.left)+' playing'"],
  ['Пары этого этапа остались прежними.', 'The pairs in this stage stay the same.'], ['Песни перемешаны, пары новые.', 'Songs reshuffled, new pairs.'],
  ["'К финалу':'Начать этап'", "'To the final':'Start the stage'"], ['Отменить последний выбор', 'Undo last pick'],
  ['<b>Матч ${of(', '<b>Match ${of('], ['<span>Этап ${of(', '<span>Stage ${of('], ['<span>Всего ${of(', '<span>Total ${of('],
  ['<div class="or">или</div>', '<div class="or">or</div>'], ['<div class="vs">или</div>', '<div class="vs">or</div>'],
  ['aria-label="Выбрать: ', 'aria-label="Pick: '], ['>Отменить</button>', '>Undo</button>'], ['>Монетка</button>', '>Coin flip</button>'],
  ['>К медиатеке</button>', '>Library</button>'], ['Доиграть за меня', 'Finish for me'], ['Играть при наведении', 'Play on hover'],
  ['Слушать в Spotify', 'Play in Spotify'], ['Найти в Apple Music', 'Find in Apple Music'],
  // --- медиатека и режимы ---
  ['В браузере не хватает места, чтобы сохранить прошлые турниры. Удали ненужные из списка «Мои турниры».', 'Your browser is out of space for past tournaments. Delete some from “My tournaments”.'],
  ['В браузере закончилось место, прогресс не сохраняется. Удали старые турниры на экране медиатеки.', 'Your browser is out of space and progress isn’t being saved. Delete old tournaments on the library screen.'],
  ['Песни этого турнира не нашлись в браузере.', 'The songs for this tournament aren’t in this browser.'], ['В браузере не хватает места.', 'Your browser is out of space.'],
  ["{quick:'Быстрый',full:'Полный',all:'Марафон'}", "{quick:'Quick',full:'Full',all:'Marathon'}"], ['<h2>Мои турниры</h2>', '<h2>My tournaments</h2>'],
  ["done?'Топ готов':'Ещё идёт'", "done?'Top is ready':'In progress'"], ["scope=='all'?'вся медиатека'", "scope=='all'?'whole library'"],
  ["'отбор':'сыграно: '+matchN(u.log.length)", "'picking songs':matchN(u.log.length)+' played'"], ["toLocaleDateString('ru'", "toLocaleDateString('en-GB'"],
  ['Дата не записана', 'Date not saved'], [', другая медиатека', ', another library'], ["done?'Открыть':'Продолжить'", "done?'Open':'Continue'"],
  ['Удалить турнир', 'Delete tournament'], ['Точно удалить турнир?', 'Really delete the tournament?'], ['Точно удалить?', 'Really delete?'], ['Удалить', 'Delete'],
  ['Выбрать плейлисты', 'Choose playlists'], ['Сменить медиатеку', 'Change library'], ["'Новый турнир':'Выбери турнир'", "'New tournament':'Choose a tournament'"],
  ['<label for="scope">Играют</label>', '<label for="scope">Playing</label>'], ['>вся медиатека</option>', '>whole library</option>'],
  ['Здесь меньше четырёх песен. Для турнира выбери жанр, артиста или медиатеку побольше.', 'There are fewer than four songs here. Choose a bigger genre, artist or library.'],
  ["card('quick','Быстрый',", "card('quick','Quick',"], ["card('full','Полный',", "card('full','Full',"], ["card('all','Марафон',", "card('all','Marathon',"],
  ["${n>32?' наугад':''}, на вылет. Проиграла – выбыла, финал последний. Места остальных зависят от того, как далеко они прошли. Итог: топ-${Math.min(10,q)}.", "${n>32?' at random':''}, knockout. Lose once and the song is out. The rest are ranked by how far they got. Result: top ${Math.min(10,q)}."],
  ["Сначала отметишь достойных по обложкам: ${pl(scr,'экран','экрана','экранов')}. До 128 песен сыграют 7 раундов и финал.", "First you pick contenders by cover: ${pl(scr,'screen','screens','screens')}. Then up to 128 songs play 7 match days and the finals."],
  [' Из-за размера медиатеки берём до ${songsN(th.lim)} на артиста.', ' Because your library is large, we take up to ${songsN(th.lim)} per artist.'],
  ['Все песни играют несколько раундов с соперниками своего уровня, лучшие выходят в финал.', 'Every song plays several match days against songs of its level, and the best reach the finals.'],
  ["` Итог: топ-${Math.min(100,f)}.`", "` Result: top ${Math.min(100,f)}.`"], ["'до '+lgN(f)+' матчей'", "'up to '+lgN(f)+' matches'"],
  ["Все ${songsN(n)} играют один на один, без отбора. Проиграла – выбыла, финал последний. Итог: топ-${Math.min(100,n)}. Прогресс сохраняется.", "All ${songsN(n)} play one on one, no pre-selection. Lose once and the song is out. Result: top ${Math.min(100,n)}. Progress is saved."],
  ['Не хватает песен? Добавь плейлисты', 'Missing songs? Add playlists'],
  ['Песни из плейлистов не всегда попадают в общий список медиатеки. Открой плейлист в Apple Music, выдели всё, скопируй и вставь сюда. Можно добавлять плейлисты по одному, повторы отсеются сами.', 'Songs in playlists aren’t always in the main library list. Open a playlist in Apple Music, select all, copy and paste it here. Add playlists one at a time; duplicates are removed.'],
  ['Песни из плейлиста', 'Songs from the playlist'], ['Добавить в медиатеку', 'Add to library'], ['label="Жанры"', 'label="Genres"'], ['label="Артисты"', 'label="Artists"'],
  ['<h2>Жанры</h2>', '<h2>Genres</h2>'], ['<h2>Артисты</h2>', '<h2>Artists</h2>'], ['<h2>Альбомы</h2>', '<h2>Albums</h2>'], ["'Свернуть':'Показать всех: '", "'Show less':'Show all: '"], ["'Свернуть':'Показать всех'", "'Show less':'Show all'"],
  ["'Ещё один отбор':'Кто достоин топа?'", "'One more cut':'Who deserves the top?'"], ['<b>Отмечено <span', '<b>Picked <span'],
  ['Отмечено слишком много: ${songsN(u.ids.length)}. Оставь до 128.', 'Too many picked: ${songsN(u.ids.length)}. Keep up to 128.'],
  ['Отметь песни, которые могут попасть в твой топ. Остальные выбывают.', 'Pick the songs that could make your top. The rest are out.'],
  ["'Дальше':'К матчам'", "'Next':'To the matches'"], ['>Назад</button>', '>Back</button>'], ['Закончить отбор', 'Finish picking'], ['Отметить за меня', 'Pick for me'],
  ['Отметь хотя бы 8 песен, чтобы турнир состоялся.', 'Pick at least 8 songs to play a tournament.'],
  // --- поиск ---
  ['Есть в медиатеке', 'In your library'], ['Отмечена на отборе', 'Picked'], ['В этом турнире не играет', 'Not in this tournament'], ['Не отмечена на отборе', 'Not picked'], ['Отбор ещё не дошёл до неё', 'Not shown yet'],
  ['В этом турнире не играла', 'Wasn’t in this tournament'], ["'Победитель'", "'Winner'"], ['`Выбыла: ${out.label}, уступила «${S.songs[out.win].t}»`', '`Out: ${out.label}, lost to “${S.songs[out.win].t}”`'],
  ['В турнире, ещё не играла', 'In the tournament, hasn’t played yet'], ['`Побед: ${W}, поражений: ${G.length-W}`', '`Wins: ${W}, losses: ${G.length-W}`'], ["'Ещё в игре, побед: '", "'Still in, wins: '"],
  ['Такой песни в этой медиатеке нет. Проверь название или попробуй имя артиста.', 'No such song in this library. Check the title or try the artist.'],
  ["'песня нашлась','песни нашлись','песен нашлось'", "'song found','songs found','songs found'"], [', показаны первые 30. Уточни запрос.', ', showing the first 30. Narrow your search.'],
  ['Найти песню', 'Find a song'], ['Название или артист', 'Title or artist'],
  // --- карточка и итог ---
  ["n+'-е место'+(n>T?' из '+all:'')", "'No. '+n+(n>T?' of '+all:'')"], ['Точное место станет известно после финала.', 'The exact place will be known after the final.'],
  ['Песня в турнире, её матч ещё впереди.', 'This song is in the tournament and hasn’t played yet.'], ['В одном раунде соперника не досталось, засчитана победа.', 'It had no opponent on one match day, which counts as a win.'],
  ['Первый раунд прошла без соперника: песен не хватило на полную сетку.', 'It skipped the first stage: there weren’t enough songs for a full bracket.'],
  ['aria-label="Поделиться"', 'aria-label="Share"'], ['aria-label="Закрыть"', 'aria-label="Close"'], ['aria-label="Назад"', 'aria-label="Back"'],
  ["'Выбыла':'В игре'", "'Out':'Still in'"], ["W?'Побед: '+W:'Без побед'", "W?'Wins: '+W:'No wins'"], ['<span>Поражений: ', '<span>Losses: '],
  ["', в топе '+q+'-я':', место: '+q", "', No. '+q+' in the top':', No. '+q"], ["w?'Обыграла':'Уступила'", "w?'Beat':'Lost to'"],
  ["`Больше всего мест занимает <b>${esc(A[0].name)}</b>: ${pct(A[0].n,T)} топа.", "`<b>${esc(A[0].name)}</b> has the most places: ${pct(A[0].n,T)} of the top."],
  [" Самое точное попадание у <b>${esc(sharp.name)}</b>: в топе ${sharp.n} из ${songsN(libA.get(sharp.name)).replace(/песня$/,'песни').replace(/песни$/,x=>libA.get(sharp.name)%10==1&&libA.get(sharp.name)%100!=11?x:'песен')}.", " Best hit rate: <b>${esc(sharp.name)}</b>, with ${sharp.n} of ${songsN(libA.get(sharp.name))} in the top."],
  ["` ${pl(one,'артист попал','артиста попали','артистов попали')} в топ с одной песней.`", "` ${pl(one,'artist','artists','artists')} made it with a single song.`"],
  ["))} в топе</div>", "))} in the top</div>"], ["} у лидера</div>", "} by the leader</div>"], ['жанров нет в списке', 'no genres in the list'],
  ['`${o.n} из ${libA.get(o.name)} в медиатеке, лучшее место: ${o.best}`', '`${o.n} of ${libA.get(o.name)} in the library, best place: ${o.best}`'],
  ['`${pct(o.n,T)} топа, в медиатеке ${pct(libG.get(o.name),L)}`', '`${pct(o.n,T)} of the top, ${pct(libG.get(o.name),L)} of the library`'],
  ["', лучшее место: '+o.best", "', best place: '+o.best"], ['Кого обыграл победитель', 'Who the winner beat'],
  ['Лучшая за всё время', 'Greatest of all time'], ['<span>1-е место</span>', '<span>No. 1</span>'], ['<span>Побед: ${wins}</span>', '<span>Wins: ${wins}</span>'],
  ['`Твоих матчей: ${u.mark}, остальные автоматически`', '`Your matches: ${u.mark}, the rest automatic`'], ["'Сыграно: '+matchN(u.log.length)", "matchN(u.log.length)+' played'"],
  ['Топ-${t.length}</button>', 'Top ${t.length}</button>'], ['>Статистика</button>', '>Stats</button>'], ['>Поделиться</button>', '>Share</button>'], ['<h2>Поделиться</h2>', '<h2>Share</h2>'],
  ['Скопировать списком', 'Copy as a list'], ['Вернуться к моим матчам', 'Back to my matches'],
  ["${canPlay(c)?'Нажми на обложку, чтобы послушать отрывок, а на название':'Нажми на название'}, чтобы увидеть, кого песня обыграла и кому уступила.", "${canPlay(c)?'Press a cover to hear a preview, or a title':'Press a title'} to see which songs it beat and which it lost to."],
  ['Как посчитано: чем дальше песня прошла, тем она выше. Если две вылетели в одном раунде, выше та, что уступила более сильной.', 'How it’s ranked: the further a song got, the higher it is. If two went out in the same stage, the one that lost to the stronger song is higher.'],
  [' Не попавшие в финал идут по числу побед и силе соперников.', ' Songs that missed the finals are ranked by wins and strength of opponents.'],
  // --- импорт ---
  ['Не получилось найти песни. Проверь, что в каждой строке есть исполнитель и название через тире.', 'No songs found. Check that every line has an artist and a title separated by a dash.'],
  ["`Добавлено: ${songsN(fresh.length)}.${l.length>fresh.length?` Уже были: ${l.length-fresh.length}.`:''}${S.run&&S.run.phase!='done'?' Они войдут в следующий турнир, не в текущий.':''}`:'Все эти песни уже есть в медиатеке.'", "`Added: ${songsN(fresh.length)}.${l.length>fresh.length?` Already there: ${l.length-fresh.length}.`:''}${S.run&&S.run.phase!='done'?' They will join the next tournament, not this one.':''}`:'All these songs are already in your library.'"],
  ['Нашлось слишком мало песен: нужно хотя бы четыре.', 'Too few songs found: you need at least four.'], ['Читаю файл…', 'Reading the file…'],
  ['В этом архиве нет списка песен. Нужен архив Spotify «Account data» («Данные аккаунта»).', 'There’s no song list in this archive. You need the Spotify “Account data” archive.'],
  ['Не получилось прочитать файл. Распакуй архив и выбери YourLibrary.json и файлы Playlist.', 'Couldn’t read the file. Unzip the archive and choose YourLibrary.json and the Playlist files.'],
  // --- поделиться ---
  ['Моя песня № 1 за всё время', 'My No. 1 song of all time'], ['`В топ-${t.length} больше всего песен у ${A[0].name}: ${A[0].n}`', '`Most songs in the top ${t.length}: ${A[0].name}, ${A[0].n}`'],
  ["'Побед: '+G.length", "'Wins: '+G.length"], ["'Обыграла:'", "'Beat:'"], ["'Мой топ-'+t.length+' за всё время'", "'My top '+t.length+' of all time'"], ["'Статистика моего топ-'+T", "'Stats for my top '+T"],
  ["+' в топе']", "+' in the top']"], ["+' у лидера']", "+' by the leader']"], ["head('Артисты'", "head('Artists'"], ["head('Жанры'", "head('Genres'"], ["head('Альбомы'", "head('Albums'"],
  ["u=>'Весь топ-'+topOf(u).length", "u=>'Full top '+topOf(u).length"], ["()=>'Статистика'", "()=>'Stats'"], ["()=>'Топ-10'", "()=>'Top 10'"],
  ['`Собираю обложки: ${n} из ${all}`', '`Collecting covers: ${n} of ${all}`'], ['Рисую картинку…', 'Drawing the image…'], ['Картинка с результатом', 'Image with the result'],
  ['>Отправить</button>', '>Send</button>'], ['Скачать картинку', 'Download image'], ['Скопировать картинку', 'Copy image'],
  ['Здесь скачивание недоступно: нажми на картинку правой кнопкой или задержи палец, чтобы сохранить.', 'Downloads aren’t available here: right-click or long-press the image to save it.'],
  ['Картинка большая. Чтобы мелкий текст остался чётким, в мессенджере отправляй её как файл.', 'This is a large image. To keep small text sharp, send it as a file.'],
  ['Не получилось нарисовать картинку. Закрой окно и попробуй ещё раз.', 'Couldn’t draw the image. Close the window and try again.'], ['Не получилось отправить. Скачай картинку и отправь сам.', 'Couldn’t send it. Download the image and send it yourself.'],
  ['Картинка сохранена в загрузки.', 'Image saved to Downloads.'], ['Скопировано. Вставь в чат: Cmd+V или Ctrl+V.', 'Copied. Paste it into a chat with Cmd+V or Ctrl+V.'], ['Браузер не дал скопировать. Скачай картинку.', 'The browser blocked copying. Download the image.'],
  ['Топ скопирован.', 'Top copied.'], ['Браузер не дал скопировать. Выдели список вручную.', 'The browser blocked copying. Select the list by hand.'],
  // --- главная ---
  ["['Группа крови','Кино']", "['Hurt','Johnny Cash']"], ["['Кукушка','Кино']", "['Dancing Queen','ABBA']"],
];
// Эти слова хранятся вместе с песнями и одинаковы в обеих версиях: показываем перевод, а в памяти оставляем как есть
const KEEP = ['Без жанра', 'Неизвестный артист', 'исполнитель', 'название', 'артист', 'альбом', 'жанр', 'имя', 'песня', 'вкус', 'Песня Song'];

const [, , src, out] = process.argv;
let page = readFileSync(src, 'utf8');
const unused = [];
for (const [ru, en] of [...T].sort((a, b) => b[0].length - a[0].length)) {
  if (!page.includes(ru)) unused.push(ru);
  page = page.split(ru).join(en);
}
page = page.replace('const esc=s=>String(s)', "const SAY={'Без жанра':'No genre','Неизвестный артист':'Unknown artist'},esc=s=>String(SAY[s]??s)");
let code = page.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/ .*$/gm, '').replace(/<!--[\s\S]*?-->/g, '');
for (const k of KEEP) code = code.split(k).join('');
const left = [...code.matchAll(/[^\n]{0,40}[А-Яа-яЁё][^\n]{0,60}/g)].map(m => m[0].trim()).filter(x => !/\^\(track|а-яё/i.test(x));
if (unused.length) console.log('::warning::Лишние переводы, такого текста на странице уже нет:\n' + unused.join('\n'));
if (left.length) { console.log('::error::Нет перевода на английский:\n' + left.join('\n')); process.exit(1); }
mkdirSync(dirname(out), {recursive: true});
writeFileSync(out, page);
console.log('Английская страница собрана.');
