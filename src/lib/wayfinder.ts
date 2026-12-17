// Demonstration Graph-Based Hospital Floor Plan & BFS Shortest-Path Wayfinder
// Note: This represents an architectural demonstration floor map for CareBloom Health City.
// It does not claim live indoor GPS/BLE positioning unless paired with hospital beacons.

export interface WaypointNode {
  id: string
  label: string
  floor: string
  floorIndex: number
  category: 'entry' | 'clinical' | 'diagnostics' | 'amenity' | 'transit'
  x: number
  y: number
  wheelchairAccessible: boolean
  qrCodeId: string
}

export interface WaypointEdge {
  from: string
  to: string
  meters: number
  viaStairs?: boolean
  instruction: string
}

export const HOSPITAL_NODES: WaypointNode[] = [
  { id: 'main-lobby', label: 'Main Reception & Helpdesk', floor: 'Ground Floor', floorIndex: 0, category: 'entry', x: 50, y: 82, wheelchairAccessible: true, qrCodeId: 'QR-LOBBY-01' },
  { id: 'er', label: '24x7 Emergency & Trauma', floor: 'Ground Floor', floorIndex: 0, category: 'clinical', x: 16, y: 82, wheelchairAccessible: true, qrCodeId: 'QR-ER-01' },
  { id: 'pharmacy', label: '24x7 Pharmacy (Counter 3)', floor: 'Ground Floor', floorIndex: 0, category: 'amenity', x: 78, y: 82, wheelchairAccessible: true, qrCodeId: 'QR-PHARMA-01' },
  { id: 'cafeteria', label: 'Garden Cafeteria & Rest Lounge', floor: 'Ground Floor', floorIndex: 0, category: 'amenity', x: 84, y: 58, wheelchairAccessible: true, qrCodeId: 'QR-CAFE-01' },
  { id: 'restroom-g', label: 'Accessible Washrooms (Ground)', floor: 'Ground Floor', floorIndex: 0, category: 'amenity', x: 34, y: 66, wheelchairAccessible: true, qrCodeId: 'QR-WC-00' },
  { id: 'lab', label: 'Pathology & Blood Lab (Bay A)', floor: 'Ground Floor', floorIndex: 0, category: 'diagnostics', x: 24, y: 52, wheelchairAccessible: true, qrCodeId: 'QR-LAB-01' },
  { id: 'imaging', label: '3T MRI & CT Imaging (Bay 2)', floor: 'Ground Floor', floorIndex: 0, category: 'diagnostics', x: 14, y: 38, wheelchairAccessible: true, qrCodeId: 'QR-MRI-01' },
  { id: 'lift-central', label: 'Central Wheelchair Elevator Bank', floor: 'All Floors (G–3)', floorIndex: 0, category: 'transit', x: 50, y: 54, wheelchairAccessible: true, qrCodeId: 'QR-LIFT-A' },
  { id: 'stairs-east', label: 'East Stairwell', floor: 'All Floors (G–3)', floorIndex: 0, category: 'transit', x: 70, y: 54, wheelchairAccessible: false, qrCodeId: 'QR-STAIR-E' },
  { id: 'gynae', label: 'Women Care 105 (Gynaecology)', floor: '1st Floor', floorIndex: 1, category: 'clinical', x: 64, y: 34, wheelchairAccessible: true, qrCodeId: 'QR-GYNAE-105' },
  { id: 'ortho', label: 'Ortho 108 (Orthopaedics)', floor: '1st Floor', floorIndex: 1, category: 'clinical', x: 32, y: 34, wheelchairAccessible: true, qrCodeId: 'QR-ORTHO-108' },
  { id: 'oncology', label: 'Onco Suite 102 (Cancer Block)', floor: '1st Floor', floorIndex: 1, category: 'clinical', x: 82, y: 30, wheelchairAccessible: true, qrCodeId: 'QR-ONCO-102' },
  { id: 'cardiac', label: 'Cardio OPD 201 & 202', floor: '2nd Floor', floorIndex: 2, category: 'clinical', x: 40, y: 20, wheelchairAccessible: true, qrCodeId: 'QR-CARDIO-201' },
  { id: 'neuro', label: 'Neuro 304 (Neurosciences & Spine)', floor: '3rd Floor', floorIndex: 3, category: 'clinical', x: 62, y: 12, wheelchairAccessible: true, qrCodeId: 'QR-NEURO-304' },
]

