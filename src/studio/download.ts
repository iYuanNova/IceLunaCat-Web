export function download(data: string | Blob, filename: string) {
  const url = typeof data === 'string' ? data : URL.createObjectURL(data)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  if (typeof data === 'string' && !data.startsWith('data:')) a.target = '_blank'
  a.click()
  if (data instanceof Blob) setTimeout(() => URL.revokeObjectURL(url), 1000)
}

