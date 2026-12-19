# Better ACSIS

A Chrome extension that gives ACSIS pages a cleaner, responsive layout while keeping their original forms and page content. Use the switch in the top bar to return to the legacy appearance at any time.

The modern theme follows the [Algonquin College website](https://www.algonquincollege.com/) with Metropolis typography and the College's green, teal, and charcoal palette ([visual identity standards](https://www.algonquincollege.com/acmarketing/files/2024/06/AC-Brand-Reference-Sheet_Colours.pdf#page=1)). The toolbar uses the College mark from the main site's [home logo asset](https://s7494.pcdn.co/wp-content/themes/ac-2017/images/AC_HomeLogoBlog.png). Modern mode uses the favicon set declared by that site; Legacy restores ACSIS's original favicon. The extension keeps ACSIS forms and actions working, while refreshing the navigation and page layout; the existing footer and its links stay visible. It runs only on `acsis.algonquincollege.com` and applies changes in your browser without sending page content anywhere.

The `icons` directory contains Chrome's 16, 32, 48, and 128 pixel extension icons, derived from the [main-site favicon](https://s7494.pcdn.co/wp-content/themes/ac-2017/images/favicons/favicon.ico?v=xQd5vya3e2). `assets/` contains the official favicon files, the College mark, and the Metropolis font files used by the site's [theme](https://s7494.pcdn.co/wp-content/themes/ac-2017/fonts/metropolis/css/fonts.css?ver=1.0). The font's SIL Open Font License is included at `assets/fonts/OFL.txt`.

## Install in Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Select **Load unpacked** and choose this project folder.
4. Open or refresh an ACSIS page.

Chrome stores the selected appearance with the extension, so the choice is remembered across ACSIS pages.
