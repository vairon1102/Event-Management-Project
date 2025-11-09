import { Routes, Route, Navigate } from 'react-router-dom';
import Navigation from './components/Navigation';
import EventsList from './pages/EventsList';
import EventDetail from './pages/EventDetail';
import EventForm from './pages/EventForm';
import ParticipantsList from './pages/ParticipantsList';
import ParticipantDetail from './pages/ParticipantDetail';
import ParticipantForm from './pages/ParticipantForm';
import TagsList from './pages/TagsList';
import TagForm from './pages/TagForm';
import TagEvents from './pages/TagEvents';
import NotFound from './pages/NotFound';
import './App.css';

function App() {
  return (
    <div className="App">
      <Navigation />
      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/events" replace />} />
          <Route path="/events" element={<EventsList />} />
          <Route path="/events/new" element={<EventForm />} />
          <Route path="/events/:id/edit" element={<EventForm />} />
          <Route path="/events/:id" element={<EventDetail />} />
          <Route path="/participants" element={<ParticipantsList />} />
          <Route path="/participants/new" element={<ParticipantForm />} />
          <Route path="/participants/:id/edit" element={<ParticipantForm />} />
          <Route path="/participants/:id" element={<ParticipantDetail />} />
          <Route path="/tags" element={<TagsList />} />
          <Route path="/tags/new" element={<TagForm />} />
          <Route path="/tags/:id/edit" element={<TagForm />} />
          <Route path="/tags/:id/events" element={<TagEvents />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;

