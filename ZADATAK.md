# Recepti – pretraga i dodavanje

Vežba za P3: Docker 5, Next.js 15, Git 5 · Vreme za izradu: 60 minuta

## Preduslovi

1. `username` je u formatu xyaaaabbbb (x – prvo slovo imena, y – prvo slovo prezimena, aaaa – godina upisa, bbbb – broj indeksa). Primer: **pg20220043**. Gde god u tekstu piše **username**, uneti svoj.
2. Sa udaljenog repozitorijuma klonirati strukturu projekta:

   ```bash
   git clone https://github.com/aleksawashere/p3-zadatak14-recepti.git
   ```

3. Pre bilo kakve izmene kreirati granu **username-resenje**. Na svom GitHub nalogu kreirati **prazan javni** repozitorijum **recepti-username**.
4. Potrebne informacije:
   1. Port kontejnera aplikacije: 3000
   2. Port na lokalnoj mašini: 8080
   3. Kategorije već rade. Početna stranica prikazuje komponentu RecipesClient i prosleđuje joj kategorije.
   4. Adresa API_URL ostaje localhost:3000, jer se koristi unutar kontejnera. Tipovi su u `src/shared/types.ts`.
5. **NAPOMENE:** Ako aplikacija nije pokrenuta u trenutku provere, zahtevi 4–8 nose 0 poena.
6. **Uspešno urađen zadatak će imati: 1 imidž, 2 kontejnera, 1 imenovani volumen i 1 mrežu**
7. **Nakon završenog zadatka:**
   1. Pokrenuti skriptu checkit-recepti.sh komandom

      ```bash
      chmod +x checkit-recepti.sh
      sudo ./checkit-recepti.sh username
      ```

   2. Primer: **sudo ./checkit-recepti.sh pg20220043**

## Zahtevi

### Docker (5 poena)

**Zahtev 1** (1 p.) Dopuniti **Dockerfile**: prvo paketi (package.json i package-lock.json), pa ostatak projekta. Dokumentovati port. Za pokretanje koristiti **npm run dev** (oblik niza).

**Zahtev 2** (3 p.) Kreirati **compose.yaml**. Naziv aplikacije je **username-recepti**, a servisi su web i database.

1. Servis **web**:
   1. imidž **username-web** iz Dockerfile-a, kontejner **username-app**
   2. env fajl `./env/web.env`, port iz preduslova
   3. volumeni: projekat na `/app`, i posebno `/app/node_modules` i `/app/.next`
   4. pokreće se tek kada je baza **zdrava**
2. Servis **database**:
   1. imidž **postgres:17**, kontejner **username-baza**, env fajl `./env/database.env`
   2. volumen username-pgdata:/var/lib/postgresql/data
   3. provera: pg_isready -U student -d recepti
3. Oba servisa su na mreži čiji je naziv eksplicitno definisan u formatu **username-mreza**.
4. U `env/web.env` (DATABASE_URL) za host postaviti ime kontejnera baze.

**Zahtev 3** (1 p.) Pokrenuti aplikaciju Docker Compose-om u **detached** modu. U kontejneru web izvršiti npm skripte **db:migrate** i **db:seed**.

### Next.js (15 poena)

**Zahtev 4** (3 p.) U `src/db/schema.ts` kreirati tabelu **recipes**, pa generisati i primeniti migraciju.

| Polje | Kolona | Tip i pravila |
|---|---|---|
| id | id | uuid, primarni ključ, generiše se automatski |
| title | title | tekst do 150 znakova, obavezno |
| minutes | minutes | ceo broj, obavezno |
| vegan | vegan | logička vrednost, podrazumevano false, obavezno |
| categoryId | category_id | uuid, obavezno, spoljni ključ ka categories |
| createdAt | created_at | datum i vreme, podrazumevano trenutno vreme |

**Zahtev 5** (3 p.) Kreirati **GET /api/recipes** (`src/app/api/recipes/route.ts`).

1. Vraća recepte sortirane po nazivu, sa poljima id, title, minutes, vegan i category (**ime** kategorije).
2. Parametar **?categoryId=** vraća samo recepte te kategorije, a **?q=** samo one čiji naziv sadrži taj tekst (bez razlike velikih i malih slova, npr. **ilike**).

**Zahtev 6** (3 p.) U istom fajlu kreirati **POST**, koji prima title, minutes, vegan i categoryId.

1. Naziv je prazan, vreme nije pozitivan ceo broj ili kategorija nije zadata: **400** i poruka u polju error.
2. Kategorija ne postoji: **404** i { error: "Kategorija ne postoji" }.
3. Uspešan upis: **201** i nov recept.

**Zahtev 7** (3 p.) U komponenti **RecipesClient** učitati recepte pomoću **useEffect**.

1. Polje za pretragu i izbor kategorije (prva opcija **Sve kategorije**).
2. Lista se ponovo učitava sa /api/recipes kada se promeni pretraga ili kategorija, sa parametrima q i categoryId.
3. Ako recepata nema, prikazati **Nema recepata.**

**Zahtev 8** (3 p.) Kreirati komponente u `src/components`:

1. **RecipeCard** (title, minutes, vegan, category): naziv, kategorija, vreme u obliku **25 min** i oznaka **Vegan** samo za veganske recepte. RecipesClient njome prikazuje svaki recept.
2. **RecipeForm** (categories, onCreated): forma sa dugmetom **Dodaj recept**. Šalje POST. Neuspeh: prikazuje error. Uspeh: prazni polja i poziva onCreated(), pa se lista ponovo učitava.

### Git (5 poena)

**Zahtev 9** (2 p.) Sav rad sačuvati na grani **username-resenje**, u **najmanje 3 commit-a**.

**Zahtev 10** (3 p.) Remote **origin** podesiti na svoj repozitorijum recepti-username i uraditi **push** grane. Poslednji commit mora biti isti lokalno i na GitHub-u.

