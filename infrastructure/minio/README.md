# Local S3-compatible storage

The public Docker Hub `minio/minio` image and anonymous Quay pull both failed during P0 verification on 14 December 2026. Compose therefore builds the same MinIO technology from upstream's explicit `RELEASE.2025-10-15T17-29-55Z` source tag instead of introducing a different storage system or a third-party binary mirror.

The first build downloads Go dependencies and can take several minutes. The runtime includes a non-root user, CA certificates and a health probe. Ports remain on loopback. Source and license are available at [the selected upstream release](https://github.com/minio/minio/tree/RELEASE.2025-10-15T17-29-55Z); the image retains its AGPL license file.

This is a development fixture. It is not an assertion that the archived upstream project, its dependencies or this image are approved for production. Production storage provenance, vulnerability scanning, distribution obligations and support need review before deployment. No mobile media functionality is implemented by this fixture.
