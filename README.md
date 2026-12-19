# Arrels

Aplicació web pública per editar arbres familiars compartits. La pàgina es publica amb GitHub Pages i guarda el document complet en un full de Google mitjançant un Web App d'Apps Script.

## Publicació

El lloc està configurat al repositori `juatafe/arbre` i es publica des de la branca `main`:

https://juatafe.github.io/arbre/

## Connectar Google Sheets

No cal configurar OAuth ni un `redirect_uri`.

1. Obri el full `arbre`.
2. Vés a **Extensions > Apps Script**.
3. Substitueix el contingut de `Code.gs` per [`apps-script/Code.gs`](apps-script/Code.gs). El codi actual apunta directament al full amb l'identificador configurat en `SPREADSHEET_ID`; també pot funcionar com a projecte independent.
4. Tria **Desplega > Desplegament nou**.
5. Selecciona **Aplicació web**.
6. Configura **Executa com a: jo** i **Qui hi té accés: qualsevol persona**.
7. Autoritza el projecte quan Google ho demane.
8. Copia l'URL del desplegament que acaba en `/exec`.
9. Enganxa-la a `backendUrl` dins de [`shared-config.js`](shared-config.js) i publica el canvi a GitHub.

El projecte desplegat actual usa la versió 1 i es publica a la URL configurada en `shared-config.js`.

En obrir l'aplicació, si el full no té dades, la versió inclosa en `index.html` s'hi copiarà automàticament. Les següents modificacions es sincronitzaran amb totes les persones que tinguen la mateixa URL.

Les pestanyes `Pachés-Juan`, `Talens · Enguix` i `Talens Pachés` estan relacionades amb identitats compartides. `Pachés-Juan` és l'arbre de referència per les dades i els parentius que coincideixen; un canvi en una fitxa existent o en els seus vincles es propaga a les altres pestanyes on aparega la mateixa persona. Les posicions gràfiques i les branques de color són independents en cada arbre. A Talens · Enguix, els descendents reben una branca segons els seus cognoms i els cònjuges incorporats duen la branca `Casats`.

Si canvies `Code.gs` més endavant, fes un nou desplegament o actualitza'n la versió. L'URL `/dev` no és adequada per als usuaris de la web.

## Emmagatzematge

- La pestanya `Arrels_dades` es crea automàticament en el full.
- El JSON es divideix en fragments de 35.000 caràcters per evitar el límit per cel·la de Google Sheets.
- Cada escriptura usa `LockService` i comprova una revisió per detectar canvis simultanis.
- El navegador conserva una còpia local i mostra clarament els errors o conflictes.
- Si no hi ha `backendUrl`, l'aplicació continua funcionant només amb `localStorage`.

## Seguretat i privadesa

La configuració “qualsevol persona” fa que l'endpoint puga llegir i escriure el document sense iniciar sessió. Això és necessari perquè tots els visitants editen, però significa que qualsevol persona que conegua l'URL del connector pot accedir-hi. GitHub Pages també és públic.

No uses este mode per a informació molt sensible. Si cal limitar l'accés per persona, cal implementar autenticació i regles d'autorització, per exemple amb Supabase o Firebase.
