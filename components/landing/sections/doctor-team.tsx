import type { Doctor, Specialty } from '@prisma/client'

type DoctorWithSpecialty = Doctor & { specialty: Specialty | null }

const COLUMN_CLASSES: Record<3 | 4, string> = {
  3: 'grid-cols-2 md:grid-cols-3',
  4: 'grid-cols-2 md:grid-cols-4',
}

function initials(name: string) {
  return name.split(' ').filter(Boolean).slice(-2).map((p) => p[0]).join('').toUpperCase()
}

interface DoctorTeamProps {
  title: string
  columns: 3 | 4
  doctors: DoctorWithSpecialty[]
}

export function DoctorTeam({ title, columns, doctors }: DoctorTeamProps) {
  if (doctors.length === 0) return null

  return (
    <section className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4">
        {title && (
          <>
            <h2 className="text-3xl font-bold text-center mb-2">{title}</h2>
            <div className="w-24 h-1 bg-primary mx-auto mb-12" />
          </>
        )}

        <div className={`grid ${COLUMN_CLASSES[columns] ?? COLUMN_CLASSES[3]} gap-6`}>
          {doctors.map((doctor) => (
            <div key={doctor.id} className="bg-gray-50 rounded-lg overflow-hidden text-center hover:shadow-lg transition">
              <div className="aspect-square bg-gray-200 flex items-center justify-center overflow-hidden">
                {doctor.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={doctor.avatar} alt={doctor.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl font-bold text-gray-400">{initials(doctor.name)}</span>
                )}
              </div>
              <div className="p-4">
                <p className="font-bold text-foreground">{doctor.name}</p>
                <p className="text-sm text-gray-600">{doctor.title}</p>
                {doctor.specialty && <p className="text-xs text-primary mt-1">{doctor.specialty.name}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
