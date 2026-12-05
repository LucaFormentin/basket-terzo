# Piano di sviluppo

Registro di cosa implementare. Le voci spuntate sono già nel codice.

Decisioni:

- L’accesso admin/ospite resta un flag in `sessionStorage`.
- Password nel repo e rules di Firebase non fanno parte di questo ciclo.

## Bug

- [x] **Un update su un giocatore già eliminato ricrea un nodo incompleto e blocca tutta la rosa.** `updatePlayer` non scrive se il nodo non ha `_id`. Se il giocatore non c’è, l’API risponde 404. `getPlayer` salta i record non validi, così un nodo rotto non svuota la lista.
- [ ] **Le API di creazione non validano il body.** La creazione giocatore ora usa `PlayerBaseInfoSchema` e risponde 400. [`src/app/api/fines/create/route.ts`](src/app/api/fines/create/route.ts) fa ancora solo un cast: un record malformato può far fallire la lettura del catalogo.
- [x] **Pagare e cancellare la stessa multa possono sovrascriversi.** Pay e delete passano da una transazione su `finesList`. Se la multa non c’è, l’API risponde 404. I due pulsanti della riga restano disabilitati finché la richiesta non finisce.
- [x] **Un doppio tap su Seleziona assegna la multa due volte.** Il bottone in [`AddFineDialog.tsx`](src/app/(routes)/lista-multe/@modals/(.)aggiungi-multa/AddFineDialog.tsx) si blocca al primo tap, fino a successo o errore.
- [x] **Il flag globale dei conteggi è uno solo per tutti i giocatori.** Il contesto con `isUpdated` è stato rimosso. I pallini leggono `stillToPay` e il totale della riga. Dopo paga, elimina o assegna si invalidano `playersInfo` e la cronologia di quel giocatore.
- [x] **Lo storico ordina l’array della cache di React Query.** `sortFinesUnpaidFirst` copia la lista prima di ordinare. L’ordine resta «non pagate prima».
- [x] **Numero di maglia `0` e nomi vuoti passano dall’update.** Creazione e modifica usano lo stesso schema: nomi non vuoti dopo il trim, maglia intera da 1 in su. Le API rispondono 400 e non scrivono. I giocatori già salvati con maglia `0` o nome vuoto restano in lista, così si possono correggere.
- [x] **La data della multa segue il fuso del server.** La data salvata è il giorno di calendario `Europe/Rome`, in formato `YYYY-MM-DD`. Alle 00:30 in Italia non finisce più sul giorno prima.
- [x] **Un refetch fallito sostituisce una lista che ha già i dati.** L’errore a tutta pagina compare solo se non c’è cache. Con dati già caricati la lista resta e compare un toast. Vale per la rosa, Gestisci giocatori, Gestisci multe e la cronologia.

Cassa, collegata al testo libero della penitenza.

- [x] **`parseInt` sul testo della penitenza conta importi sbagliati.** La cassa e l’ordine del catalogo usano `amount` se c’è, altrimenti un parser che accetta solo un importo. `5 giri` vale 0, `€10` vale 10, `10,50 €` vale 11. Un testo non parsabile vale 0.
- [x] **Modificare o cancellare una multa di catalogo non tocca le copie già assegnate.** Il catalogo è la fonte delle multe non pagate con lo stesso `fineId`: un update le allinea, una delete le toglie. Le multe già pagate restano. L’operazione non è atomica su tutti i giocatori: se un passaggio fallisce a metà, catalogo e rosa possono divergere.

## Funzionalità

