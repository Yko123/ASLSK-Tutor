import { HashRouter, Route, Routes } from "react-router-dom";

import AslskTutorApp from "./AslskTutorApp.tsx";
import About from "./pages/About.tsx";
import NotFound from "./pages/NotFound.tsx";

// HashRouter (#/workspace) works on any static host with no server setup.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route index element={<AslskTutorApp />} />
        <Route path="workspace" element={<AslskTutorApp />} />
        <Route path="about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </HashRouter>
  );
}
