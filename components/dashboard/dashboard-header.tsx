interface DashboardHeaderProps {
  userName: string
}

export default function DashboardHeader({ userName }: DashboardHeaderProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-6 py-4 flex items-center justify-between mb-4">
      <span className="text-xl font-bold text-gray-800">TaskFlow</span>
      <span className="text-xl font-bold text-gray-800">My Tasks</span>
      <div className="bg-gray-100 rounded-full px-4 py-2">
        <span className="text-gray-700 font-medium text-sm">{userName}</span>
      </div>
    </div>
  )
}