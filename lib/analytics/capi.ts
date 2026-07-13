export interface CAPIEventData {
  pixelId: string
  accessToken: string
  eventName: 'Lead' | 'ViewContent' | string
  eventSourceUrl: string
  clientIp: string
  clientUserAgent: string
  fbp?: string
  fbc?: string
}

export async function sendCAPIEvent(data: CAPIEventData) {
  try {
    const { pixelId, accessToken, eventName, eventSourceUrl, clientIp, clientUserAgent, fbp, fbc } = data

    const payload = {
      data: [
        {
          event_name: eventName,
          event_time: Math.floor(Date.now() / 1000),
          event_source_url: eventSourceUrl,
          action_source: 'website',
          user_data: {
            client_ip_address: clientIp,
            client_user_agent: clientUserAgent,
            ...(fbp && { fbp }),
            ...(fbc && { fbc }),
          },
        },
      ],
    }

    const response = await fetch(`https://graph.facebook.com/v19.0/${pixelId}/events?access_token=${accessToken}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.error('[CAPI ERROR]', errorData)
      return { success: false, error: errorData }
    }

    const result = await response.json()
    console.log('[CAPI SUCCESS]', result)
    return { success: true, result }
  } catch (error) {
    console.error('[CAPI EXCEPTION]', error)
    return { success: false, error }
  }
}
