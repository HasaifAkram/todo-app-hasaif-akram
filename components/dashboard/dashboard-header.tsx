interface DashboardHeaderProps {
  userName: string
  onLogout: () => void
}

export default function DashboardHeader({ userName, onLogout }: DashboardHeaderProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-6 py-4 flex items-center justify-between mb-4">
      <span className="text-xl font-bold text-gray-800">TaskFlow</span>
      <span className="text-xl font-bold text-gray-800">My Tasks</span>
      <button
        onClick={onLogout}
        className="bg-red-400 hover:bg-red-500 text-white rounded-full px-4 py-2 font-medium text-sm transition-all"
      >
        Logout
      </button>
    </div>
  )
}