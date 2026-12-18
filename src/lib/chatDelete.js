export const deleteChatMessage = async ({ backendUrl, token, messageId, mode = 'me' }) => {
  const res = await fetch(
    `${backendUrl}/api/chat/${encodeURIComponent(messageId)}?mode=${encodeURIComponent(mode)}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )

  const payload = await res.json().catch(() => null)
  if (!res.ok || !payload?.success) {
    throw new Error(payload?.message || 'Could not delete message')
  }

  return payload
}

export const applyMessageDeleted = (messages, payload, currentUserId = '') => {
  if (!payload?.messageId) return messages

  if (payload.mode === 'everyone') {
    return messages.map((item) =>
      item._id === payload.messageId
        ? {
            ...item,
            ...(payload.message || {}),
            isDeletedForEveryone: true,
            text: '',
            audioUrl: '',
            audioDuration: 0,
            orderRef: null
          }
        : item
    )
  }

  if (
    payload.mode === 'me' &&
    payload.actorId &&
    currentUserId &&
    String(payload.actorId) !== String(currentUserId)
  ) {
    return messages
  }

  return messages.filter((item) => item._id !== payload.messageId)
}