const RAW_EDGES: WaypointEdge[] = [
  { from: 'main-lobby', to: 'er', meters: 28, instruction: 'Follow the red floor strip west from Main Reception to Emergency.' },
  { from: 'main-lobby', to: 'pharmacy', meters: 22, instruction: 'Walk east past Helpdesk toward Central Pharmacy Counter 3.' },
  { from: 'pharmacy', to: 'cafeteria', meters: 18, instruction: 'Continue past Pharmacy to the sunlit Garden Cafeteria.' },
  { from: 'main-lobby', to: 'restroom-g', meters: 16, instruction: 'Head toward the central concourse accessible washrooms.' },
  { from: 'main-lobby', to: 'lift-central', meters: 24, instruction: 'Walk straight down the central blue corridor to Central Elevators.' },
  { from: 'main-lobby', to: 'stairs-east', meters: 26, viaStairs: true, instruction: 'Take the corridor on the right to the East Stairwell.' },
  { from: 'restroom-g', to: 'lab', meters: 14, instruction: 'Enter Diagnostics Wing for Pathology & Blood Lab Bay A.' },
  { from: 'lift-central', to: 'lab', meters: 20, instruction: 'Turn west into Diagnostics Wing toward Pathology Bay A.' },
  { from: 'lab', to: 'imaging', meters: 18, instruction: 'Proceed straight to 3T MRI & CT Imaging Bay 2.' },
  { from: 'lift-central', to: 'ortho', meters: 18, instruction: 'Take Central Elevator to 1st Floor and turn left for Ortho 108.' },
  { from: 'lift-central', to: 'gynae', meters: 18, instruction: 'Take Central Elevator to 1st Floor and turn right for Women Care 105.' },
  { from: 'gynae', to: 'oncology', meters: 22, instruction: 'Cross the 1st Floor skybridge east to Cancer Block Onco Suite 102.' },
  { from: 'stairs-east', to: 'gynae', meters: 14, viaStairs: true, instruction: 'Climb East Stairs to 1st Floor Atrium toward Women Care 105.' },
  { from: 'stairs-east', to: 'oncology', meters: 18, viaStairs: true, instruction: 'Climb East Stairs to 1st Floor toward Onco Suite 102.' },
  { from: 'lift-central', to: 'cardiac', meters: 22, instruction: 'Take Central Elevator to 2nd Floor (Tower A) for Cardio OPD 201 & 202.' },
  { from: 'stairs-east', to: 'cardiac', meters: 26, viaStairs: true, instruction: 'Climb East Stairs to 2nd Floor and cross to Cardio OPD 201.' },
  { from: 'lift-central', to: 'neuro', meters: 26, instruction: 'Take Central Elevator to 3rd Floor (Tower B) for Neuro 304.' },
  { from: 'stairs-east', to: 'neuro', meters: 30, viaStairs: true, instruction: 'Climb East Stairs to 3rd Floor toward Neuro 304.' },
]

export interface RouteResult {
  found: boolean
  nodes: WaypointNode[]
  steps: string[]
  totalMeters: number
  estMinutes: number
  wheelchairSafe: boolean
}

export function departmentToWaypointId(departmentId?: string | null): string {
  switch (departmentId) {
    case 'cardiac':
    case 'neuro':
    case 'oncology':
    case 'ortho':
    case 'gynae':
    case 'imaging':
    case 'lab':
    case 'pharmacy':
      return departmentId
    default:
      return 'main-lobby'
  }
}

export function findShortestHospitalRoute(
  fromId: string,
  toId: string,
  wheelchairOnly: boolean,
): RouteResult {
  if (fromId === toId) {
    const n = HOSPITAL_NODES.find((x) => x.id === fromId) ?? HOSPITAL_NODES[0]
    return {
      found: true,
      nodes: [n],
      steps: [`You are already at ${n.label} (${n.floor}).`],
      totalMeters: 0,
      estMinutes: 1,
      wheelchairSafe: true,
    }
  }

  // Build adjacency list dynamically with optional wheelchair stair filter
  const adj = new Map<string, Array<{ to: string; meters: number; viaStairs: boolean; instruction: string }>>()
  for (const e of RAW_EDGES) {
    if (wheelchairOnly && e.viaStairs) continue
    if (!adj.has(e.from)) adj.set(e.from, [])
    if (!adj.has(e.to)) adj.set(e.to, [])
    adj.get(e.from)!.push({ to: e.to, meters: e.meters, viaStairs: !!e.viaStairs, instruction: e.instruction })
    adj.get(e.to)!.push({
      to: e.from,
      meters: e.meters,
      viaStairs: !!e.viaStairs,
      instruction: `Return along the accessible corridor toward ${HOSPITAL_NODES.find((n) => n.id === e.from)?.label ?? e.from}.`,
    })
  }

  // BFS shortest hop path (with distance accumulation)
  const queue: string[] = [fromId]
  const parent = new Map<string, { prev: string; instruction: string; meters: number } | null>()
  parent.set(fromId, null)

  while (queue.length > 0) {
    const curr = queue.shift()!
    if (curr === toId) break
    for (const edge of adj.get(curr) ?? []) {
      if (!parent.has(edge.to)) {
        parent.set(edge.to, { prev: curr, instruction: edge.instruction, meters: edge.meters })
        queue.push(edge.to)
      }
    }
  }

  if (!parent.has(toId)) {
    return { found: false, nodes: [], steps: [], totalMeters: 0, estMinutes: 0, wheelchairSafe: wheelchairOnly }
  }

  const nodeIds: string[] = []
  const steps: string[] = []
  let totalMeters = 0
  let cur: string | null = toId

  while (cur) {
    nodeIds.unshift(cur)
    const p = parent.get(cur)
    if (p) {
      steps.unshift(p.instruction)
      totalMeters += p.meters
      cur = p.prev
    } else {
      cur = null
    }
  }

  const nodes = nodeIds
    .map((id) => HOSPITAL_NODES.find((n) => n.id === id)!)
    .filter(Boolean)

  return {
    found: true,
    nodes,
    steps,
    totalMeters,
    estMinutes: Math.max(1, Math.ceil(totalMeters / 45)),
    wheelchairSafe: wheelchairOnly || !nodes.some((n) => !n.wheelchairAccessible),
  }
}
