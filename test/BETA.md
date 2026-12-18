# Proves de joc

## Comprovacions reproduïbles

Executa `npm run check` i `npm test` després d’instal·lar les dependències amb `npm ci`. Les proves cobreixen les sales, les rampes, els límits de la càmera, el terror, la conducció i la recuperació de les partides.

Per a la prova opcional del navegador cal tenir Google Chrome i Playwright disponibles. Pots instal·lar Playwright localment amb `npm install --no-save --package-lock=false playwright`. Executa `npm run build` i `node test/browser.cjs`. La prova arrenca un servidor temporal al port 6379, carrega la PWA en un perfil temporal, talla la connexió d’aquest perfil, torna a obrir el joc i comprova els controls, la persistència i una sortida.

## Comprovar l’exploració

1. Obre **Punt de partida → Explorar les galeries** i camina fins a una bifurcació. Obre el plànol i marca la cruïlla. Entra en un ramal i torna enrere. El tram conegut es manté i el comptador de metres cartografiats creix només quan arribes a terreny nou.
2. Desactiva **Posició**. Comprova que no hi hagi fletxa, centrat sobre el personatge, rastre, sector ni minimapa. Obre el quadern des de l’atles i tanca’l. Has de tornar al mateix enquadrament.
3. Tanca el joc i reprèn la partida. Comprova la marca i les fites. Entra a **Perdre’m a les fosques** i prova M, J, N i G. No hi ha pistes d’orientació. Fes una pausa i torna al menú principal. La partida d’exploració conserva la posició anterior.
4. A **Visita de l’ossari**, activa el fil, atura’t a la font i torna enrere. Comprova que el quadern recull les quatre fites i que cada mode conserva la seva posició.

## Provar l’equip i la presència

1. Tria **L’ull de pedra**. Consulta la sala, canvia de postura, prova les tres llums i activa la brúixola. Deixa pedres, fes una foto i dibuixa un croquis. Tanca i recupera la partida. Verifica la foto, el text, el dibuix i els senyals.
2. Tria **El pas del picapedrer**. Comprova que avancis fins al bloc, que X et permeti passar-hi per sota i que puguis tornar. Repeteix amb la maleta al mòbil.
3. Dins de **La presència**, canvia la freqüència dels fenòmens. Camina a ritme desigual, atura’t després de la clau i prova F. Comprova amb auriculars si pots situar les passes, el fregament de la roba i el soroll de pedres. Prova també els altaveus del mòbil. Durant un silenci s’ha de sentir la respiració. Les fletxes poden canviar temporalment de sentit.
4. Torna al menú principal i entra a l’exploració normal. Comprova que no hi ha efectes, que les marques conserven el sentit i que cada modalitat té el seu quadern. Fes la mateixa prova sense connexió.

## La presència · 0.19 a 0.21

1. A la primera partida, arriba al rodet i segueix fins a la gravadora. Descriu en quin moment has decidit mirar enrere i què t’ha fet dubtar. Anota si alguna postura, so o animació et fa gràcia o trenca la immersió.
2. A la segona, mantén la llum damunt la figura. Comprova que tingui ombra i que reculi sense tornar-se transparent. Gira’t, allunya’t i pren un revolt. Comprova si pots perdre-la. Els passos baixos i les sortides són refugis.
3. Prova els dos desenllaços en partides separades. Trencar la cinta atura els fenòmens. Gravar la veu intensifica el seguiment. En cap cas s’ha de canviar la posició del jugador.

Després de compilar el joc i generar l’HTML autònom, executa les proves següents amb Chrome i Playwright disponibles per a Node.

- `node test/echo.cjs` renderitza el so en memòria i comprova l’estèreo, la distància, els revolts i el silenci.
- `node test/presence.cjs` i `node test/presence.cjs touch` comproven la malla, les ombres, la trobada al revolt i la neteja del so en canviar de partida. Les eines de simulació s’afegeixen només en memòria durant la prova.
- `node --experimental-strip-types test/release.cjs` i la mateixa ordre amb `touch` comproven les interaccions i els dos finals a l’HTML autònom.
- `node test/browser.cjs` comprova la PWA sense connexió. `node test/upgrade.cjs` admet la carpeta de la versió anterior a `OLD_DIST`.

## Validació pendent amb persones i dispositius físics

- En un mòbil de gamma mitjana, registra el model, el navegador i la fluïdesa a la llinda, al mur i al pou, amb la llanterna encesa. Repeteix en horitzontal i vertical. L’objectiu és mantenir 30 fotogrames per segon. L’emulació tàctil verifica les interaccions i les mides de pantalla.
- Amb cinc persones que no coneguin el joc, demana que arribin al pou i tornin a l’entrada. Anota quines ajudes obren i on es desorienten. L’objectiu és que almenys quatre de cinc completin el recorregut sense indicacions externes.
- Demana que provin també el mode sense ajudes. Recull si troben pistes involuntàries i si saben recuperar les ajudes des de la pausa. No comptis com a error que es perdin dins les galeries.
