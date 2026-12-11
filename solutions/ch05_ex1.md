# Exercise 1 of chapter 5: what changed, and what the job named

Make a scratch repository beside your clone of the book's code, with two committed files, and change them without committing:

    $ mkdir scratch && cd scratch
    $ git init -b main
    $ mkdir src
    $ printf 'export const one = 1\n' > src/app.ts
    $ printf 'scratch\n' > README.md
    $ git add -A && git commit -m "Seed"
    $ printf 'export const two = 2\n' >> src/app.ts
    $ printf 'export const three = 3\n' > src/new.ts
    $ printf 'scratch\n\nA line the job never asked for.\n' > README.md

Then run the script from your clone, by its path. With the clone beside the scratch folder, the run and its output were:

    $ node ../books-orca/scripts/review.ts "Edit src/app.ts and add src/new.ts."
     M README.md  +2 -0  (not named in the job)
     M src/app.ts  +1 -0
    ?? src/new.ts  +1 -0  (new file)

The first column is what git says about the file: `M` for changed, with the letter in the second place when the change is not staged, and `??` for a file that is not in git yet. The two counts are what `git diff HEAD --numstat` gives for that file: its added and its deleted lines. A file that is not in git yet has no row there, so the script makes one and counts all of its lines as added.

A file the job never named is the one to open first. Here the README gained two lines nobody asked for. The script knows a named file by its slash and its extension, so a job that says only `README.md` names nothing. When the job names no path at all, the script adds no mark, since it cannot tell what you expected. Run it once more with `Tidy the project.` as the job: the same three files, and `(new file)` is the only mark left, since the job names no path.
