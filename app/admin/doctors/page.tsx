import { getDoctors, getSpecialties } from '@/actions/doctor.actions'
import { DoctorsManagement } from '@/components/doctors/doctors-management'

export const dynamic = 'force-dynamic'

export default async function DoctorsManagementPage() {
  const [doctors, specialties] = await Promise.all([getDoctors(), getSpecialties()])
  return <DoctorsManagement doctors={doctors} specialties={specialties} />
}
