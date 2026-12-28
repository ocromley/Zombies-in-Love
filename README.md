# Zombies-in-Love
stories (like an ongoing blog)
ZOMBIES IN LOVE (?) — website
================================

HOW TO VIEW
-----------
Open "index.html" in any web browser (double-click it).
No server or internet required (internet only improves fonts).
Each story opens on its own page, with a unique story URL.
The story list shows four stories per page and adds numbered navigation
automatically as more stories are added.

HOW TO ADD A NEW STORY (permanent, for all visitors)
----------------------------------------------------
1. Open "stories.js" in a text editor.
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

OWNER-ONLY STORY DRAFTS
-----------------------
The "+ Add Story" page is protected by an owner password. Only the
owner should unlock it in the browser. Drafts are stored in that
browser's localStorage — they won't appear for other visitors until
they are added to stories.js.

Note: a password in a static website is a convenience barrier, not
strong security. Anyone with access to the website files can inspect
it. For real account security, the site needs server authentication.

STRUCTURE
---------
index.html          the site
story.html          individual story page
style.css           styling
stories.js          <-- your stories live here
main.js             site logic
assets/             images