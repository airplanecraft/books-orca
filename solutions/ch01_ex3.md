# Exercise 3 of chapter 1: run it five times

Every run prints `one folder, 10 writes: 5 lines kept`. The count does not move because the two writers do the same thing at the same pace: in each round both read the file before either writes, then the second write replaces the first. One line survives per round, five rounds, five lines. Change the pause and you change who wins a round, not the fact that somebody's work is replaced.

Agents that edit code cannot rely on appending because they do not append. An edit rewrites a whole file from the version the agent read, which is exactly the read-then-write that loses the line.
