import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import NoteList from './components/NoteList';
import NoteDetail from './components/NoteDetail';
import NoteForm from './components/NoteForm';

function Navbar() {
  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      <Link to="/" className="navbar-brand">
        <div className="navbar-logo">📝</div>
        <span className="navbar-name">Notes App</span>
      </Link>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-wrapper">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<NoteList />} />
            <Route path="/notes/new" element={<NoteForm mode="create" />} />
            <Route path="/notes/:id" element={<NoteDetail />} />
            <Route path="/notes/:id/edit" element={<NoteForm mode="edit" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
