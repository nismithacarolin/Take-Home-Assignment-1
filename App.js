import React, { useState, useEffect } from 'react';
import './App.css';
import MovieList from './components/MovieList';
import MovieDetail from './components/MovieDetail';

function App() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null); // null or { name: 'User' }
  const [userNameInput, setUserNameInput] = useState('');

  const [sortBy, setSortBy] = useState('featured');
  const [mood, setMood] = useState(null);

  // ... (existing effects and handlers)

  const handleInitialSignIn = (e) => {
    e.preventDefault();
    if (userNameInput.trim()) {
      setUser({ name: userNameInput });
      setIsLoggedIn(true);
    }
  };



  // ... (rest of App component)

  const handleSignOut = () => {
    setUser(null);
    setIsLoggedIn(false);
    setUserNameInput('');
  };

  // ... (rest of render)



  const moodKeywords = {
    happy: ['funny', 'laugh', 'comedy', 'family', 'friends', 'play', 'toy'],
    excited: ['action', 'adventure', 'fight', 'hero', 'war', 'gun', 'fast', 'chase'],
    scared: ['horror', 'ghost', 'kill', 'murder', 'death', 'dark', 'scary', 'fear'],
    romantic: ['love', 'romance', 'heart', 'wedding', 'kiss', 'couple', 'marriage'],
    smart: ['drama', 'history', 'biography', 'book', 'political', 'war', 'detective', 'mystery']
  };

  useEffect(() => {
    async function getData() {
      try {
        const response = await fetch('/api/movies');
        if (!response.ok) throw new Error('Failed to fetch movies');
        const data = await response.json();
        setMovies(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    getData();
  }, []);

  const handleSelectMovie = (movie) => {
    setSelectedMovie(movie);
    window.scrollTo(0, 0);
  };

  const handleBack = () => {
    setSelectedMovie(null);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setMood(null); // Clear mood when searching manually
  };

  const handleMoodSelect = (selectedMood) => {
    if (mood === selectedMood) setMood(null); // Toggle off
    else {
      setMood(selectedMood);
      setSearchTerm(''); // Clear manual search
    }
  };

  const handleSignIn = () => {
    // Simple mock login
    const name = prompt("Enter your name to sign in:");
    if (name) {
      setUser({ name });
    }
  };


  // Helper to parse DD/MM/YYYY
  const parseDate = (dateStr) => {
    if (!dateStr) return new Date(0);
    // Try simplest ISO first (YYYY-MM-DD) which is common in TMDB
    if (dateStr.includes('-')) return new Date(dateStr);

    // Fallback to DD/MM/YYYY
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      // Note: new Date(year, monthIndex, day)
      return new Date(parts[2], parts[1] - 1, parts[0]);
    }
    return new Date(dateStr);
  };

  // Filter movies
  let filteredMovies = movies.filter(movie => {
    const matchesSearch = movie.title.toLowerCase().includes(searchTerm.toLowerCase());

    if (mood) {
      const keywords = moodKeywords[mood];
      const text = (movie.overview + " " + movie.title).toLowerCase();
      const matchesMood = keywords.some(keyword => text.includes(keyword));
      return matchesMood;
    }

    return matchesSearch;
  });

  // Sorting Logic
  if (sortBy === 'newest') {
    // Create a copy to sort
    filteredMovies = [...filteredMovies].sort((a, b) => {
      return parseDate(b.release_date) - parseDate(a.release_date);
    });
  }

  if (!isLoggedIn) {
    return (
      <div className="signin-page">
        <div className="signin-container">
          <h1 className="signin-logo">Movie DB</h1>
          <h2 className="signin-subtitle">Your Personal Cinema Universe</h2>
          <form onSubmit={handleInitialSignIn}>
            <input
              type="text"
              placeholder="Enter your name to begin..."
              value={userNameInput}
              onChange={(e) => setUserNameInput(e.target.value)}
              className="signin-input"
              autoFocus
            />
            <button type="submit" className="signin-submit-btn">Enter Experience →</button>
          </form>
        </div>
      </div>
    );
  }

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="App">
      <header className="App-header">
        <div className="header-left">
          <h1>Movie DB</h1>
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search for movies..."
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
        </div>

        {/* Mood Selector - The Unique Feature */}
        <div className="mood-selector">
          <span className="mood-label">I'm feeling:</span>
          <button className={`mood-btn ${mood === 'happy' ? 'active' : ''}`} onClick={() => handleMoodSelect('happy')}>😂</button>
          <button className={`mood-btn ${mood === 'excited' ? 'active' : ''}`} onClick={() => handleMoodSelect('excited')}>🔥</button>
          <button className={`mood-btn ${mood === 'scared' ? 'active' : ''}`} onClick={() => handleMoodSelect('scared')}>😱</button>
          <button className={`mood-btn ${mood === 'romantic' ? 'active' : ''}`} onClick={() => handleMoodSelect('romantic')}>💖</button>
          <button className={`mood-btn ${mood === 'smart' ? 'active' : ''}`} onClick={() => handleMoodSelect('smart')}>🧠</button>
        </div>

        <nav className="header-nav">
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); setSortBy('featured'); }}
            style={{ color: sortBy === 'featured' ? '#2c3e50' : '#7f8c8d', borderBottom: sortBy === 'featured' ? '2px solid #2c3e50' : 'none' }}
          >
            Featured
          </a>
          <a href="#" onClick={(e) => e.preventDefault()}>Genres</a>
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); setSortBy('newest'); }}
            style={{ color: sortBy === 'newest' ? '#2c3e50' : '#7f8c8d', borderBottom: sortBy === 'newest' ? '2px solid #2c3e50' : 'none' }}
          >
            New Arrivals
          </a>
          {user ? (
            <button className="sign-in-btn" onClick={handleSignOut}>Sign Out ({user.name})</button>
          ) : (
            <button className="sign-in-btn" onClick={handleSignIn}>Sign In</button>
          )}
        </nav>
      </header>
      <main>
        {selectedMovie ? (
          <MovieDetail movie={selectedMovie} onBack={handleBack} />
        ) : (
          <MovieList movies={filteredMovies} onSelectMovie={handleSelectMovie} />
        )}
      </main>
    </div>
  );
}

export default App;
