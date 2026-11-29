# Alpha downloads

`/downloads` is an unlisted, noindex page. It uses link-only access: anyone who
has the URL can open the page and request download links. There is no Clerk
sign-in or per-tester allowlist. To approve a tester, review their application
as usual and share the page URL directly. The page does not identify visitors,
so an individual tester cannot be revoked. To revoke everyone, set
`ALPHA_DOWNLOADS_ENABLED=false` in Vercel or remove the storage key's read
access. Already issued object URLs expire after two minutes.

The Vercel Function issues short-lived URLs for files stored in a private
S3-compatible bucket. Keep bucket public access blocked and never expose storage
credentials as `VITE_*` variables. If the feature flag, credentials, verified
manifest, or stored object checksums are missing or do not match, the API returns
503 and the page keeps its download controls disabled.

## Enable the first release

The active manifest is `shared/downloads/active.ts`; the version-specific
manifest is `shared/downloads/releases/v0.1.0-alpha.1.json`. The first manifest
is intentionally pending until the exact outputs of Release run `46273416998`
and their `.sha256` files have been retrieved and checked.

1. Download the files from the unpublished GitHub draft or the successful
   Actions run. For Actions archives, use an authenticated account with access
   to `elarisbrowser/electron-desktop`:

   ```sh
   gh run download 46273416998 \
     --repo elarisbrowser/electron-desktop \
     --dir /tmp/elaris-v0.1.0-alpha.1
   ```

2. Place the original DMG, AppImage, and both matching `.sha256` files in one
   directory, then verify them without rebuilding or modifying the binaries:

   ```sh
   bun run downloads:verify -- /tmp/elaris-v0.1.0-alpha.1
   ```

   The command checks each checksum file against its binary and prints the
   binary and checksum-file sizes and SHA-256 values. Do not enable downloads
   unless both checks pass and the outputs match the names in the manifest.

3. Copy those four files into a private bucket, preserving the manifest's
   versioned object keys. Upload each with a precomputed SHA-256 so S3 can
   verify the object bytes, and use a single-request `PutObject`: the API
   requires `ChecksumType=FULL_OBJECT` and a matching `ChecksumSHA256` from
   `HeadObject`. Example for one file (repeat for all four), using the
   `sha256Base64` value printed by the verifier:

   ```sh
   aws s3api put-object \
     --bucket YOUR_PRIVATE_BUCKET \
     --key v0.1.0-alpha.1/Elaris-v0.1.0-alpha.1-macos-arm64.dmg \
     --body /tmp/elaris-v0.1.0-alpha.1/Elaris-v0.1.0-alpha.1-macos-arm64.dmg \
     --checksum-algorithm SHA256 \
     --checksum-sha256 VERIFIED_SHA256_BASE64 \
     --content-type application/x-apple-diskimage
   ```

   `PutObject` is a single-request upload, so it is limited to 5 GB per file.
   Use a storage provider that returns a full-object SHA-256 from `HeadObject`;
   the API deliberately fails closed for composite or missing checksums.

4. Fill in `sizeBytes` and `sha256` for all four objects in the versioned
   manifest, change its status to `verified`, and review the diff. Set these
   server-side Vercel environment variables on the Preview environment first:
   `ALPHA_DOWNLOADS_ENABLED=true`, `ALPHA_DOWNLOAD_BUCKET`,
   `ALPHA_DOWNLOAD_REGION`, `ALPHA_DOWNLOAD_ACCESS_KEY_ID`, and
   `ALPHA_DOWNLOAD_SECRET_ACCESS_KEY`. For a compatible endpoint that supports
   full-object SHA-256 checksums, also set `ALPHA_DOWNLOAD_ENDPOINT`. Grant the
   key only `s3:GetObject` on the versioned object prefix; never grant public
   bucket access. For an SSE-KMS bucket, grant the required KMS checksum-read
   permissions as well.

5. Check the Vercel preview using the exact checks below. Enable production
   variables only after the preview checks pass and the change is reviewed.

## Promote a later verified release

1. Retrieve the exact files from the intended successful Release run or its
   unpublished draft. Do not use a floating “latest build” URL.
2. Add `shared/downloads/releases/<version>.json` with the exact file names,
   platform requirements, immutable versioned object keys, sizes, and verified
   SHA-256 values. Keep the `.sha256` files as their own objects.
3. Run `bun run downloads:verify -- <artifact-directory>`, compare every output
   with the new manifest, and upload all four original files with S3 checksum
   validation enabled.
4. Change `shared/downloads/active.ts` to point at that manifest. Keep prior
   version manifests and objects so the promotion is reviewable and reversible.
5. Verify the preview before promoting the same reviewed change to production.

The workflow does not promote releases automatically. Never rebuild or
re-sign an artifact as part of page promotion.

## Vercel preview checks

After opening the PR and receiving its Vercel Preview URL:

If the Preview URL redirects to Vercel Authentication, sign in with an account
that can access the project before running these checks. A Vercel SSO response
does not verify the app route, its `X-Robots-Tag` value, or the API behavior.
Keep deployment protection enabled while testing.

1. Open `<preview-url>/downloads` directly in a new tab. It must render without
   navigating through the homepage, and the URL must not appear in the site's
   navigation or sitemap.
2. Confirm the response header on both the canonical and slash forms:

   ```sh
   curl -sSI <preview-url>/downloads | grep -i '^x-robots-tag: noindex, nofollow'
   curl -sSI <preview-url>/downloads/ | grep -i '^x-robots-tag: noindex, nofollow'
   ```

3. With all four files uploaded and Preview variables configured, request
   `/api/downloads?asset=metadata`; confirm it reports v0.1.0-alpha.1 and the
   measured sizes. Open each card's download and checksum links; the response
   must redirect to a short-lived object URL and serve the original `.dmg`,
   `.AppImage`, or `.sha256` file.
4. Call the same download endpoint directly with `curl -sSI
   <preview-url>/api/downloads?asset=macos` and `asset=linux`. With link-only
   access these endpoints are intentionally unauthenticated; verify each
   redirects to the private bucket and that the object URL expires after two
   minutes.
5. Remove or disable Preview storage configuration and confirm metadata and
   download endpoints return 503 with no object URL.
