# Zombies-in-Love
stories (like an ongoing blog)
ZOMBIES IN LOVE (?) — website
================================

HOW TO VIEW
-----------
Open "index.html" in any web browser (double-click it).
No server or internet required (internet only improves fonts).

HOW TO ADD A NEW STORY (permanent, for all visitors)
----------------------------------------------------
1. Open "js/stories.js" in a text editor.
2. Copy one of the existing story blocks (from "{" to "},").
3. Paste it after the last block and change:
   - slug    -> unique name, lowercase, no spaces, e.g. "the-second-interview"
   - title   -> your story title
   - date    -> "YYYY-MM-DD"
   - image   -> "assets/your-image.png" (put the image in the assets folder),
                or "" for no image
   - paragraphs -> one line per paragraph, like:
        { t: "p", x: "Your paragraph text here." }
     Use { t: "q", x: "..." } for an indented quoted block (like Jay's email).
4. Save the file and refresh the browser. Done!

QUICK DRAFTS (browser only)
---------------------------
Use the "+ Add Story" page on the site. Drafts are stored in that
browser's localStorage — handy for writing, but they won't appear
for other visitors until added to js/stories.js.

STRUCTURE
---------
index.html          the site
css/style.css       styling
js/stories.js       <-- your stories live here
js/main.js          site logic
assets/             images