#include "HashNOD.h"

#include <cstdio>
#include <cstring>

#include "nod.h"
#include "rc_consoles.h"

namespace
{
constexpr uint8_t kWiiMagic[4] = {0x5D, 0x1C, 0x9E, 0xA3};
constexpr uint8_t kGcnMagic[4] = {0xC2, 0x33, 0x9F, 0x3D};

struct NodFileHandle
{
	NodHandle *disc = nullptr;
	int64_t pos = 0;
};

NodDiscOptions make_default_options()
{
	NodDiscOptions opts;
	std::memset(&opts, 0, sizeof(opts));
	/* Preserve original disc encryption state so rcheevos hashes match Dolphin / Redump */
	opts.partition_encryption = NOD_PARTITION_ENCRYPTION_ORIGINAL;
	opts.preloader_threads = 0;
	return opts;
}

void *nod_filereader_open(const char *path_utf8)
{
	if (!path_utf8 || path_utf8[0] == '\0')
		return nullptr;

	NodDiscOptions opts = make_default_options();
	NodHandle *disc = nullptr;
	if (nod_disc_open(path_utf8, &opts, &disc) != NOD_RESULT_OK || !disc)
		return nullptr;

	auto *handle = new NodFileHandle();
	handle->disc = disc;
	handle->pos = 0;
	return handle;
}

void nod_filereader_seek(void *file_handle, int64_t offset, int origin)
{
	auto *handle = static_cast<NodFileHandle *>(file_handle);
	if (!handle || !handle->disc)
		return;

	int32_t whence = 0;
	switch (origin)
	{
	case SEEK_SET:
		if (offset < 0)
			return;
		whence = 0;
		break;
	case SEEK_CUR:
		whence = 1;
		break;
	case SEEK_END:
		whence = 2;
		break;
	default:
		return;
	}

	int64_t new_pos = nod_seek(handle->disc, offset, whence);
	if (new_pos >= 0)
		handle->pos = new_pos;
}

int64_t nod_filereader_tell(void *file_handle)
{
	auto *handle = static_cast<NodFileHandle *>(file_handle);
	if (!handle)
		return 0;
	return handle->pos;
}

size_t nod_filereader_read(void *file_handle, void *buffer, size_t requested_bytes)
{
	auto *handle = static_cast<NodFileHandle *>(file_handle);
	if (!handle || !handle->disc || !buffer || requested_bytes == 0)
		return 0;

	/* nod_read may return short reads across block boundaries; loop until filled or EOF/error */
	auto *dst = static_cast<uint8_t *>(buffer);
	size_t total = 0;
	while (total < requested_bytes)
	{
		int64_t n = nod_read(handle->disc, dst + total, requested_bytes - total);
		if (n <= 0)
			break;
		total += static_cast<size_t>(n);
		handle->pos += n;
	}
	return total;
}

void nod_filereader_close(void *file_handle)
{
	auto *handle = static_cast<NodFileHandle *>(file_handle);
	if (!handle)
		return;
	if (handle->disc)
		nod_free(handle->disc);
	delete handle;
}
} // namespace

void rc_hash_get_nod_filereader(rc_hash_filereader_t *reader)
{
	if (!reader)
		return;
	std::memset(reader, 0, sizeof(*reader));
	reader->open = nod_filereader_open;
	reader->seek = nod_filereader_seek;
	reader->tell = nod_filereader_tell;
	reader->read = nod_filereader_read;
	reader->close = nod_filereader_close;
}

uint32_t rc_hash_nod_detect_console(const char *path)
{
	if (!path || path[0] == '\0')
		return 0;

	NodDiscOptions opts = make_default_options();
	NodHandle *disc = nullptr;
	if (nod_disc_open(path, &opts, &disc) != NOD_RESULT_OK || !disc)
		return 0;

	NodDiscHeader hdr;
	std::memset(&hdr, 0, sizeof(hdr));
	NodResult res = nod_disc_header(disc, &hdr);
	nod_free(disc);

	if (res != NOD_RESULT_OK)
		return 0;

	if (std::memcmp(hdr.wii_magic, kWiiMagic, sizeof(kWiiMagic)) == 0)
		return RC_CONSOLE_WII;
	if (std::memcmp(hdr.gcn_magic, kGcnMagic, sizeof(kGcnMagic)) == 0)
		return RC_CONSOLE_GAMECUBE;

	return 0;
}
