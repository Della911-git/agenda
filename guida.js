// Contenuti generali per eta' (mesi compiuti). Non sostituiscono il pediatra.
// v:1 = si puo' trasformare in appuntamento.
const GUIDA=[
{da:0,a:2,t:'I primi 2 mesi',c:[
 ['pediatra','Scelta del pediatra e prima visita','Se non già fatto: iscrizione al SSN e primo bilancio di salute.',1],
 ['anche','Ecografia delle anche','Di solito tra le 6 e le 8 settimane. I tempi cambiano per zona: chiedi al pediatra se e quando prenotarla.',1],
 ['vitd','Vitamina D ogni giorno','In genere consigliata per tutto il primo anno, nella dose indicata dal pediatra.'],
 ['nanna','Nanna sicura','A pancia in su, su un materasso rigido, senza cuscini, paracolpi o peluche. Stanza fresca e senza fumo.'],
 ['peso','Peso regolare','Una volta a settimana, o come dice il pediatra: pesarla ogni giorno crea solo ansia.'],
 ['screening','Esiti degli screening neonatali','Udito, riflesso rosso e screening metabolico: controlla che siano nel libretto.'],
 ['inps','Pratiche: assegno unico e bonus','Aggiorna la domanda di assegno unico e verifica sul sito INPS i bonus attivi e le scadenze.'],
 ['pertosse','Vaccini di chi le sta vicino','Pertosse e influenza per genitori e nonni: chiedi al medico.']]},
{da:2,a:4,t:'Da 2 a 4 mesi',c:[
 ['bil2','Bilancio di salute','Crescita, sviluppo e dubbi sui vaccini.',1],
 ['pancia','A pancia in giù da sveglia','Pochi minuti più volte al giorno, sempre sotto gli occhi di un adulto.'],
 ['sguardo','Sorride e segue con lo sguardo','Annota le prime volte nel diario. Se qualcosa non ti convince, parlane col pediatra.'],
 ['nido','Iscrizione al nido','Se vi serve, informatevi ora: i bandi spesso chiudono in primavera.']]},
{da:4,a:6,t:'Da 4 a 6 mesi',c:[
 ['bil4','Bilancio di salute','Buon momento per parlare di svezzamento.',1],
 ['svezz','Prepararsi allo svezzamento','In genere intorno ai 6 mesi, quando sta seduta con poco sostegno ed è curiosa del cibo.'],
 ['cadute','Attenzione alle cadute','Inizia a rotolare: mai da sola su fasciatoio, letto o divano.'],
 ['disostr','Corso di disostruzione pediatrica','Meglio farlo prima dello svezzamento, anche per i nonni.',1]]},
{da:6,a:9,t:'Da 6 a 9 mesi',c:[
 ['bil6','Bilancio di salute','',1],
 ['cibi','Nuovi alimenti','Segna nel diario quelli introdotti e le eventuali reazioni. Niente miele prima dei 12 mesi.'],
 ['denti','Primi dentini','Dal primo dente: spazzolino morbido e dentifricio al fluoro, nella quantità indicata dal pediatra.'],
 ['casa','Casa a prova di gattonamento','Prese, spigoli, scale, detersivi e farmaci fuori portata.']]},
{da:9,a:12,t:'Da 9 a 12 mesi',c:[
 ['bil9','Bilancio di salute','',1],
 ['gesti','Gesti e prime sillabe','Lallazione, ciao con la mano, risponde al nome.'],
 ['tavola','A tavola con voi','Pezzi morbidi e della misura giusta; acqua in bicchiere.']]},
{da:12,a:24,t:'Da 1 a 2 anni',c:[
 ['bil12','Bilanci di salute del secondo anno','',1],
 ['passi','Primi passi','La maggior parte cammina entro i 18 mesi: se no, parlane col pediatra.'],
 ['parole','Prime parole','Leggere insieme ogni giorno aiuta molto.'],
 ['schermi','Niente schermi','Sconsigliati sotto i 2 anni.']]},
{da:24,a:36,t:'Da 2 a 3 anni',c:[
 ['bil24','Bilancio di salute','',1],
 ['frasi','Frasi di due o più parole','Se parla ancora poco, chiedi al pediatra.'],
 ['vasino','Via il pannolino','Quando mostra di essere pronto, senza fretta.'],
 ['materna','Iscrizione alla scuola dell\'infanzia','Di solito a gennaio, per settembre.']]},
{da:36,a:48,t:'3 anni',c:[
 ['bil36','Bilancio di salute','',1],
 ['vista','Controllo della vista','Consigliato intorno ai 3-4 anni, anche senza disturbi.',1],
 ['dentista','Prima visita dal dentista','Per abituarsi e controllare i dentini.',1]]},
{da:48,a:60,t:'4 anni',c:[
 ['bil48','Bilancio di salute','Chiedi al pediatra quando è previsto il prossimo.',1],
 ['vista','Controllo della vista','Se non l\'ha ancora fatto è il momento giusto: un occhio pigro si cura meglio da piccoli.',1],
 ['dentista','Controllo dal dentista','Una volta l\'anno. Denti lavati due volte al giorno, con l\'aiuto di un adulto.',1],
 ['parla','Come parla','A 4 anni dovrebbe farsi capire anche dagli estranei. Se no, parlane col pediatra.'],
 ['sonno','Sonno','In media 10-13 ore al giorno, compreso l\'eventuale riposino.'],
 ['moto','Movimento e acquaticità','Gioco attivo ogni giorno; un corso di nuoto è un\'ottima idea.'],
 ['fratello','Tempo tutto suo','Con una sorellina appena arrivata, anche 10 minuti al giorno solo con lui contano molto.'],
 ['auto','Seggiolino auto','Controlla altezza e peso massimi del modello che usate.']]},
{da:60,a:72,t:'5 anni',c:[
 ['bil60','Bilancio di salute dei 5-6 anni','',1],
 ['primaria','Iscrizione alla primaria','Di solito a gennaio dell\'anno in cui compie 6 anni.'],
 ['dentista5','Controllo dal dentista','Arrivano i primi denti definitivi.',1]]},
{da:72,a:216,t:'Dai 6 anni',c:[
 ['bil72','Bilanci di salute','Chiedi al pediatra le prossime date.',1],
 ['dentista6','Dentista e vista','Un controllo l\'anno.',1],
 ['sport','Certificato sportivo','Da rinnovare ogni anno se fa sport.',1]]}];
