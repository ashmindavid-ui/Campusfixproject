import { PeopleDirectory } from '../../components/admin/PeopleDirectory'

export function AccountsPage() {
  return (
    <PeopleDirectory
      eyebrow="Administration"
      title="Management accounts"
      description="Control who can access the management console, review submissions and resolve campus cases."
      roles={['admin', 'management']}
      addLabel="Add management account"
      departmentMode="select"
      allowResetPassword
      searchPlaceholder="Search by name, email, employee ID or department…"
    />
  )
}
