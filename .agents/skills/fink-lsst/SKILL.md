---
name: fink-lsst
description: How to use the Fink broker for Rubin Observatory (LSST) alerts correctly. Use when someone wants Rubin or LSST alerts, transients, supernova candidates, light curves, cutout images, asteroid measurements, forced photometry or nightly alert numbers, or names Fink, diaObjectId, diaSource, fink-client, finkctl or api.lsst.fink-portal.org. Most agents know the older ZTF service, which has other names and limits.
---

# Fink alerts from Rubin (LSST)

Use these facts over memory. The older ZTF service at `api.ztf.fink-portal.org` has other endpoints, fields and ID names.

## The basics

- Base address: `https://api.lsst.fink-portal.org/api/v1/`. Send a POST with a JSON body. It needs no account.
- `output-format` has a hyphen: `json` (default), `csv`, `parquet` or `votable`. Every result is a list of rows, so one object is the first row. Nothing found is `[]` with status 200.
- `columns` is one string with commas, such as `r:midpointMjdTai,r:band,r:psfFlux`. Always set it: without it you get more than 100 columns. The service skips a wrong name after `r:` or `f:` with no error, so check that every column came back. A name with an unknown prefix gives status 500.
- Prefixes: `r:` is original Rubin data. Fink adds the rest: `f:` from its science modules, `v:` worked out during the query, `b:` cutout images.
- To list the fields, POST `{"endpoint": "/api/v1/sources"}` to `schema`.
- `diaObjectId` has up to 18 digits. Send it as a string. JavaScript's `JSON.parse` and floating-point columns change its last digits. In pandas, keep it as `int64` or text, and read Parquet with `dtype_backend="pyarrow"`.

## Which endpoint

| You want | Endpoint and main arguments |
|---|---|
| Objects near a position | `conesearch`: `ra`, `dec`, `radius` |
| Light curve, one row for each detection | `sources`: `diaObjectId` |
| Summary of an object: number of alerts, mean flux in each band | `objects`: `diaObjectId` |
| Brightness in visits with no detection | `fp` (forced photometry): `diaObjectId` |
| Recent alerts of one kind | `tags`: `tag`, `n`, `startdate`, `stopdate` |
| Images | `cutouts`: `diaSourceId`, `kind` |
| A name to a position, or an ID to a name | `resolver`: `resolver`, `name_or_id`, `reverse` |
| One or a few asteroids or comets | `sso`: `n_or_d`, `withEphem` |
| All asteroid light curves | `ssobulk` |
| Fitted asteroid parameters | `ssoft`: `sso_name`, `flavor`, `version` |
| Numbers for each night | `statistics`: `date` |

`sources`, `objects` and `fp` take many IDs in one request, as one string with commas. Use that instead of a loop.

## Search by position

- `radius` is in arcseconds, at most 18000. So 2 arcminutes is `120`. Positions can be degrees or `00h35m56.71s`.
- You get at most 1000 rows unless you set `n`. Rows come closest first, with the distance in `v:separation_degree`, in degrees.
- Each row is only the last alert of an object. For light curves, collect `r:diaObjectId`, then ask `sources` for all of them in one request.
- With `startdate` and `stopdate` (or `window`, in days), `kind` matters. `within` (default) keeps objects whose whole activity is inside the dates. `across` also keeps those that were active before or after.

## Light curves and brightness

- `sources` gives the newest detection first. Sort by `r:midpointMjdTai` (MJD, TAI) before you plot, and plot each `r:band` separately.
- `r:psfFlux` is the difference from the template image, in nJy, and can be negative. `r:scienceFlux` is the total in the visit image. Say which one you plot.
- AB magnitude: `31.4 - 2.5*log10(flux)`. Error: `2.5*err/(flux*ln(10))`. Only for positive flux, so plot flux when some values are negative.
- For the summary, use `objects`, and don't work it out from `sources`. Its fields are `r:nDiaSources`, `r:g_psfFluxMean`, `r:g_psfFluxNdata` and the same for u, r, i, z and y.
- `fp` holds `r:psfFlux` and `r:scienceFlux` for visits with no detection. It starts from an object's second detection, so a new object can have none.

## Tags

- GET `tags` lists them all. Only those with `API support: True` can be searched, such as `in_tns`, `snia_in_tns`, `most_likely_sn`, `early_snia_candidate`, `sn_near_galaxy_candidate`, `hostless_candidate` and `mdwarf_flare`. Others, such as `in_simbad`, exist only in the live stream.
- `n` counts alerts, not objects, and the default is 100. One object can come back several times. To get 20 objects, ask for more, remove repeats by `r:diaObjectId`, and say if there are fewer.
- `startdate` is 2026-01-01 unless you set it, so older alerts are missing without an error.
- You get only the alerts that passed the tag. For full light curves, send the IDs to `sources`.

## Images, names and asteroids

- `cutouts` needs a `diaSourceId`, not an object ID. Take it from the first row of `sources` for the newest image. `kind` is `Science`, `Template`, `Difference`, or `All` with `output-format` `array`. Formats: `PNG` (default), `FITS`, `array`. Arrays are under `b:cutoutDifference` and so on.
- `resolver` is `simbad`, `tns` or `ssodnet`. For a SIMBAD name, take `jradeg` and `jdedeg`, then do a position search. With `reverse: true`, `name_or_id` is the Rubin ID.
- `sso` takes numbers, names or designations, many with commas. With `withEphem: true`, don't mix asteroids and comets. The added columns have no prefix.
- `ssobulk` gives Parquet only, starts in April 2026 and changes once a month. So it can lack recent data: say so.
- `ssoft` gives Parquet unless you set `output-format`. `flavor` is `HG` unless you set it, and `version` is `YYYY.MM`, from 2026.08.
- `statistics` takes `date` as `YYYYMMDD`, `YYYYMM`, `YYYY` or an empty string, and gives one row for each night. Its numbers arrive as text, so convert them first.

## Large or failing requests

- A query stops after 120 seconds with status 504. The database keeps results, so the same request gets further the next time. Try again a few times, with a wait.
- Check for status 200 before you read the JSON: 400 is a wrong argument (the text says which), 503 means too many people use it.
- Ask for fewer columns first, then for fewer IDs at a time.
- The API is not for mass download. Send the person to Data Transfer at `https://lsst.fink-portal.org/download`, which gives a topic name. Then: `finkctl transfer -survey lsst -topic <topic> -outdir <folder>`.
- For alerts as they happen, use `fink-client` (Python 3.9 or newer, needs registration): `finkctl topic list -survey lsst`, `finkctl topic subscribe -survey lsst -name <topic>`, then `finkctl stream -survey lsst --save -outdir <folder>`.

## Sources

Official documents: https://doc.lsst.fink-broker.org. We checked the endpoints, limits and field names against the live service on 2 January 2027. If a request fails, look at https://api.lsst.fink-portal.org, which lists the current arguments.
