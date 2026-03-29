import { Route, Routes } from 'react-router-dom'
import { LanguageProvider } from './context/LanguageContext'
import { ThemeProvider } from './context/ThemeContext'
import DashboardLayout from './components/DashboardLayout'
import OverviewPage from './pages/OverviewPage'
import AnalyticsDashboardPage from './pages/AnalyticsDashboardPage'
import ImageTriagePage from './pages/ImageTriagePage'
import FacilitiesPage from './pages/FacilitiesPage'
import SOSEmergencyPage from './pages/SOSEmergencyPage'
import GeoHeatMapPage from './pages/GeoHeatMapPage'

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <Routes>
          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<OverviewPage />} />
            <Route path="analytics" element={<AnalyticsDashboardPage />} />
            <Route path="triage" element={<ImageTriagePage />} />
            <Route path="facilities" element={<FacilitiesPage />} />
            <Route path="sos" element={<SOSEmergencyPage />} />
            <Route path="heatmap" element={<GeoHeatMapPage />} />
          </Route>
        </Routes>
      </LanguageProvider>
    </ThemeProvider>
  )
}
