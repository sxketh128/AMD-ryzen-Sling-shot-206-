import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

import Layout from './components/Layout';
import StudyCompanion from './pages/StudyCompanion';
import SemesterPlanner from './pages/SemesterPlanner';
import ExamPlanner from './pages/ExamPlanner';
import LastMinutePrep from './pages/LastMinutePrep';
import HomeworkAssistant from './pages/HomeworkAssistant';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Feedback from './pages/Feedback';
import Integrity from './pages/Integrity';
import Profile from './pages/Profile';

function App() {
  return (
    <Router>
      <AnimatePresence mode="wait">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/onboarding" element={<Onboarding />} />

          {/* Authenticated Routes wrapped in Layout */}
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/companion" element={<StudyCompanion />} />
            <Route path="/semester-planner" element={<SemesterPlanner />} />
            <Route path="/exam-planner" element={<ExamPlanner />} />
            <Route path="/lastminute" element={<LastMinutePrep />} />
            <Route path="/homework" element={<HomeworkAssistant />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route path="/integrity" element={<Integrity />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </Router>
  );
}

export default App;
