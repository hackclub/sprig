export const maxThumbnailBytes = 5 * 1024 * 1024
export const maxThumbnailDimension = 4096
export const maxThumbnailPixels = 16 * 1024 * 1024

export const hasSafeImageDimensions = (width: number, height: number): boolean =>
	Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0
	&& width <= maxThumbnailDimension && height <= maxThumbnailDimension && width * height <= maxThumbnailPixels
