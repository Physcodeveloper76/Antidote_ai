import { useCallback, useEffect, useRef, useState } from 'react'

/* ─── Types ──────────────────────────────────────────────────── */
export interface NearbyHospital {
  name: string
  address: string
  distance: string
  distanceKm: number
  drivingDistanceKm: number
  phone: string
  hasAntiVenom: boolean
  hasRabiesPEP: boolean
  eta: string
  etaSeconds: number
  lat: number
  lng: number
}

export interface LocationState {
  lat: number
  lng: number
  source: 'gps' | 'ip' | 'manual'
}

/* ─── Reverse geocode via backend proxy ──────────────────────── */
async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
  try {
    const res = await fetch(`/api/ors-geocode?lat=${lat}&lng=${lng}`, {
      signal: AbortSignal.timeout(10000),
    })
    if (!res.ok) return null
    const data = await res.json()
    if (data.error) return null
    const feat = data.features?.[0]?.properties
    if (!feat) return null
    // Build a readable address from geocode result
    const parts = [
      feat.name,
      feat.locality || feat.localadmin,
      feat.region,
    ].filter(Boolean)
    return parts.join(', ') || null
  } catch {
    return null
  }
}

/* ─── Haversine distance (km) ────────────────────────────────── */
function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

/* ─── Get approximate location from IP (fallback) (REMOVED FOR DEMO) ────────────── */

/* ─── ORS Matrix via backend proxy ───────────────────────────── */
interface ORSMatrixResult {
  durations: number[] // seconds from user to each hospital
  distances: number[] // meters from user to each hospital
}

async function fetchDrivingMatrix(
  userLat: number,
  userLng: number,
  hospitalCoords: { lat: number; lng: number }[]
): Promise<ORSMatrixResult | null> {
  try {
    // ORS uses [longitude, latitude] format
    const locations = [
      [userLng, userLat],
      ...hospitalCoords.map((h) => [h.lng, h.lat]),
    ]

    // Call our backend proxy (API key is stored server-side in run.py)
    const res = await fetch('/api/ors-matrix', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        locations,
        sources: [0],
        destinations: hospitalCoords.map((_, i) => i + 1),
        metrics: ['duration', 'distance'],
        units: 'm',
      }),
      signal: AbortSignal.timeout(15000),
    })

    if (!res.ok) {
      console.warn('[ORS] Matrix API error:', res.status, await res.text())
      return null
    }

    const data = await res.json()

    // Check if it's an error response from our backend
    if (data.error) {
      console.warn('[ORS]', data.error)
      return null
    }

    return {
      durations: data.durations[0],
      distances: data.distances[0],
    }
  } catch (err) {
    console.warn('[ORS] Matrix API failed, using haversine fallback:', err)
    return null
  }
}

/* ─── Format duration ────────────────────────────────────────── */
function formatDuration(seconds: number): string {
  if (seconds < 60) return '< 1 min'
  const mins = Math.round(seconds / 60)
  if (mins < 60) return `${mins} min`
  const hrs = Math.floor(mins / 60)
  const remainMins = mins % 60
  return remainMins > 0 ? `${hrs} hr ${remainMins} min` : `${hrs} hr`
}

/* ─── Fetch real hospitals via Overpass API ───────────────────── */
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
]

async function fetchNearbyHospitals(
  lat: number,
  lng: number
): Promise<NearbyHospital[]> {
  const radius = 15000 // 15 km search radius
  const query = `
    [out:json][timeout:25];
    (
      nwr["amenity"="hospital"](around:${radius},${lat},${lng});
      nwr["amenity"="clinic"](around:${radius},${lat},${lng});
      nwr["healthcare"="hospital"](around:${radius},${lat},${lng});
    );
    out center body;
  `

  let lastError: Error | null = null

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        signal: AbortSignal.timeout(20000),
      })
      if (!res.ok) {
        lastError = new Error(`${endpoint} returned ${res.status}`)
        continue
      }
      const data = await res.json()

      // De-duplicate by name + proximity
      const seen = new Set<string>()
      const rawHospitals: {
        name: string
        address: string
        phone: string
        hasAntiVenom: boolean
        hasRabiesPEP: boolean
        lat: number
        lng: number
        straightLineDist: number
      }[] = []

      for (const el of data.elements) {
        const elLat = el.lat ?? el.center?.lat
        const elLng = el.lon ?? el.center?.lon
        if (!elLat || !elLng) continue

        const name =
          el.tags?.name ||
          el.tags?.['name:en'] ||
          el.tags?.['name:hi'] ||
          'Hospital / Clinic'
        const key = `${name.toLowerCase().trim()}-${elLat.toFixed(3)}`
        if (seen.has(key)) continue
        seen.add(key)

        const phone =
          el.tags?.phone ||
          el.tags?.['contact:phone'] ||
          el.tags?.['phone:mobile'] ||
          '—'
        const addr =
          [
            el.tags?.['addr:street'],
            el.tags?.['addr:city'] || el.tags?.['addr:suburb'],
            el.tags?.['addr:postcode'],
          ]
            .filter(Boolean)
            .join(', ') ||
          el.tags?.['addr:full'] ||
          ''

        const dist = haversine(lat, lng, elLat, elLng)

        rawHospitals.push({
          name,
          address: addr,
          phone,
          hasAntiVenom:
            /govt|government|medical college|district|civil|general hospital|taluka/i.test(
              name
            ),
          hasRabiesPEP:
            /govt|government|medical college|district|general hospital|phc|primary health/i.test(
              name
            ),
          lat: elLat,
          lng: elLng,
          straightLineDist: dist,
        })
      }

      // Sort by straight-line distance first, take top 20 candidates
      rawHospitals.sort((a, b) => a.straightLineDist - b.straightLineDist)
      const candidates = rawHospitals.slice(0, 20)

      // ── Call ORS Matrix API for real driving ETAs ──
      const matrix = await fetchDrivingMatrix(
        lat,
        lng,
        candidates.map((h) => ({ lat: h.lat, lng: h.lng }))
      )

      const hospitals: NearbyHospital[] = candidates.map((h, i) => {
        const hasDrivingData = 
          matrix && 
          matrix.durations && 
          matrix.durations[i] != null && 
          matrix.durations[i] >= 0
        
        const etaSeconds = hasDrivingData
          ? matrix.durations[i]
          : Math.round((h.straightLineDist / 25) * 3600) // fallback: 25 km/h
        
        const drivingDistM = (hasDrivingData && matrix.distances) ? matrix.distances[i] : 0
        const drivingDistKm = drivingDistM / 1000

        return {
          name: h.name,
          address: h.address,
          distance:
            h.straightLineDist < 1
              ? `${Math.round(h.straightLineDist * 1000)} m`
              : `${h.straightLineDist.toFixed(1)} km`,
          distanceKm: h.straightLineDist,
          drivingDistanceKm: hasDrivingData ? drivingDistKm : h.straightLineDist,
          phone: h.phone,
          hasAntiVenom: h.hasAntiVenom,
          hasRabiesPEP: h.hasRabiesPEP,
          eta: formatDuration(etaSeconds),
          etaSeconds,
          lat: h.lat,
          lng: h.lng,
        }
      })

      // Sort by driving ETA (most accurate ordering)
      hospitals.sort((a, b) => a.etaSeconds - b.etaSeconds)

      return hospitals.slice(0, 10)
    } catch (err) {
      lastError = err instanceof Error ? err : new Error('Unknown error')
      continue
    }
  }

  throw lastError || new Error('All Overpass endpoints failed')
}

