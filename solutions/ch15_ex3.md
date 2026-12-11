# Exercise 3 of chapter 15: which bundled plugin asks for approval

Needs a running Orca; it costs nothing and installs nothing.

## Steps

The two folders live inside the Orca app, under `Contents/Resources/plugins/launch/`. On a Mac with Orca in `/Applications`:

```
cd books-orca
sh ch15/plugin-look.sh /Applications/Orca.app/Contents/Resources/plugins/launch/stablyai.orca-github-vscode-theme
sh ch15/plugin-look.sh /Applications/Orca.app/Contents/Resources/plugins/launch/stablyai.orca-multipass-recipes
```

Change the path if your Orca is somewhere else. The script prints the plugins your Orca has, then its catalogs, then what the folder asks for.

## Answer

The GitHub theme plugin is `data`. Validate says "Content only (themes, icons, syntaxes, translations); nothing runs." and ends with "Content only: loads without approval."

The Multipass recipes plugin is `declarative`. Validate says it "Runs Orca actions you could run yourself through the commands, shortcuts or VM recipes it declares", lists `adds vmRecipes: recipes/ubuntu-lts.json`, and ends with "Loading or enabling it needs `--approve <fingerprint>`; Orca prints the fingerprint." So the second one needs --approve, and the first does not.

The reason is what each can do. A theme is content, so there is nothing to run. The recipes plugin declares commands that Orca would run, so Orca asks you to approve them first, and the fingerprint ties your approval to this version and these files.

## What we saw

Our own run of this exercise is Output 15.6 in section 15.4. Your plugin list may hold more than two plugins if you installed some; the two folders give the same answers anyway.
