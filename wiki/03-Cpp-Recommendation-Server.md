# C++ Recommendation Server

A single‑threaded, iterative TCP server (`src/main.cpp`) implementing a user‑based collaborative
filtering recommender. It accepts newline‑delimited commands, persists view history to a flat file,
and returns recommended product IDs.

## Network protocol

- Transport: TCP, default port `12345` (overridable via the first CLI argument).
- Framing: commands are terminated by `\n`; a trailing `\r` is stripped (`\r\n` tolerated).
- The server accumulates bytes until it sees a newline, processes the complete command, and replies
  with a status line terminated by `\n`.
- The command verb is **case‑insensitive**.

### Supported commands

| Command | Arguments | Purpose | Typical response |
|---------|-----------|---------|------------------|
| `POST` | `<userId> <pid1> <pid2> …` | Create a user with an initial product set (fails if user exists). | `201 Created` / `404` / `400` |
| `PATCH` | `<userId> <pid1> <pid2> …` | Append views to an existing user (de‑duplicated). | `204 No Content` / `404` / `400` |
| `DELETE` | `<userId> <pid1> <pid2> …` | Remove products from a user (all must exist). | `204 No Content` / `404` / `400` |
| `GET` | `<userId> <productId>` | Recommend products given a just‑viewed product. | `200 Ok` + up to 10 space‑separated product IDs |
| `help` | *(none)* | Print the supported commands and syntax. | usage text |

Invalid input → `400 Bad Request`. This includes: unknown verb, missing arguments, empty product
lists, non‑integer IDs, trailing junk tokens, and embedded tabs.

`GET` output format (`src/CLI_Andy/GetCommand.cpp`):
```
200 Ok

<pid> <pid> <pid> ...
```

The Node backend reports views using the line `VIEW <userId> <productId>\n`
(`src/recommendationClient.js`) over this same socket.

## The recommendation algorithm

`src/RecommandCmake/RecommendLogicAlgo.cpp` — three stages:

1. **`calcSimu(mainUser)`** — for each other user, count shared products with the target user. Users
   with zero overlap are excluded. Returns `userId → similarityScore`.
2. **`calcRele(mainUser, productId, sim)`** — for every similar user who has viewed `productId`,
   add each of their *other* products to a candidate map weighted by that user's similarity score,
   skipping `productId` itself and anything the target already viewed.
3. **`calcList(rele)`** — sort candidates by relevance descending, tie‑break by product ID ascending,
   and return the top 10.

`recommend(userId, productId)` chains the three stages.

## Architecture & design principles

### Command pattern + Single Responsibility
Each verb is its own class implementing the abstract `Command` interface
(`src/CLI_Andy/Command.h`: `getName()` + `execute()`):
`PostCommand`, `GetCommand`, `PatchCommand`, `DeleteCommand`, `HelpCommand`, `StatusResponseCommand`.

- `CommandParser` (`CommandParser.cpp`) — *only* parses raw text into a `Command` object.
- `AndyCLI` (`AndyCLI.cpp`) — *only* orchestrates: it redirects `std::cout` into a string stream,
  executes the parsed command, restores the stream, and returns the captured output as the response.

### Open/Closed
Adding a verb = add a `Command` subclass + a parser branch. Existing command classes are untouched.

### Liskov / Interface Segregation
Narrow interfaces:
- `InterfaceRecommender` (`InterfaceRecommender.h`) — only `recommend()`.
- `InterfaceDataProvider` — only read access (`getAllUserIds`, `getProductsByUserId`, `getFullDatabase`).
- `IUserStorage` (`storage/IUserStorage.h`) — extends `InterfaceDataProvider` with mutation
  (`addUser`, `updateUser`, `removeUserProduct`, `saveData`, `loadData`, `deleteData`, `userExist`).

### Dependency Inversion
- `RecommendLogicAlgo` depends on `InterfaceDataProvider&`, not a concrete storage class.
- `CommandParser` depends on `IUserStorage&` and `InterfaceRecommender&`.
- Concrete `FileStorage` and `RecommendLogicAlgo` are constructed and injected in `main.cpp`.

### TDD
Logic was developed against GoogleTest suites compiled into a dedicated `runTests` target
(`CMakeLists.txt`):
- `tests/parser_test.cpp` — command parsing.
- `src/RecommandCmake/recommender_test.cpp` — the algorithm, isolated from disk via
  `src/RecommandCmake/MockDataProvider.h`.

## Persistence

`FileStorage` (`src/storage/FileStorage.h`) stores `userId → [productIds]` as lines in
`data/users.txt`:
```
<userId>:<pid1>,<pid2>,<pid3>
```
It auto‑loads on construction and re‑writes the whole file on every mutation.

## Build layout (`CMakeLists.txt`)

Three static libraries link into `wolt_app`:
- `StorageLib` (`src/storage/`)
- `RecommenderLib` (`src/RecommandCmake/`)
- `CLILib` (`src/CLI_Andy/`)

C++17 is enforced; GoogleTest is fetched via `FetchContent`.
