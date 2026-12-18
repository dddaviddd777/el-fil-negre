# El fil negre · Catacumbes de París

**[Juga al navegador](https://dddaviddd777.github.io/el-fil-negre/)** · [Versions](https://github.com/dddaviddd777/el-fil-negre/tags) · [Proves i publicacions](https://github.com/dddaviddd777/el-fil-negre/actions/workflows/pages.yml)

[![Codi QR per jugar al mòbil](docs/juga.png)](https://dddaviddd777.github.io/el-fil-negre/)

Escaneja el codi amb la càmera del mòbil o obre l’enllaç a l’ordinador. El navegador ha de ser compatible amb WebGL 2. Per començar, tria **Visita de l’ossari**. La partida es desa en aquest navegador i dispositiu. Si canvies de mòbil o d’ordinador, començaràs amb un quadern diferent.

- A l’ordinador, camina amb **WASD** i mira al voltant amb el ratolí. **F** controla la llanterna i **C** mostra o amaga els controls.
- Al mòbil, camina amb el polze esquerre i arrossega la vista amb el dret. Toca la llanterna per canviar la llum.
- Per jugar sense connexió, obre el joc amb xarxa i espera el missatge **Disponible sense connexió** a **Controls i opcions**.

Joc d’exploració en primera persona en català. La partida és local i no necessita cap compte. L’objectiu és sortir a la superfície. També pots caminar sense cap límit de temps i examinar les onze fites del quadern.

## Edició 0.21.1 · La presència sense ajudes

Quan entres a **La presència**, fins i tot si recuperes una partida anterior, jugues amb la mateixa pantalla que a **Perdre’m a les fosques**. No hi ha minimapa, noms de carrer, punt de mira, brúixola, fil al sostre ni avisos de proximitat. Acosta’t a un objecte i prem **R** o **Espai** per examinar-lo. Al mòbil, toca **Acció**. El botó amb el marc amaga els controls tàctils i un toc a la pantalla els recupera.

Si necessites consultar el plànol o el quadern, pots tornar a activar l’orientació des de **Pausa → Controls i opcions** durant la partida.

## Edició 0.21.0 · La presència

Per fer una primera prova, tria **La presència** i continua des de la clau fins a la gravadora. Camina, atura’t i escolta abans de girar-te. Els auriculars ajuden a situar els sons. Amb **P → Controls i opcions** pots variar la freqüència dels fenòmens. Al mòbil obre la pausa amb el botó de menú.

- **0.19**. Les passes i el clic de la llanterna poden tornar amb retard. La pedra, els revolts i l’aigua modifiquen el so. Durant alguns silencis només se sent respirar el personatge. El joc utilitza els esdeveniments de la partida i no accedeix al micròfon.
- **0.20**. Una figura articulada amb roba esquinçada, dits, cabells, ombra i passes ajustades al pendent substitueix les siluetes translúcides.
- **0.21**. Una sola criatura pot observar, seguir, imitar, apropar-se, esperar darrere un revolt, córrer, buscar l’última posició coneguda i retirar-se. Un feix sostingut li fa perdre terreny. Si t’atrapa, hi ha una trobada a tocar i es retira. La partida continua. Els dos desenllaços del Torn 17 es mantenen.

La partida conserva la posició del jugador, les troballes i el progrés del relat. En carregar-la de nou, la criatura torna a buscar una entrada fora de la vista. A **Perdre’m a les fosques**, **Visita de l’ossari** i l’exploració lliure no hi ha perseguidor.

Per provar la versió local, executa `npm run check`, `npm test`, `npm run build` i `node standalone.mjs`. Obre `El-fil-negre.html` o executa `npm start` per servir la PWA a l’ordinador. Les proves addicionals amb Playwright i Chrome es descriuen a [la guia de validació](test/BETA.md).

## Edició 0.18.0 · Tres maneres de baixar

- **Perdre’m a les fosques** comença en una galeria aleatòria sense pistes d’orientació.
- **La presència** combina l’exploració amb un relat de terror i dos desenllaços.
- **Visita de l’ossari** recorre 150 metres entre la pedrera i la font, amb quatre fites.

A **Punt de partida** pots començar l’exploració lliure, consultar el plànol o anar directament a una galeria. A **Controls i opcions** trobaràs les tecles i els gestos. Les partides de les modalitats retirades es conserven al navegador i queden fora del menú de la versió actual.

## Edició 0.17.1 · Els carrers i l’aigua

- Al costat de la icona del pal indicador hi apareix el nom del carrer de superfície més proper del plànol, fins a 46 metres. És una referència aproximada. El nom s’amaga amb **C** i en els modes sense posició. Es conserven les plaques històriques.
- El so del motor elèctric canvia amb la velocitat de les rodes i l’accelerador. En deixar anar el gas, només sentiràs el rodolament i, si escau, els esquitxos.
- Per provar-lo, obre **Punt de partida → La galeria inundada**. Trobaràs un patinet davant teu. Les rodes fan ones i la velocitat baixa progressivament fins als 12 km/h. En sortir de l’aigua, podràs tornar als 24 km/h. El límit de fondària del joc és de 10 cm.

## Edició 0.17.0 · Els patinets de la pedrera

A **Punt de partida → Explorar les galeries**, camina uns cinc metres per l’avinguda de Montsouris. Veuràs un patinet a la dreta. Si vols anar a buscar-lo més endavant, obre **Punt de partida → Trobar un patinet elèctric**. Aquesta opció et porta a prop del primer patinet, fins i tot si l’has aparcat en un altre lloc.

- Acosta-t’hi i prem **R** per pujar-hi. Accelera amb **W**, frena amb **S** i gira amb el ratolí o amb **A / D**. El velocímetre arriba als 24 km/h. En deixar anar l’accelerador, perds velocitat progressivament.
- Al mòbil, toca **Pujar al patinet**. Mou el comandament cap amunt per accelerar, cap avall per frenar i cap als costats per girar.
- Prem **R** o toca **Baixar del patinet** per aparcar-lo. El joc en desa la posició. Si surts mentre el condueixes, quan tornis estaràs al manillar amb el motor aturat.
- Hi ha 19 patinets a les galeries del nivell superior, repartits entre el recorregut del museu, la galeria inundada i els accessos virtuals. Els trobaràs durant l’exploració lliure, la visita de l’ossari i el mode sense ajudes. Els passos baixos, les escales i la galeria XVII es fan a peu. La presència es juga a peu.
- Els controls apareixen en començar l’exploració. Amb **C** els pots amagar o recuperar sense interrompre la partida. Per ajupir-te prem **Z**. La llanterna conserva el feix normal.

## Edició 0.16.1 · Càrrega al navegador

El joc mostra el progrés mentre descarrega les textures i obre el menú quan les galeries ja es veuen completes. Si la descàrrega s’interromp, pots tornar-ho a provar sense esborrar la partida. Per provar-ho en local, executa `node test/first-load.cjs` després de compilar el joc.

## Edició 0.16.0 · Primera baixada i visita de l’ossari

- **0.14 · Quadern de camp** conserva notes, fotos, croquis, senyals, banderoles, fites i trams descoberts en tornar a la superfície durant l’exploració lliure o la visita de l’ossari. **Tornar a baixar** inicia una caminada nova amb el mateix quadern. **Tornar a començar** demana confirmació. Amb **Punt de partida** canvies de lloc, reinicies el rastre del passeig i conserves les descobertes.
- **0.15 · Els 150 metres** incorporen la llinda desgastada, la placa dels Innocents en cinc línies, ossos de relleu variable, envelliment del brocal i de la barana, i canvis de ressò. A les fites 06 a 09, **J** separa els elements documentats, les estimacions i la ficció. Per observar els tres enquadraments, tria les fites 06, 07 i 09. Prem C per amagar la interfície i mantenir el feix. Les fonts de cada fita figuren a l’apartat de la visita curta.
- **0.16 · Rendiment i connexió** ajusta el detall segons la distància, reutilitza reflexos quan la càmera està quieta i redueix la resolució si la mitjana sostinguda baixa de 30 fotogrames per segon. A **Controls i opcions**, activa el comptador i comprova l’estat de la descàrrega. La versió web mostra **Instal·lar el joc** quan el navegador ho ofereix. Després d’una primera descàrrega completa, torna a obrir la mateixa adreça per jugar sense xarxa.
- Quan hi ha una nova edició preparada, el menú ofereix **Desar i actualitzar**. La 0.13.1 encara no tenia aquest botó. En passar d’aquesta edició a la 0.16.0, deixa acabar la descàrrega i tanca totes les pestanyes del joc abans de tornar-lo a obrir. Mantén el mateix perfil, adreça i port per conservar els desaments. El fitxer independent no necessita instal·lació ni es pot actualitzar automàticament.

### Publicar una versió a GitHub Pages

La branca `main` conté el projecte. Cada canvi a `main` executa les proves i compila la PWA. La publicació és manual per poder provar els canvis abans d’actualitzar l’enllaç públic.

1. Revisa la versió de `package.json`, `package-lock.json` i `public/index.html`. Fes les comprovacions locals i envia els canvis a `main`.
2. Identifica el canvi validat amb una etiqueta com `v0.18.0`.
3. A **Actions → El fil negre · GitHub Pages → Run workflow**, selecciona `main`. El procés torna a fer les proves i publica el contingut de `dist` si han passat.
4. Comprova l’enllaç del joc i la represa de la partida. Si tens una versió anterior oberta, tria **Desar i actualitzar** al menú quan aparegui l’opció.

### Repetir les proves

Una vegada compilat el joc, executa `npm run check` i `npm test`. Per a les proves de navegador cal disposar de Playwright i Chrome. Genera primer el fitxer independent amb `node standalone.mjs` o indica el camí amb la variable `GAME_FILE`.

| Prova | Ordre |
| --- | --- |
| Menú, partides anteriors, quadern i tornada a la superfície | `node --experimental-strip-types test/menu.cjs` i repeteix amb `touch` |
| Visita d’anada i tornada amb les quatre fites | `node --experimental-strip-types test/ossuary.cjs long` |
| Motor elèctric en sec i en aigua, frenada i silenci en aturar-se | `node test/motor.cjs` |
| So de les passes i retorn del so | `node test/acoustics.cjs` |
| Controls i orientació | `node test/controls.cjs` |
| Conducció, frenada, aparcament i represa | `node --experimental-strip-types test/scooter.cjs` i `node --experimental-strip-types test/scooter.cjs touch` |
| Requisits d’instal·lació i manifest del joc | `node test/install.cjs` |
| Sortida i represa sense xarxa | `node test/browser.cjs` |
| Actualització des del menú, represa i càrrega sense xarxa | `node test/upgrade.cjs`. Per provar també la migració, indica amb `OLD_DIST` la carpeta dist de la 0.13.1, la 0.16.0, la 0.16.1, la 0.17.0 o la 0.17.1 |
| Fites il·luminades i canvi d’orientació | `node --experimental-strip-types test/performance.cjs touch` |
| Enquadraments fixos | `node --experimental-strip-types test/views.cjs`. La variable `SHOTS` indica on desar les captures |

La simulació tàctil utilitza la gràfica de l’ordinador. El rendiment i la instal·lació en un telèfon real s’han de comprovar a part.

## Controls d’ordinador

Mou el ratolí per mirar al voltant sense prémer cap botó. Durant la partida, el ratolí controla la càmera. Per fer servir el cursor, prem **P** o **Esc** i torna al menú. Quan reprenguis la partida, el ratolí tornarà a controlar la càmera.

- **W / S** per avançar i retrocedir. **A / D** per caminar a l’esquerra i la dreta.
- Mantén **Q / E** per treure el cap a l’esquerra o la dreta sense moure els peus.
- **R o Espai** per fer l’acció indicada al centre de la pantalla.
- **F** encén o apaga la llum. El botó de la llanterna també mostra l’acció disponible.
- **?** obre la guia i posa el joc en pausa. **C** amaga o recupera els controls.

## Edició 0.13 · Torn 17

També pots generar una còpia per validar el joc en local. L’HTML independent funciona obrint-lo amb un navegador que admeti WebGL 2. La carpeta **dist** és la versió PWA. L’exploració lliure conserva les piles il·limitades. Cada modalitat desa la partida al navegador de manera independent.

### 0.9.1 · Rendiment i compatibilitat

El minimapa deixa de repintar-se amb la càmera quieta. La llanterna reutilitza el mapa d’ombres quan l’escena i el feix són estables. El mostreig del terra i el sostre comparteix els càlculs de proximitat. L’ajust de resolució també respon als fotogrames lents. Els desaments previs mantenen la seva numeració de trams.

### 0.11 · Primera persona

Guants, mànigues i rellotge modelats en 3D. S’han animat el canvi de llum i el gest de recollir objectes. La pedra combina les fotografies originals d’1K amb una capa de gra procedural de 2.048 × 2.048, reflexos variables i condensació. La llum rebotada és aproximada. Hi ha gotes de sostre i empremtes temporals en trams de terra humida.

### 0.12 · Dues plantes

Per visitar la zona nova amb calma, tria **Punt de partida → Pous de la galeria XVII**. Acosta’t a la reixa i prem R o Espai. La galeria inferior és un espai fictici amb 126 trams en quadrícula i dos pous sota el traçat de la pedrera. L’atles, el rastre i les banderoles es mostren per planta. L’opció **Carrers** afegeix el nom d’una via propera quan hi ha una etiqueta a prop i la posició està activada. Les ubicacions són aproximades. Els 18,26 km corresponen a la xarxa superior. La galeria XVII se suma a aquesta xarxa. La línia del ramal 63 passa al voltant del pilar de la llinda i respecta els desaments previs.

El menú també permet saltar a les interpretacions de la **cripta del Sacellum** i la **làmpada sepulcral**. Són dos elements documentats del [recorregut aprofundit del museu](https://catacombes.paris.fr/professionnel-du-tourisme). La representació de l’altar i de la copa s’inspira en les [descripcions de Paris Musées](https://www.parismusees.paris.fr/sites/default/files/medias/fichiers/2019-01/cp_catacombes_nouvelle_sortie.pdf#page=4). La ubicació, les proporcions i la geometria dins el joc són interpretatives. Els dos apunts de patrimoni es desen separadament de les onze fites originals.

### 0.13 · Torn 17

A **La presència**, explora el tram entre l’entrada de l’ossari i la font. Busca una clau, un rodet i una gravadora. Pots ajornar la decisió final o triar un dels dos desenllaços. Consulta els apunts amb J. La figura segueix el camí que has recorregut i reacciona al feix. Les passes es posicionen en 3D. La distància recorreguda i els revolts de la galeria determinen el retard, el filtratge i el volum. Es recomana fer la prova amb auriculars.

Amb Playwright i Chrome, executa `node --experimental-strip-types test/release.cjs` per comprovar tots dos finals de La presència. Afegeix `touch` per simular els controls tàctils. La prova `node --experimental-strip-types test/walk.cjs` recorre la galeria XVII entre els dos pous i visita els dos monuments.

## Edició 0.9 · Galeries, expedicions i terror

Aquesta entrega integra la 0.7, la 0.8 i la 0.9. Obre **Punt de partida → Explorar les galeries** per jugar tranquil·lament o **La presència** per activar el terror lliure. **Perdre’m a les fosques** continua sent el repte d’orientació sense pistes. El joc és una reconstrucció artística. Les galeries interpretades, els desnivells i les noves sales són espais del joc. No serveixen per navegar per les catacumbes reals.

### 0.7 · Llum i ambientació

**L** alterna la llanterna de mà, el llum de mina i la torxa de foc. F encén i apaga la font triada. Al mòbil obre la maleta d’**Equip** i tria la llum. La torxa oscil·la i il·lumina l’entorn amb tons càlids. El llum de mina reparteix llum freda. Quan apagues la llum, l’exposició s’adapta gradualment. La pols es mou per l’espai i les passes a les zones inundades produeixen ones.

La visita d’1.500 m té reforços i volta de pedra, travesses i rails al taller, una rampa a les pedreres baixes, fileres variades de cranis i ossos i rastres de calç i humitat. S’ha revisat el text de la placa de les Tulleries a partir de la [fotografia de la fita de la Revolució del fullet del museu](https://catacombes.paris.fr/sites/default/files/2018-12/pm_catacombes_depliant_gb.pdf#page=2). Les posicions i les mides del mobiliari són interpretacions. La xarxa es manté en 18,26 km virtuals.

### 0.8 · Equip i moviment

Prem **T** o toca la maleta mentre camines. En una pantalla tàctil, torna a prémer l’opció activa per recuperar la postura normal. Als passos baixos el personatge abaixa el cap automàticament. Hi ha cinc estrenyiments que exigeixen passar arran de terra. Per provar-ne un, tria **Punt de partida → El pas del picapedrer**.

| Acció | Tecla | Com funciona |
|---|---|---|
| Ajupir-se | Z | Redueix l’altura i la velocitat. |
| Arrossegar-se | X | Permet passar per sota dels blocs. Torna a prémer X quan hagis sortit. |
| Treure el cap | Q o E | Mantén premuda la tecla. A Equip pots deixar la inclinació activada. |
| Dibuixar amb guix | 1, 2, 3 | Mira de prop una paret per traçar una fletxa a l’esquerra, una a la dreta o una creu. |
| Deixar pedres | 4 | Col·loca un petit munt a terra. Pots desfer l’últim senyal a Equip. |
| Consultar la brúixola | V | Activa o desa la brúixola. |
| Fer una fotografia | K | Desa la vista 3D sense indicadors ni llanterna al quadern. |
| Escriure i dibuixar | T → Notes i croquis | Dibuixa amb el dit o el ratolí. Desfés l’últim traç quan calgui. |
| Obrir el quadern | J | Mostra fites, sales trobades, anotacions i l’accés a l’àlbum. |

L’opció **Només el meu croquis** substitueix el mapa automàtic per un paper quadriculat quan prems M. **Sense ajudes** amaga també el quadern, els senyals personals i la brúixola. Permet obrir l’equip per canviar la postura o la llum. Pots recuperar l’orientació des de P → Controls i opcions. A cada partida hi caben 8 fotografies, 128 senyals i 128 traços al croquis. Tot queda al navegador, subjecte a l’espai disponible.

Les deu sales noves ocupen cambres de la xarxa existent. Les pots descobrir tot caminant o des del final de **Punt de partida**. Amb R o Espai pots examinar cada lloc. Escollir un altre punt conserva el quadern i les fotos. Els altres modes es conserven.

### 0.9 · La presència

Aquest mode comença a l’ossari i et deixa explorar la xarxa per trobar una sortida. Pots ajustar la freqüència dels fenòmens a **P → Controls i opcions**. El ritme varia segons la foscor, els girs, les pauses i si passes una altra vegada pels mateixos llocs. No hi ha guiatge automàtic. Trobaràs detalls a [les proves de la beta](test/BETA.md).

La partida es desa a `elfilnegre-presencia`. Tornar al menú principal conserva el progrés. Tria una altra vegada **La presència** per continuar. **Reiniciar la presència** comença de zero només en aquest mode. Les visites lliures i el repte a les fosques no inclouen fenòmens paranormals.

## Edició 0.6 · Beta d’exploració

Per començar amb el plànol en blanc, tria **Punt de partida → Explorar les galeries**. En una partida ja iniciada, **Continuar** conserva els descobriments. **Tornar a començar** substitueix la partida principal quan ho confirmes. Les altres modalitats tenen cadascuna el seu propi desament. Si tanques el joc mentre jugues en una d’aquestes modalitats, torna a triar-la al menú per continuar.

### Orientació i descoberta · 0.4

- Prem **M** per obrir el plànol. **Descobert** segueix les galeries que trepitges, amb un marge visual d’uns dos metres. Cada tros compta una sola vegada. Si desfàs el camí, el comptador de distància recorreguda continua avançant, però la longitud cartografiada es manté. **Enquadrar** ajusta el zoom al tram descobert. **Complet** mostra tota la xarxa.
- **Posició** commuta la fletxa, el rastre i la informació de situació. Pots amagar-los tant al plànol descobert com al complet. **Carrers** superposa la superfície de París. **N** commuta el minimapa mentre tens la posició activada.
- Amb **Marca aquí** deixes una banderola numerada al lloc on ets. Per treure-la, torna a menys de dos metres del punt, obre el plànol i prem **Treu la marca**. **J** o **Quadern** permet consultar les banderoles, les fites i les sortides que ja coneixes.
- **Perdre’m a les fosques** comença en una galeria apartada, triada a l’atzar. Quan hi tornes, recuperes la mateixa partida sense pistes. Per canviar el punt de sortida del repte, tria **Un altre punt a l’atzar** a la pausa. En aquest mode no hi ha mapa, quadern, fil al sostre, guia, retícula, noms ni avisos. Fes servir **R o Espai** al peu d’una escala i avança per pujar. Al mòbil hi ha un botó **Acció** fix que no canvia en acostar-te a una sortida.
- Pots desactivar o recuperar les ajudes a mitja partida des de **P → Controls i opcions → Orientació**. En tornar-les a activar, el plànol conserva els trams caminats a les fosques. Amb **C** ocultes els controls i els indicadors. Al mòbil toca la icona del marc i després toca la imatge per tornar.

### Desaments i rendiment · 0.6

El navegador desa la partida cada cinc segons, durant les pauses i quan abandones la pàgina, si té espai i permís. Cada modalitat conserva una posició, un plànol, un rastre recent i un quadern. El plànol es desa per trams i continua complet encara que hagis caminat més enllà de les 6.000 mostres del rastre recent. Les partides de la 0.3 reconstrueixen el que es pot deduir del rastre que encara conserven.

| Modalitat | Clau local |
|---|---|
| Exploració | `elfilnegre-v1` |
| Visita de l’ossari | `elfilnegre-ossari` |
| Perdre’m a les fosques | `elfilnegre-lost` |
| La presència | `elfilnegre-presencia` |

Per reprendre una partida, utilitza el mateix navegador, perfil i adreça del joc. El fitxer independent i la PWA poden tenir desaments diferents. Les modalitats amb un final propi conserven les seves regles. El quadern de la partida lliure i el de la visita curta es mantenen en sortir a la superfície.

La resolució de la vista 3D s’ajusta quan baixa la fluïdesa de forma sostinguda i torna a pujar si hi ha marge. El plànol es dibuixa per separat. El joc funciona amb controls tàctils i permet consultar el plànol en horitzontal i vertical. La comprovació de 30 fotogrames per segon en dispositius físics i la prova d’orientació amb cinc jugadors queden pendents. Vegeu [les proves de la beta](test/BETA.md).

## Edició 0.3 · Visita de l’ossari

**Visita de l’ossari** obre el tram entre els metres 625 i 775 del joc. Des de la pedrera, segueix la ratlla del sostre i passa per la llinda, els murs d’ossos, el mur restaurat i el pou. En aquest tram hi pots continuar caminant més enllà dels dos extrems. El guiatge curt acaba al cap de 150 m. Des de la partida general, les mateixes millores es veuen durant la visita llarga.

- Prem **G** o toca **Seguir el fil** per caminar a 1,32 m/s. El ritme baixa en acostar-te a cada fita. Una anada sense aturades dura aproximadament 2 min i 10 s. En arribar al final, prem de nou **G** o toca **Fer la tornada**. Mou-te per abandonar el guiatge. Pots mirar al voltant lliurement i el guiatge espera uns segons abans de reorientar la vista.
- Amb **C** ocultes els indicadors. Amb **R o Espai** llegeixes la fitxa de la fita propera.
- **Controls i opcions** permet regular el ressò independentment de les passes. Tres respostes acústiques estèreo generades pel joc es barregen segons la posició. L’aigua del pou té un degoteig direccional. Són aproximacions, sense mesures acústiques reals.
- La visita curta es desa localment a `elfilnegre-ossari`, en una ranura diferent de la partida principal `elfilnegre-v1`. Des del menú de pausa de la visita, pots reiniciar només el tram o tornar al menú principal. Tornar a entrar a la visita curta recupera la seva posició desada. Si tries una fita des de **Punt de partida**, la partida principal continua en aquell punt.

### Referències del pilot

| Fita | Metre del joc | Detall reconstruït i límits |
|---|---:|---|
| Llindar de l’ossari | 655 | Llinda baixa, rombes sobre fons fosc i llum arran de terra. Profunditat i proporcions estimades a partir del [dossier fotogràfic de 2026](https://www.catacombes.paris.fr/sites/default/files/2026-04/Visuels%20Catacombes%20r%C3%A9nov%C3%A9es.pdf#page=3). |
| Les hagues | 687 | Ossos llargs, relleu dels cranis i fileres ondulades. La placa és una adaptació de la [fotografia de la inscripció dels Innocents](https://www.catacombes.paris.fr/sites/default/files/2026-04/Visuels%20Catacombes%20r%C3%A9nov%C3%A9es.pdf#page=2). |
| El mur restaurat | 716 | [El fullet del museu](https://www.catacombes.paris.fr/sites/default/files/2022-09/D%C3%A9pliant_catacombes_ENG.pdf#page=2) descriu la restauració de 2015 i la base de pedra. La placa identificativa del joc és fictícia. |
| Fontaine de la Samaritaine | 752 | [La imatge del pou](https://www.catacombes.paris.fr/sites/default/files/2018-11/dossier_pedagogique_catacombes.pdf_interactif-ilovepdf-compressed.pdf#page=31) guia el brocal, els anells de ferro i la sala circular. La cota de l’aigua, el nombre de barrots i la llum són estimacions. |

Les distàncies corresponen al traçat virtual. Les proves de **test/pilot.test.mjs** comproven les quatre fites, el pas pels pilars i la continuïtat en tots dos sentits. Les captures comparatives parteixen dels enquadraments reproduïbles de **src/pilot.ts**.

## Edició 0.2.1 · Ratolí i passes

Mou el ratolí per girar la càmera sense mantenir cap botó premut. Si el navegador limita el moviment del ratolí, acosta’l a la vora de la imatge per continuar girant i torna’l cap al centre per aturar el gir. A les escales de cargol, la vista segueix l’escala amb un marge de gir lateral. Si mires al voltant mentre segueixes el fil, la càmera et deixa uns segons per observar i s’orienta de nou cap al camí. Prem **P** per tornar al menú.

A **Controls i opcions**, el **Volum de les passes** es pot abaixar fins a zero independentment del volum general. El valor inicial és del 35 %. El joc alterna dotze fragments de la [gravació de Félix Blume a Freesound](https://freesound.org/people/felix.blume/sounds/705738/) (CC0). S’han suavitzat els cops i el cruixit de la grava. La sonoritat canvia lleugerament amb la velocitat, a les escales i a l’aigua. Les mostres editades es distribueixen a **src/footfalls.ts** i funcionen sense connexió.

## Edició 0.2 · Llum i materials

Entra a **Punt de partida**. Al final de la llista, a **Espais per observar**, pots anar directament a **L’alcova de la creu**, **La galeria inundada** o **La galeria baixa**. Són punts de partida dins la mateixa xarxa transitable. El canvi de lloc conserva les descobertes. Prem **C** per treure els indicadors sense perdre el feix de llum. Prem **F** per comparar l’escena amb la il·luminació fixa del recinte.

La disposició del mur de cranis, la creu de pedra, el Tonneau, el portal de l’ossari i els petits focus arran de terra s’inspiren en les [fotografies de les Catacumbes renovades de 2026](https://www.catacombes.paris.fr/sites/default/files/2026-04/Visuels%20Catacombes%20r%C3%A9nov%C3%A9es.pdf#page=2). El [recorregut filmat](https://www.youtube.com/watch?v=BZUPpXqRgUU) ha servit de referència per a l’aspecte dels camins, el contrast de llum, les conduccions i les inscripcions. Les imatges del museu i del vídeo s’han utilitzat per estudiar els espais. El joc reconstrueix els volums, les textures i la llum en temps real. La ubicació de la creu, l’estat d’inundació i les proporcions dels espais s’han interpretat a partir de les referències disponibles.

## Per entrar-hi

L’edició independent **El-fil-negre.html** s’obre directament amb un navegador d’escriptori amb WebGL 2. Conté el joc, els materials, el so ambiental, les passes i els tipus de lletra. La primera vegada tria **Punt de partida → Explorar les galeries** per començar al peu de l’escala. Per fer el descens complet, ves a **Punt de partida → Baixar des de la superfície**. Des d’aquest menú també pots saltar directament a una fita o començar en un dels vuit accessos.

**Perdre’m a les fosques** et deixa en un tram aleatori de les pedreres del joc sense mapa ni indicador de situació. La ratlla del sostre també desapareix. L’orientació es pot recuperar des de la pausa.

| Acció | Ordinador | Pantalla tàctil |
|---|---|---|
| Moure’s | W i S per avançar i recular, A i D per anar de costat, Maj per córrer | Comandament esquerre |
| Treure el cap | Q o E | Equip → Inclinar-se |
| Pujar al patinet o baixar-ne | R | Botó contextual |
| Mirar | Moure el ratolí sense clicar | Arrossegar amb el polze dret |
| Encendre o apagar la llanterna | F | Icona de la llanterna |
| Mostrar o amagar els controls | C | Icona del marc, després toca la imatge per tornar |
| Conduir | W per accelerar, S per frenar, ratolí o A i D per girar | Comandament esquerre |
| Llegir una fita o pujar per una sortida | R o Espai | Botó contextual |
| Consultar l’atles | M | Icona del mapa |
| Consultar el quadern | J | Plànol → Quadern |
| Mostrar o ocultar el minimapa | N | Controls i opcions |
| Seguir el fil o saltar una escala | G | Botó inferior dret |
| Pausa | P o Esc | Icona de pausa |

El mode automàtic recorre la visita en ordre. Per interrompre’l, camina o torna a prémer G. A les escales de cargol, avança per seguir el gir. En pujar, recular fins al peu de l’escala permet tornar a la xarxa. Es pot reduir el balanceig i regular la sensibilitat, el so i la intensitat del focus.

L’atles admet desplaçament i zoom, amb roda o dos dits. El nord és a dalt. El botó **Posició** elimina el marcador i el rastre, amaga el sector i torna a la vista general. **Carrers** canvia la capa de superfície. El registre del recorregut conserva com a màxim 6.000 mostres entre sessions. El navegador desa una partida independent per modalitat si permet l’emmagatzematge local. Començar una partida nova substitueix l’anterior de la mateixa modalitat. En sortir a la superfície pots reprendre l’exploració lliure o la visita curta amb el mateix quadern.

## Quina part correspon a la realitat

S’han modelat 18,26 km d’eixos al pla de joc. La visita cobreix 1.500 m seguits entre els dos extrems, a més de les escales inicial i final. Les onze fites segueixen la seqüència del fullet del museu. L’itinerari parteix del [plànol del museu de 2025, pàgina 7](https://www.catacombes.paris.fr/sites/default/files/2025-01/Privatisation%20Catacombes_Brochure%202025.pdf#page=7), del [fullet il·lustrat de visita](https://catacombes.paris.fr/sites/default/files/2018-12/pm_catacombes_depliant.pdf#page=2) i de les [adreces i distància publicades](https://www.catacombes.paris.fr/visiter/informations-pratiques). Per a les escales s’ha pres com a referència el [recompte de 131 i 112 graons](https://www.catacombes.paris.fr/lhistoire).

El plànol de visita és esquemàtic. El traçat manual, un cop aproximat als carrers, fa uns 1.104 m abans d’ajustar l’escala. Per assolir la distància publicada pel museu, s’ha aplicat un factor comú de 1,35868 a la xarxa i a la superfície. Les distàncies indicades en pantalla i al plànol són metres del joc. La xarxa superior simplifica les cruïlles amb variacions locals de terra i sostre. A partir de la 0.12 hi ha un segon pla fictici a la galeria XVII. La profunditat de 20 m de la interfície és una referència d’ambientació. La geometria, els nivells d’aigua, el mobiliari, les peces d’ossari i les inscripcions són aproximacions artístiques. La reproducció centímetre a centímetre requereix una topografia tridimensional addicional.

Les galeries exteriors reprenen les grans alineacions que s’observen a l’[atles de la Inspection Générale des Carrières](https://capgeo.maps.arcgis.com/apps/instant/media/index.html?appid=59873b0b206e4aefae712dc2cdda200c), als fulls 25-50 de 1985, 25-51 de 1995 i 25-52 de 2023. No s’hi incorporen les làmines originals. El joc combina èpoques, interpreta la continuïtat i afegeix enllaços, representats en terracota. Els punts A i B corresponen als extrems de la visita pública. Els altres sis accessos, les seves sortides i els seus noms són ficticis. Aquest atles serveix exclusivament per al joc.

Els contrastos entre galeries de roca i trams reforçats, els passos baixos, les sales i l’aigua s’inspiren en un [testimoni de r/cataphiles](https://www.reddit.com/r/cataphiles/comments/1slyhw1/looking_to_talk_with_someone_experienced_in_the/) i les descripcions de dues exploracions a YouTube, [7h en isolement dans les catacombes interdites de Paris](https://www.youtube.com/watch?v=ppTLUsSDqN4) i [I Enter The “Illegal” Catacombs Under Paris](https://www.youtube.com/watch?v=TOBl_DA-Plc). Aquests testimonis aporten ambientació. La posició dels elements no hi està verificada.

## PWA i desenvolupament

- Després de compilar el projecte, la carpeta **dist** conté la PWA. Amb Node.js 22.18 o superior, executa `node server.mjs` des de l’arrel i obre http://127.0.0.1:6374/ al mateix equip. Per servir-la en altres dispositius cal servir el contingut de dist per HTTPS. Després de la primera càrrega completa queda disponible sense xarxa. L’opció d’instal·lar-la depèn del navegador.
- Per reconstruir el joc amb Node, executa `npm ci`, `npm run check`, `npm test` i `npm run build`. Per crear també l’HTML independent, executa `node standalone.mjs` després de la compilació.
- El motor fa servir Three.js i Web Audio. La geometria es carrega per sectors de 14 m. La llanterna projecta ombres en temps real. La navegació utilitza els contorns de la planta, els suports i el pou. En dispositius poc potents, el tram de l’ossari pot exigir més recursos.
- **src/plan.ts** conté les línies, els contorns, les sales, les fites i els accessos. Cada línia té un tipus, una amplada i una sèrie de punts X i Z. Els tres primers trams formen la visita. Els tipus 0 i 1 corresponen a la pedrera i a l’ossari. El 2 indica galeria, el 3 tram humit, el 4 pas estret i el 5 enllaç de joc.
- Les dades preparades ja són al projecte. Per recalcular-les, amb Python 3.12 i Shapely 2.2, executa `python carto/trace.py` i `python carto/noms.py`. Executa `node carto/atlas.mjs` per regenerar el plànol vectorial. **carto/base.zip** conté també el primer inventari de les fites, anterior a la reconstrucció. Les posicions vigents són a **src/plan.ts**.
- Les proves comproven la continuïtat de la visita en passos de 10 cm, la transitabilitat dels eixos, els obstacles, les vuit entrades i la connexió entre ramals.

## Crèdits

Els carrers, topònims i adreces provenen de la Ville de Paris / Paris Data. Les bases derivades **src/surface.ts**, **src/noms.ts** i les dades geogràfiques de **carto/base.zip** es distribueixen sota [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Els vincles i l’abast dels extractes es detallen al fitxer LLEGIR.md inclòs a la base.

Materials de Poly Haven sota CC0, amb mapes de color i de normals. [Stone Block Wall](https://polyhaven.com/a/stone_block_wall), [Old Stone Wall 02](https://polyhaven.com/a/old_stone_wall_02), [Rock Face](https://polyhaven.com/a/rock_face), [Gravel Floor](https://polyhaven.com/a/gravel_floor), [Medieval Wall 02](https://polyhaven.com/a/medieval_wall_02), [Castle Wall Slates](https://polyhaven.com/a/castle_wall_slates) i [Brown Mud 02](https://polyhaven.com/a/brown_mud_02).

La textura dels extrems dels ossos inclou variacions de lluminositat extretes de [CatacombParis.jpg](https://commons.wikimedia.org/wiki/File:CatacombParis.jpg), de Samsonsol, sota CC0. El relleu frontal dels cranis deriva de [Skull – Realistic](https://commons.wikimedia.org/wiki/File:Skull_-_Realistic_by_Paul_Kotelevets,_Tonatiuh_de_San_Juli%C3%A1n_%28CC0%29.stl), de Blender Studio, Dan Ulrich, Paul Kotelevets, Tonatiuh de San Julián i Julien Kaspar, sota CC0. La mostra de profunditat ja és a **src/relief.ts**. Es pot regenerar des de l’arrel del projecte amb Python, NumPy i `python carto/cranium.py camí/al/model.stl`. El fitxer STL original no s’inclou al paquet. La llanterna, les inscripcions i la resta de la geometria es generen al joc. Les llicències de Three.js i de les tipografies són a **dist/licenses.txt**.
