# Design principles

**One idea: a place is a floor of tiles.** One tile stands for one part of the place. A tile that has lifted
needs a look.

1. **Two materials only.** Encaustic tiles for parts of a place, and clear glass for things that float (bars,
   sheets, notices). Don't add a third.
2. **Condition colour is only ever a small mark**, and always comes with its word and symbol: ● Good, ▲ Fair,
   ■ Poor, ✖ Critical. Never colour alone.
3. **One solid main button per screen.** Everything else is an outline or a link.
4. **Easy to read first.** Atkinson Hyperlegible, 18px body. Aim for nothing under 16px; some older small
   labels still are, so don't add more. Text contrast at least 4.5 to 1, touch targets at least 44px, and a focus
   ring you can see. Check every design on both phone and laptop.
5. **Same part, same tile.** A part's tile comes from its name and must not change between visits.
6. **Calm motion.** Movement shows something being laid, lifted or handed over. All of it stops under reduced
   motion.
7. **Tools stay quieter than the site.** Playful tiles belong on the public pages, not in the logbook, the
   report form or the demo.
8. **One signature tile per page.** Landing is the black and gold diamond, Tools the cream and blue star, Research
   the plum diamond, Roadmap the apricot and celadon quarter circles.
9. **Nothing sits on top of the words**, and no black sidebars.
10. **Label demo content honestly.** "Illustrative" for grades a report didn't give, "prepared in advance" for AI
    results that aren't live.
11. **A check is an app screen.** On a phone it fills the screen, and a result is short blocks, not paragraphs.

Colours, type sizes and spacing live at the top of `assets/landing.css` and `assets/tools.css`. Use those
values rather than new ones. Both have a dark theme: check it.
