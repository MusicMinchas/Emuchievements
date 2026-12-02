#ifndef HASHNOD_H
#define HASHNOD_H

#include <cstdint>

#include "rc_hash.h"

/* Populates reader with a nod-backed rc_hash_filereader_t for GameCube/Wii disc
 * containers (.rvz, .wia, .gcz, .wbfs, .ciso, .gcm, .tgc). */
void rc_hash_get_nod_filereader(rc_hash_filereader_t *reader);

/* Inspects a GameCube/Wii disc image via nod and returns RC_CONSOLE_GAMECUBE,
 * RC_CONSOLE_WII, or 0 if not a valid Nintendo optical disc. */
uint32_t rc_hash_nod_detect_console(const char *path);

#endif /* HASHNOD_H */
