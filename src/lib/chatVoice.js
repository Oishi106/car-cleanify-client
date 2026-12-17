export const uploadVoiceAndSend = async ({
  backendUrl,
  token,
  blob,
  durationSeconds,
  targetUserId,
  orderRef
}) => {
  if (!backendUrl || !token || !blob) {
    throw new Error('Unable to upload voice note right now')
  }

  const ext = blob.type?.includes('ogg')
    ? 'ogg'
    : blob.type?.includes('mp4')
      ? 'm4a'
      : 'webm'

  const formData = new FormData()
  formData.append('file', blob, `voice-note.${ext}`)

  const uploadRes = await fetch(`${backendUrl}/api/upload/voice`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: formData
  })

  const uploadPayload = await uploadRes.json().catch(() => null)
  if (!uploadRes.ok || !uploadPayload?.url) {
    throw new Error(uploadPayload?.message || 'Voice upload failed')
  }

  const msgRes = await fetch(`${backendUrl}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      audioUrl: uploadPayload.url,
      audioDuration: Math.max(1, Math.round(durationSeconds || 1)),
      targetUserId: targetUserId || undefined,
      orderRef: orderRef || undefined
    })
  })

  const msgPayload = await msgRes.json().catch(() => null)
  if (!msgRes.ok) {
    throw new Error(msgPayload?.message || 'Could not send voice message')
  }

  return msgPayload?.message || null
}
