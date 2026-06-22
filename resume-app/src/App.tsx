import { Routes, Route, Navigate } from 'react-router-dom';
import { useResume } from './store/useResume';
import HomePage from './pages/HomePage';
import EditorPage from './pages/EditorPage';

/** /editor 路由重定向到 /editor/:activeId */
function EditorRedirect() {
  const { collection } = useResume();
  return <Navigate to={`/editor/${collection.activeId}`} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/editor" element={<EditorRedirect />} />
      <Route path="/editor/:resumeId" element={<EditorPage />} />
      <Route path="*" element={<EditorRedirect />} />
    </Routes>
  );
}
