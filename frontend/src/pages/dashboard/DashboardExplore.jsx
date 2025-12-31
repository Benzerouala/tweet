import { useOutletContext } from "react-router-dom"
import "../../styles/Dashboard.css"

export default function DashboardExplore() {
  const { user } = useOutletContext()

  return (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Explorer</h1>
        <p className="dashboard-subtitle">Découvrez de nouveaux contenus</p>
      </div>

      <div className="coming-soon">
        <h2>Page Explorer</h2>
        <p>Cette fonctionnalité sera bientôt disponible.</p>
      </div>
    </div>
  )
}
