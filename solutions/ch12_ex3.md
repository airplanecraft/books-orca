# Exercise 3 of chapter 12: make a bot, set it to ask, and read it back

This exercise is done in Orca and has no offline solution. We did not run it as written: the screen of the Mac we recorded on was locked, and a bot can be made only by pressing Create in Orca's window (section 12.1). So we have no output of `orca bot list` with a bot in it to show you. The steps come from Orca's documentation and the help of the commands.

Setup: Orca running, with DeepSeek Harness signed in (chapter 2). Making the bot may start a first turn on your agent (the documentation says a new bot greets you); we did not see what it costs. This exercise asks it nothing.

What to do:

1. In the sidebar, under **Bots**, choose **+**, then **New bot**, then **Start from scratch**. Name it `Otter Keeper`.
2. In the box _Who it is and what it does_, paste the first line of `bot/OtterKeeper/SOUL.md`.
3. Read the line that says where the bot runs. If it names another agent than DeepSeek Harness, choose **Change** and pick DeepSeek Harness. Do not press **Create** before that line is right.
4. Press **Create**. Run `orca bot list` and find the bot and the sentence you pasted.
5. In the bot's settings, set its permission to **Ask for approval**. Conversations that are already open keep the old mode, so open a new chat with the bot afterwards.
6. Open the bot's folder, `~/.orca/bots/<name>`, and run `node ch12/soul.ts ~/.orca/bots/<name>/SOUL.md` from the repository root. Then copy `bot/OtterKeeper/SOUL.md` over that file, and run the check again.

What you should see: in step 4 a line for the bot with the sentence you pasted. We expect that, because the help of `orca bot list` says what each bot is for is the first paragraph of its SOUL.md, and the help of `orca bot create` says the purpose becomes the first line; the form's own behaviour we did not see. In step 6 the first run depends on what Orca wrote, which we did not see, and the copy should find seven of seven. We did not see either.

What to write down: which agent the form offered first, and whether you had to change it. On our machine `orca agent installed` lists Claude as the default agent, so we expect the form to offer it first. We did not see the form.

Clean up: if you want the bot gone, delete it in Orca's window, which this book does not do for you. Or turn bots off under **Settings**, then **Bots**, which hides them and keeps their folders.
