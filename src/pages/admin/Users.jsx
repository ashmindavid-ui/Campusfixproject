import { PeopleDirectory } from '../../components/admin/PeopleDirectory'

export function UsersPage() {
  return (
    <PeopleDirectory
      eyebrow="Administration"
      title="Users"
      description="Manage the students and staff who report issues, share feedback and track campus improvements."
      roles={['student', 'staff']}
      addLabel="Add student or staff"
      departmentMode="text"
      searchPlaceholder="Search by name, email, campus ID or department…"
    />
  )
}
