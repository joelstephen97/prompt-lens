# make a script that renames my photos by date

Domain: Software development

## Asked

| Question | Answer in bold |
|---|---|
| Software development: how far should this go? To change the area, type its name. | Quick: small, with the usual mistakes avoided<br>**Solid: cover what an expert would insist on**<br>As typed |

## Sent instead

**Original request:** make a script that renames my photos by date

**Get these right**
- Take the date from capture metadata (EXIF DateTimeOriginal, video creation time), not file created/modified times; leave undated files unrenamed and list them.
- Preview old-to-new names by default and rename only with an explicit apply flag; log the mapping so the run can be undone.
- Never overwrite: same-second shots (bursts) need a numeric suffix, checked case-insensitively against existing and planned names.
- Rename files sharing a base name together (RAW+JPEG, Live Photo HEIC+MOV, XMP/AAE sidecars) so pairs stay matched.
- Read HEIC and RAW as well as JPEG; video timestamps are usually UTC, so convert to local time.
- Use sortable, Windows-safe names like YYYY-MM-DD_HH-MM-SS.ext, and skip already-renamed files so reruns change nothing.

**Assumed, correct if wrong**
- Photos are local files in a folder the user passes to the script, run on Windows.
- They want files renamed in place, not sorted into date folders.

Build the smallest thing that does this well. Handle the points above inside it, and add nothing else: no extra features, options, files or tests. If something exists already, fit into it and leave the rest as it was. Tell me in a line or two what you left out.
