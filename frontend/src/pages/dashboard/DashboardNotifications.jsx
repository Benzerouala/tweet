import { useOutletContext } from "react-router-dom"
import "../../styles/Dashboard.css"

export default function DashboardNotifications() {
  const { user } = useOutletContext()

  return (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Notifications</h1>
        <p className="dashboard-subtitle">Restez informé de toutes vos activités</p>
      </div>

      <div className="coming-soon">
        <h2>Page des notifications</h2>
        <p>Cette fonctionnalité sera bientôt disponible.</p>
      </div>
    </div>
  )
}