// Calendario Regione Lombardia, agg. agosto 2026. da/a in mesi: periodo previsto.
const VACCINI=[
 ['rsv','Anticorpo contro RSV (nirsevimab)','Una dose nel primo inverno. Spesso proposto già in ospedale: controlla il libretto.',0,12],
 ['esa1','Esavalente, 1ª dose','Dal 61° giorno di vita.',2,3],['pn1','Pneumococco, 1ª dose','Insieme all\'esavalente.',2,3],
 ['mb1','Meningococco B, 1ª dose','',2,4],['rota','Rotavirus (orale)','2 o 3 dosi secondo il prodotto. Si può iniziare solo nelle prime settimane: non rimandare.',2,5],
 ['esa2','Esavalente, 2ª dose','',4,5],['pn2','Pneumococco, 2ª dose','',4,5],['mb2','Meningococco B, 2ª dose','',4,6],
 ['esa3','Esavalente, 3ª dose','',10,12],['pn3','Pneumococco, richiamo','Una dose in più con alcuni vaccini.',10,12],
 ['mprv1','Morbillo, parotite, rosolia, varicella, 1ª dose','',12,15],['acwy','Meningococco ACWY','',12,15],['mb3','Meningococco B, richiamo','',12,16],
 ['dtp4','Difterite, tetano, pertosse, polio: richiamo','',60,84],['mprv2','Morbillo, parotite, rosolia, varicella, 2ª dose','',60,84]];
