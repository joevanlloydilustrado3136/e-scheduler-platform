export type RoomStatus = 'Available' | 'Under maintenance'

export interface Room {
  id: string
  name: string
  type: 'Lecture' | 'Laboratory'
  capacity: number
  building: string
  status: RoomStatus
  department: 'DIT' | 'DABM' | 'DHM'
}

export const seedRooms: Room[] = [
  { id: 'r1', name: 'CL 1', type: 'Laboratory', capacity: 40, building: 'CBIT Building', status: 'Available', department: 'DIT' },
  { id: 'r2', name: 'CL 2', type: 'Laboratory', capacity: 40, building: 'CBIT Building', status: 'Available', department: 'DIT' },
  { id: 'r3', name: 'CL 3', type: 'Laboratory', capacity: 35, building: 'CBIT Building', status: 'Available', department: 'DIT' },
  { id: 'r4', name: 'R 201', type: 'Lecture', capacity: 45, building: 'CBIT Building', status: 'Available', department: 'DIT' },
  { id: 'r5', name: 'R 203', type: 'Lecture', capacity: 40, building: 'CBIT Building', status: 'Under maintenance', department: 'DIT' },
  { id: 'r6', name: 'DIT-201', type: 'Lecture', capacity: 35, building: 'CBIT Building', status: 'Available', department: 'DIT' },

  { id: 'r7', name: 'DABM-101', type: 'Lecture', capacity: 40, building: 'CBIT Building', status: 'Available', department: 'DABM' },
  { id: 'r8', name: 'DABM-102', type: 'Lecture', capacity: 35, building: 'CBIT Building', status: 'Available', department: 'DABM' },

  { id: 'r9', name: 'DHM-101', type: 'Lecture', capacity: 40, building: 'CBIT Building', status: 'Available', department: 'DHM' },
  { id: 'r10', name: 'DHM Kitchen Lab', type: 'Laboratory', capacity: 30, building: 'CBIT Building', status: 'Available', department: 'DHM' },
]
