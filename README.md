# Z latarenką na roraty

**[Zagraj online na GitHub Pages](https://wojciechciemski.github.io/Z-latarenk-na-roraty/)**

Zimowa platformówka w pixel arcie dla dzieci w wieku 5–11 lat. Wybierz jedną z siedmiu postaci i dotrzyj przez uliczkę, most i rynek do kościoła.

## Gra lokalna na komputerze

Otwórz plik `index.html` w przeglądarce. Wybierz postać strzałkami **←** i **→** lub przyciskami obok podglądu, a potem naciśnij **Graj**.

- **Spacja** lub **↑** pozwala przeskoczyć zaspę albo sanki.
- **↓** pozwala prześlizgnąć się pod niską gałęzią lub daszkiem.
- **Esc** wstrzymuje bieg. Przycisk **Dźwięk** wycisza muzykę i efekty.

Zbieraj zapałki, zanim zgaśnie latarenka. Latarnia w połowie każdego poziomu rozjaśnia drogę i zapisuje miejsce wznowienia w trakcie bieżącej gry.

## Gra lokalna na tablecie

Połącz tablet i komputer z tą samą siecią Wi-Fi. Na komputerze uruchom w folderze gry serwer Pythona.

```powershell
py -m http.server 8000 --bind 0.0.0.0
```

Wynik polecenia `ipconfig` pokaże adres IPv4 komputera przy aktywnej karcie Wi-Fi. Wpisz go w przeglądarce tabletu w formacie `http://ADRES-IP:8000`. Obróć tablet poziomo i używaj przycisków **Skok** i **Ślizg** na planszy. Po zakończeniu zamknij serwer klawiszami **Ctrl+C**.

## Publikacja na GitHub Pages

Umieść pliki w katalogu głównym gałęzi przeznaczonej do publikacji. W ustawieniach repozytorium otwórz **Pages**, wybierz **Deploy from a branch**, wskaż tę gałąź i folder **/(root)**. Strona uruchamia się bez osobnego procesu budowania. [Dokumentacja GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Muzyka

- „Wintery loop” — Emma_MA. Podkład wszystkich trzech poziomów. [Źródło](https://opengameart.org/content/wintery-loop) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)
- „First Snow” by Scott Buckley — released under CC-BY 4.0. Utwór odtwarzany od wejścia do kościoła. [scottbuckley.com.au](https://www.scottbuckley.com.au/library/first-snow/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
