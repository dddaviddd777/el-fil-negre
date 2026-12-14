# Proves de la beta 0.9

## Comprovacions reproduïbles

Executa `npm run check` i `npm test` des de l’arrel del projecte després d’instal·lar-ne les dependències amb `npm ci`. Hi ha 28 proves. Vuit comproven les sales, les rampes, els límits de la càmera, els passos arran de terra i el funcionament del terror. Inclouen la descoberta de tots els eixos, les escales de la visita, la connexió dels ramals, els desaments, les banderoles, el recorregut d’anada i tornada, les sis combinacions del misteri i l’ajust de resolució.

Per a la prova opcional del navegador cal tenir Google Chrome i Playwright disponibles. Pots instal·lar Playwright localment amb `npm install --no-save --package-lock=false playwright`. Executa `npm run build` i `node test/browser.cjs`. La prova arrenca un servidor temporal al port 6379, carrega la PWA en un perfil temporal, talla la connexió d’aquest perfil, torna a obrir el joc i comprova els controls, la persistència i una sortida.

## Comprovar l’exploració

1. Obre **Explorar les galeries** i camina fins a una bifurcació. Obre el plànol i marca la cruïlla. Entra en un ramal i torna enrere. El tram conegut es manté i el comptador de metres cartografiats creix només quan arribes a terreny nou.
2. Desactiva **Posició**. Comprova que no hi hagi fletxa, centrat sobre el personatge, rastre, sector ni minimapa. Obre el quadern des de l’atles i tanca’l. Has de tornar al mateix enquadrament.
3. Tanca el joc i reprèn la partida. Comprova la marca i les fites. Entra a **Perdre’m a les fosques** i prova M, J, N i G. No hi ha pistes d’orientació. Fes una pausa i torna al menú principal. La partida d’exploració conserva la posició anterior.
4. A **La segona ratlla**, abaixa el volum a zero. Deixa una marca sense examinar, torna a buscar-la i prova una seqüència equivocada. Comprova que puguis completar el relat i que les alteracions no apareguin durant la visita lliure.

## Provar l’equip i la presència

1. Tria **L’ull de pedra**. Consulta la sala, canvia de postura, prova les tres llums i activa la brúixola. Deixa pedres, fes una foto i dibuixa un croquis. Tanca i recupera la partida. Verifica la foto, el text, el dibuix i els senyals.
2. Tria **El pas del picapedrer**. Comprova que avancis fins al bloc, que X et permeti passar-hi per sota i que puguis tornar. Repeteix amb la maleta al mòbil.
3. Dins de **La presència**, canvia la freqüència dels fenòmens. Hi ha passes a distància, respiracions, murmuris sintetitzats, silencis, siluetes que s’esvaeixen amb la llum, fletxes que canvien temporalment de sentit i retorns a punts que ja has trepitjat. Prova’ls caminant, amb una fletxa al mur i un tram recorregut d’almenys 17 m. Un retorn no ha de dibuixar un tram inexistent sobre el mapa.
4. Torna al menú principal i entra a l’exploració normal. Comprova que no hi ha efectes, que les marques conserven el sentit i que cada modalitat té el seu quadern. Fes la mateixa prova sense connexió.

## Validació pendent amb persones i dispositius físics

- En un mòbil de gamma mitjana, registra el model, el navegador i la fluïdesa a la llinda, al mur i al pou, amb la llanterna encesa. Repeteix en horitzontal i vertical. L’objectiu és mantenir 30 fotogrames per segon. L’emulació tàctil verifica les interaccions i les mides de pantalla.
- Amb cinc persones que no coneguin el joc, demana que arribin al pou, tornin fins a l’entrada i provin de resoldre el misteri. Anota quines ajudes obren i on es desorienten. L’objectiu és que almenys quatre de cinc completin el recorregut sense indicacions externes. Anota la resolució del misteri a part.
- Demana que provin també el mode sense ajudes. Recull si troben pistes involuntàries i si saben recuperar les ajudes des de la pausa. No comptis com a error que es perdin dins les galeries.