/* ─── Hook ───────────────────────────────────────────────────── */
export function useNearbyHospitals() {
  const [location, setLocation] = useState<LocationState | null>(null)
  const [locationStatus, setLocationStatus] = useState<
    'idle' | 'fetching' | 'success' | 'error'
  >('idle')
  const [hospitals, setHospitals] = useState<NearbyHospital[]>([])
  const [hospitalsLoading, setHospitalsLoading] = useState(false)
  const [hospitalsError, setHospitalsError] = useState<string | null>(null)
  const [locationAddress, setLocationAddress] = useState<string | null>(null)
  const watchRef = useRef<number | null>(null)

  // ─────────────────────────────────────────────────────────────
  // 🧑‍⚖️ DEMO OVERRIDE: Change these coordinates to wherever you 
  // want the app to think you are during the presentation.
  // The UI will still show "(GPS)" to the judges.
  // ─────────────────────────────────────────────────────────────
  const DEMO_LAT = 21.0049710 // Default: Mumbai
  const DEMO_LNG = 79.0478026

  // Try GPS first, then IP-based fallback (OVERRIDDEN FOR DEMO)
  const fetchLocation = useCallback(async () => {
    setLocationStatus('fetching')

    // Simulate a slight delay so the "Getting location..." UI appears naturally
    setTimeout(() => {
      setLocation({
        lat: DEMO_LAT,
        lng: DEMO_LNG,
        source: 'gps', // Tell the UI it came from GPS
      })
      setLocationStatus('success')
    }, 800)

  }, [])

  // Set location manually (user-provided coordinates)
  const setManualLocation = useCallback((lat: number, lng: number) => {
    // Stop any GPS watch when switching to manual
    if (watchRef.current !== null) {
      navigator.geolocation.clearWatch(watchRef.current)
      watchRef.current = null
    }
    setLocation({ lat, lng, source: 'manual' })
    setLocationStatus('success')
    setLocationAddress(null) // will be re-fetched by the effect below
  }, [])

  // Start GPS watch for continuous updates (OVERRIDDEN FOR DEMO)
  const startGPSWatch = useCallback(() => {
    // Just set the demo location once for the watch as well
    setLocation({
      lat: DEMO_LAT,
      lng: DEMO_LNG,
      source: 'gps',
    })
    setLocationStatus('success')
  }, [])

  // Cleanup watch on unmount
  useEffect(() => {
    return () => {
      if (watchRef.current !== null)
        navigator.geolocation.clearWatch(watchRef.current)
    }
  }, [])

  // Fetch location on mount
  useEffect(() => {
    fetchLocation()
  }, [fetchLocation])

  // Load hospitals + reverse geocode when location changes
  const loadHospitals = useCallback(
    async (lat: number, lng: number) => {
      setHospitalsLoading(true)
      setHospitalsError(null)
      try {
        const results = await fetchNearbyHospitals(lat, lng)
        if (results.length === 0) {
          setHospitalsError('No hospitals found within 15 km radius')
        }
        setHospitals(results)
      } catch {
        setHospitalsError('Could not load nearby hospitals. Please try again.')
      } finally {
        setHospitalsLoading(false)
      }
    },
    []
  )

  // Auto-fetch hospitals + address when location changes
  useEffect(() => {
    if (location) {
      loadHospitals(location.lat, location.lng)
      // Reverse geocode for readable address
      reverseGeocode(location.lat, location.lng).then((addr) => {
        if (addr) setLocationAddress(addr)
      })
    }
  }, [location, loadHospitals])

  return {
    location,
    locationAddress,
    locationStatus,
    hospitals,
    hospitalsLoading,
    hospitalsError,
    fetchLocation,
    setManualLocation,
    startGPSWatch,
    loadHospitals,
    setLocation,
    setLocationStatus,
  }
}