- [x] **Conteggi affidabili sulla lista.** I numeri restano quelli dell’ultimo caricamento riuscito anche durante il refetch. `get-history` parte solo quando la riga è aperta. L’errore della cronologia resta nell’area espansa.
- [x] **Paga ed elimina con nome accessibile, conferma e blocco durante la richiesta.** Prima dell’azione la riga chiede conferma, con Annulla e Segna pagata oppure Elimina. Durante la richiesta i pulsanti restano disabilitati. Il toast di successo arriva solo se la chiamata va a buon fine.
- [x] **Dialog «Aggiungi multa» con giocatore, importo, stato vuoto e stato di errore.** Il dialog mostra nome e cognome e l’importo di ogni multa. Catalogo vuoto o in errore ha un messaggio in italiano. Il successo chiude con un toast. `/lista-multe/aggiungi-multa` è una pagina vera e riusa lo stesso dialog; dalla lista si apre ancora in overlay.
- [x] **Cassa con caricamento, errore e bottone Aggiorna disabilitato mentre la richiesta è in corso.** Il primo caricamento e l’errore senza dati non mostrano più `... €`. Se un aggiornamento fallisce ma i totali ci sono già, restano visibili e compare un toast. «Aggiorna Cassa» è disabilitato mentre la richiesta è in corso.
- [x] **Importo numerico sul catalogo.** Il form chiede gli euro come numero intero. In salvataggio restano `amount` e la penitenza mostrata come `10 €`.
- [ ] **Login con errore in italiano sul campo password**, label, `autoComplete` e «Torna alla home» come bottone. Oggi l’errore è l’oggetto `errorMap` stampato in inglese.
- [ ] **Home se la sessione c’è già: Continua ed Esci.** Oggi Ospite sovrascrive un admin già loggato, e il tab Home del footer è il punto in cui succede. Logout che pulisce `sessionStorage`.
- [ ] **Niente schermata «Verifica accesso...» a ogni ingresso** se il ruolo è già in `sessionStorage`.
- [ ] **Impostazioni ospite con una riga che spiega perché Gestisci multe e Gestisci giocatori non ci sono.**
- [ ] **Lista vuota con il passo successivo.** Admin: link a Gestisci giocatori. Ospite: «Nessun giocatore in rosa.»
- [ ] **Validazione sul campo** per numero di maglia e nome multa, al posto del toast generico «Errore nella creazione…».

## Grafica

Già a posto, e da non rifare: editor di giocatori e multe (riga compatta, modifica inline, elimina con conferma), footer flottante con blur e safe area, tema scuro e pulsanti a pillola, card della cassa, chip Pagata / Da pagare nello storico.

- [x] **Conteggi sulla lista.** I chip con la scritta «Da pagare» e «Pagate» sono stati tolti: tornano i pallini con il solo numero. La colonna resta `max-w-md`, come il footer.
- [x] **Stesso raggio del footer su card, input e dialog.** Storico, form di impostazioni, voci del menu e dialog usano `rounded-2xl`.
- [x] **Titolo di pagina** su Multe e Impostazioni, link Indietro sulle sottopagine, `<html lang="it">` in [`src/app/layout.tsx`](src/app/layout.tsx).
- [x] **Nello storico, importo e data formattata.** La data `YYYY-MM-DD` si legge in italiano e l’importo sta accanto al nome. Il dialog di assegnazione è a tutta larghezza su telefono, con gli stessi bordi delle altre card.
- [x] **Skeleton delle card** al posto della sola `LinearProgress` e del testo di caricamento in cassa. La slide `x: 1000` del menu Impostazioni non c’è più. La home rispetta `prefers-reduced-motion`.
- [x] **Errore di login sotto il campo**, in italiano, con `role="alert"` e focus visibile. Le regole di [`home-panels.css`](src/components/Homepage/home-panels.css) valgono solo per `.panel-container`.
- [x] **Icona Ospite.** `PersonRounded` al posto di `AccessibilityRounded`.
- [x] **Etichetta «Impostazioni» intera** sulla barra: niente `min-w-0` che la tagliava, etichetta su una riga.

## Fuori da questo ciclo

Il ruolo resta un flag in `sessionStorage` e le route di scrittura non controllano l’admin.

- Le mutation sono chiamabili senza login; paga, elimina e assegna sono GET.
- Email, ciphertext e chiave AES stanno nello stesso file `credentials.ts`.
- `verify-user` risponde con `Response.error()` invece di un 401, e non emette un cookie di sessione.

## Ordine proposto

1. Integrità: resta la validazione del body in creazione multa. Il resto del punto, inclusa la validazione giocatore, è fatto.
2. Lista e dialog: conteggi, conferme, pagina aggiungi-multa e stati della cassa sono fatti.
3. Importo numerico in catalogo: fatto. Le multe non pagate seguono il catalogo; le pagate restano lo storico.
4. Sessione in pagina (continua / esci) e testi di login, senza cambiare il modello di auth.
5. Grafica della lista, titoli, raggi e skeleton: fatto.

Del punto 1 resta aperta la validazione del body in creazione multa.
