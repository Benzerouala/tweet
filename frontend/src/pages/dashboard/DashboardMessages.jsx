import { useOutletContext } from "react-router-dom"
import "../../styles/Dashboard.css"

export default function DashboardMessages() {
  const { user } = useOutletContext()

  return (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Messages</h1>
        <p className="dashboard-subtitle">Vos conversations privées</p>
      </div>

      <div className="coming-soon">
        <h2>Page des messages</h2>
        <p>Cette fonctionnalité sera bientôt disponible.</p>
      </div>
    </div>
  )
}
