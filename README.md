# Lesson Path

A small, dependency-free engine for a playful lesson path for children aged 3–8. The demo content teaches six English words with a fox guide, with the interface in Russian or Kazakh.

**Live demo:** https://lesson-path.vercel.app

**Status:** early demo. Progress is stored in the browser; there is no server.

## This is only the beginning

This demo is the first small step. The goal is an engine that lets a teacher or parent turn their own words into a friendly lesson path, without writing code.

**Planned, not built yet:**

- more units, words and activity types;
- longer stories with questions between the pages;
- recorded voice in addition to the browser voice;
- a parent view with the child's progress;
- content in a simple data file, so new languages and topics are easy to add;
- saving progress across devices.

Ideas, issues and contributions are welcome.

## What the engine does

- Steps on the path unlock one by one; finished steps can be replayed.
- Four activity types: listen and find, drag to the mascot, colours, first letters.
- Short stories with a question at the end; tap a line to hear it.
- Choose, check, continue — no lives or penalties; a missed word comes back once.
- Speech uses the browser's built-in voice.
- Respects the "reduced motion" system setting.

## Run it

```bash
python3 -m http.server 8110 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8110/>.

## Add your own content

Words and units are listed in `lesson.js` (`TOPICS`), `duo.js` (`UNITS`) and `app.js`. Each word needs a picture at `assets/word-<name>.svg`.

## Credits

Font: Rubik, SIL Open Font License (`assets/rubik-OFL.txt`).

## License

MIT, see [LICENSE](LICENSE). The Rubik font keeps its own license.
