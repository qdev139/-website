window.SYNCA_RELEASE = {
    "version":  "v1.0.33",
    "id":  "dd3v.synca",
    "date":  "2026-12-31",
    "gd":  "2.2091",
    "geode":  "6.1.0",
    "download":  {
                     "name":  "でいびっど.geode",
                     "url":  "downloads/%E3%81%A7%E3%81%84%E3%81%B3%E3%81%A3%E3%81%A9.geode?v=v1.0.33",
                     "bytes":  42763952,
                     "sha256":  "823279a5f6bfbf4eab4304f78e2b092158ad2025cd8b17ad72b8b06be38eccca"
                 },
    "source":  {
                   "name":  "synca-source.zip",
                   "url":  "downloads/synca-source.zip?v=v1.0.33",
                   "bytes":  37838428,
                   "sha256":  "ce904bbda224f86a5fef5acce49401852603eec3607735005e0e0248fe34d488",
                   "files":  616
               },
    "counts":  {
                   "tabs":  24,
                   "languages":  18,
                   "gamemodes":  8,
                   "orbs":  9,
                   "fun":  20,
                   "presets":  4,
                   "slots":  6,
                   "settings":  110,
                   "codeLines":  71000,
                   "themes":  44
               },
    "changelog":  [
                      {
                          "version":  "v1.0.33",
                          "lines":  [
                                        "- Macro: recordings with respawns in practice mode play back exactly. They broke at the first respawn; those old recordings have to be made again.",
                                        "- Macro: Record and Play always begin at 0%. Pressed in the middle of a level, the level restarts by itself.",
                                        "- Macro: a macro made or changed in the editor no longer clicks a step early. The editor saved its path one step ahead of the game, and a macro made there without a recording ran at half its real steps. Such old macros are corrected when they are loaded; one that you recorded and then changed in the editor has to be changed and saved there again from its first changed click.",
                                        "- The path editor is new: tools in one bar under the level, the level bright and with its ground, your own icon at the playhead, one clear panel for the ghost, no labels on top of each other.",
                                        "- MAKE PATH in the editor: a path without playing the level first. The ghost flies slowly through the level and takes your button; when it dies it goes back a little and you try again.",
                                        "- A double-click in the editor puts a click there.",
                                        "- The macro window is new, with the whole macro as a strip.",
                                        "- Number boxes: the drag field has the look of the menu, with running light and a fill that shows the value.",
                                        "- The ship icon of the straight fly assist is your own ship with your cube in it."
                                    ]
                      }
                  ]
};
