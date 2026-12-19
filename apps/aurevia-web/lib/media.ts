const apiUrl = process.env.NEXT_PUBLIC_AUREVIA_API_URL ?? "http://localhost:4010";

export function mediaUrl(key: string) {
  return `${apiUrl}/api/v1/media/${key}?v=4`;
}
